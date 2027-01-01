'use strict';

const jwt      = require('jsonwebtoken');
const bcrypt   = require('bcryptjs');
const mongoose = require('mongoose');
const {
  User, PendingReg, UpdateReq, Notice, Schedule,
  LeaderboardEntry, ScoreLog, AttemptLog, SessionEntry, ReportDB,
  PlannedTest, TestAttempt, TestPreset, SyllabusFolder, SyllabusWindow, Notification,
  AppUsage, TestTiming,
} = require('./models');
const { shared, txHost, getBackupWindow } = require('./ws');
const { SessionBackup } = require('./models');

const JWT_SECRET = process.env.JWT_SECRET || 'change-this-in-production';

// ── AUTH MIDDLEWARE ───────────────────────────────────────────────────────────
function requireAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorised' });
  try { req.user = jwt.verify(auth.slice(7), JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Invalid token' }); }
}

function requireHost(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorised' });
  try {
    req.user = jwt.verify(auth.slice(7), JWT_SECRET);
    if (req.user.role !== 'host') return res.status(403).json({ error: 'Host access required' });
    next();
  } catch { res.status(401).json({ error: 'Invalid token' }); }
}


// ── TAG HELPERS ───────────────────────────────────────────────────────────────
// Only '10th' exists today; add more strings here later to extend the system.
const VALID_TAGS = ['10th'];
function cleanTags(arr) {
  if (!Array.isArray(arr)) return [];
  return [...new Set(arr.map(t => String(t).trim()).filter(t => VALID_TAGS.includes(t)))];
}
// Mongo filter: tests this student may see. No/empty tags on the test = everyone.
function tagVisibleFilter(studentTags) {
  return { $or: [
    { tags: { $exists: false } },
    { tags: { $size: 0 } },
    { tags: { $in: studentTags || [] } },
  ]};
}
function testVisibleToTags(test, studentTags) {
  const t = test.tags;
  if (!Array.isArray(t) || !t.length) return true;
  return t.some(x => (studentTags || []).includes(x));
}
async function testMetaMap(ids) {
  const rows = await PlannedTest.aggregate([
    { $match: { _id: { $in: ids } } },
    { $project: { title: 1, subject: 1, type: 1, qc: { $size: { $ifNull: ['$questions', []] } } } },
  ]);
  return new Map(rows.map(x => [x._id.toString(), x]));
}

// ── APP USAGE HELPERS ─────────────────────────────────────────────────────────
// Days are cut at IST midnight, whatever timezone the server runs in.
const IST_MS = 5.5 * 60 * 60 * 1000;
function usageDay(daysAgo = 0) {
  return new Date(Date.now() + IST_MS - daysAgo * 86400000).toISOString().slice(0, 10);
}
// Only today + the 6 days before it are kept.
const USAGE_DAYS = 7;
function usageExpiry(day) {
  return new Date(Date.parse(day + 'T00:00:00Z') - IST_MS + USAGE_DAYS * 86400000);
}

// ── SYLLABUS WINDOW HELPERS ───────────────────────────────────────────────────
// fromTime/toTime are "HH:MM" 24h wall-clock strings (no date), compared
// against the server's current local time-of-day. Wraps past midnight when
// toTime <= fromTime (e.g. "19:00"–"00:00" or "22:00"–"02:00").
function minutesOfDay(hhmm) {
  const [h, m] = (hhmm || '0:0').split(':').map(n => parseInt(n, 10) || 0);
  return h * 60 + m;
}
// The server's own clock may run in a different timezone than the school
// (e.g. host deployments defaulting to UTC). Since the daily window is a
// wall-clock time-of-day, not an absolute timestamp, trust the requesting
// device's own clock when it sends one (?localTime=HH:MM) instead of the
// server's — this is what actually matters for "is it 7pm where the user
// is right now", and avoids requiring server TZ configuration entirely.
function resolveNow(req) {
  const now = new Date();
  const lt = req.query?.localTime;
  if (/^([01]\d|2[0-3]):[0-5]\d$/.test(lt || '')) {
    const [h, m] = lt.split(':').map(Number);
    now.setHours(h, m, 0, 0);
  }
  return now;
}
function isSyllabusWindowOpen(win, now = new Date()) {
  if (!win || !win.fromTime || !win.toTime) return false;
  const from = minutesOfDay(win.fromTime);
  const to   = minutesOfDay(win.toTime);
  const cur  = now.getHours() * 60 + now.getMinutes();
  if (from === to) return true;         // 24h open, no gap
  if (from < to)   return cur >= from && cur < to;
  return cur >= from || cur < to;       // wraps past midnight
}

// ── SYLLABUS FOLDER HELPERS ───────────────────────────────────────────────────
const naturalByName = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });

// Validates a folder name (trimmed, 1–60 chars, unique ignoring case).
// Returns { name } or { error }.
async function validateFolderName(raw, excludeId = null) {
  const name = (typeof raw === 'string' ? raw : '').trim();
  if (!name) return { error: 'Folder name is required' };
  if (name.length > 60) return { error: 'Folder name must be 60 characters or fewer' };
  const all = await SyllabusFolder.find({}).select('name').lean();
  const clash = all.some(f => (!excludeId || f._id.toString() !== String(excludeId)) &&
                              f.name.toLowerCase() === name.toLowerCase());
  if (clash) return { error: 'A folder with that name already exists' };
  return { name };
}

// Resolves a request-supplied folderId. null/''/undefined → null (top level).
// Anything else must be the id of an existing folder, otherwise { error }.
async function resolveFolderId(raw) {
  if (raw === null || raw === undefined || raw === '') return { id: null };
  if (!mongoose.isValidObjectId(raw)) return { error: 'Invalid folder' };
  const exists = await SyllabusFolder.exists({ _id: raw });
  if (!exists) return { error: 'Folder not found' };
  return { id: raw };
}

// The folder a live syllabus test currently sits in (via its preset), or
// null when it's unfiled / its preset or folder no longer exists.
async function folderForTest(test) {
  if (test.type !== 'syllabus' || !test.presetId) return null;
  const preset = await TestPreset.findById(test.presetId).select('folderId').lean();
  if (!preset?.folderId) return null;
  return SyllabusFolder.findById(preset.folderId).select('name locked').lean();
}

// ── TEST TIMING HELPERS ───────────────────────────────────────────────────────
const TIMING_DEFAULTS = { regularCorrect: 3, regularWrong: 5, syllabusCorrect: 3, syllabusWrong: 5 };

async function getTestTiming() {
  const doc = await TestTiming.findOne({}).lean();
  const out = {};
  for (const [key, def] of Object.entries(TIMING_DEFAULTS))
    out[key] = typeof doc?.[key] === 'number' ? doc[key] : def;
  return out;
}

// The correct/wrong pause that applies to one test, based on its type.
async function delaysForTest(test) {
  const t = await getTestTiming();
  return test.type === 'syllabus'
    ? { correct: t.syllabusCorrect, wrong: t.syllabusWrong }
    : { correct: t.regularCorrect,  wrong: t.regularWrong };
}

// ── PLANNED TEST HELPERS ──────────────────────────────────────────────────────
// Returns the wall-clock timestamp (ms) at which a 'total' timer attempt must
// be auto-closed, or null if not applicable. Anchored to the attempt's
// original startedAt so leaving/rejoining can never extend the clock.
// (perQuestion timing is handled separately by perQuestionCatchup below —
// each question gets its own fixed budget instead of one lump total.)
function attemptDeadline(test, startedAt) {
  const started = new Date(startedAt).getTime();
  if (test.timerType === 'total') return started + (test.timerValue || 0) * 1000;
  return null; // 'none' / 'perQuestion' — no single deadline
}

// Advances a perQuestion attempt's question pointer to wherever it should be
// given real elapsed wall-clock time — e.g. if the student closed the app
// mid-question, this fast-forwards through every fully-elapsed question slot.
// Each question's timer is anchored to the moment it actually became visible
// (questionStartedAt), never to a fixed multiple of the test start time, so
// unused time on an earlier question never extends a later one.
// Returns { idx, qStart, expired } — expired=true means the whole question
// budget has been used up (including the last question) and the attempt
// should be auto-submitted.
function perQuestionCatchup(test, attempt) {
  const tv = (test.timerValue || 0) * 1000;
  const total = test.questions?.length || 0;
  let idx = attempt.currentQIdx || 0;
  let qStart = new Date(attempt.questionStartedAt || attempt.startedAt).getTime();
  if (!tv || !total) return { idx, qStart, expired: false };
  while (Date.now() - qStart >= tv) {
    if (idx >= total - 1) return { idx, qStart, expired: true };
    qStart += tv;
    idx += 1;
  }
  return { idx, qStart, expired: false };
}

// Records every answered question (right or wrong; skipped don't count).
// Safe to call repeatedly: a question already logged keeps its original date.
async function logAttempted(attempt, date = new Date()) {
  const ops = [];
  (attempt.answers || []).forEach((a, qIdx) => {
    if (a === null || a === undefined) return;
    ops.push({ updateOne: {
      filter: { attemptId: attempt._id, qIdx },
      update: { $setOnInsert: { userId: attempt.userId, userName: attempt.userName, date } },
      upsert: true,
    } });
  });
  if (ops.length) await AttemptLog.bulkWrite(ops, { ordered: false });
}

// Counts tests taken before this change. Resumes on next boot if interrupted.
async function backfillAttemptLog() {
  try {
    const cursor = TestAttempt.find({ attemptsLogged: { $ne: true } })
      .select('answers userId userName startedAt submittedAt').lean().cursor();
    for await (const a of cursor) {
      await logAttempted(a, a.submittedAt || a.startedAt);
      await TestAttempt.updateOne({ _id: a._id }, { $set: { attemptsLogged: true } });
    }
  } catch (e) { console.warn('[Leaderboard] backfill error:', e.message); }
}

// One-time import of live quizzes played before live answers were logged.
// Wrong answers weren't stored then, so each past session counts the questions
// asked in it (or, if the student left early, their score).
// One session may have been saved more than once, so records of a student
// within 30 minutes of each other are merged and the largest value is used.
function pastLiveSessions(sessions, scores) {
  const rows = [
    ...sessions.map(s => ({ id: s._id, userId: s.userId, date: s.date, n: Math.max(s.total || 0, s.correct || 0) })),
    ...scores.map(s => ({ id: s._id, userId: s.userId, date: s.date, n: s.score || 0 })),
  ].sort((a, b) => String(a.userId).localeCompare(String(b.userId)) || a.date - b.date);
  const out = [];
  let cur = null, last = 0;
  for (const r of rows) {
    if (cur && String(cur.userId) === String(r.userId) && r.date - last <= 30 * 60 * 1000) {
      cur.n = Math.max(cur.n, r.n);
    } else {
      cur = { id: r.id, userId: r.userId, date: r.date, n: r.n };
      out.push(cur);
    }
    last = +r.date;
  }
  return out;
}

async function backfillLiveQuizzes() {
  try {
    const flags = mongoose.connection.db.collection('migrations');
    // The cutoff is fixed on first run, so later (exactly logged) quizzes are never imported twice.
    await flags.updateOne({ _id: 'liveAttempts' }, { $setOnInsert: { cutoff: new Date(), done: false } }, { upsert: true });
    const flag = await flags.findOne({ _id: 'liveAttempts' });
    if (flag.done) return;
    const before = { date: { $lt: flag.cutoff } };
    const [sessions, scores] = await Promise.all([SessionEntry.find(before).lean(), ScoreLog.find(before).lean()]);
    for (const s of pastLiveSessions(sessions, scores)) {
      const ops = [];
      for (let qIdx = 0; qIdx < s.n; qIdx++) ops.push({ updateOne: {
        filter: { attemptId: s.id, qIdx },
        update: { $setOnInsert: { userId: s.userId, date: s.date } },
        upsert: true,
      } });
      if (ops.length) await AttemptLog.bulkWrite(ops, { ordered: false });
    }
    await flags.updateOne({ _id: 'liveAttempts' }, { $set: { done: true } });
  } catch (e) { console.warn('[Leaderboard] live backfill error:', e.message); }
}

// Scores whatever answers are on the attempt and marks it completed. Used both
// for normal submissions and for server-side auto-submission of attempts whose
// time ran out while the student was disconnected.
async function finalizeAttempt(attempt, test, { auto = false } = {}) {
  let correct = 0, incorrect = 0, skipped = 0;
  test.questions.forEach((q, i) => {
    const a = attempt.answers[i];
    if (a === null || a === undefined) skipped++;
    else if (a === q.correct) correct++;
    else incorrect++;
  });
  attempt.correct = correct;
  attempt.incorrect = incorrect;
  attempt.skipped = skipped;
  attempt.score = correct;
  attempt.completed = true;
  attempt.submittedAt = new Date();
  attempt.autoSubmitted = auto;
  await attempt.save();
  await logAttempted(attempt).catch(e => console.warn('[Leaderboard] log error:', e.message));
  // Notify the host whenever a student finishes a Syllabus Test round —
  // covers manual submit AND the auto-submit-on-timeout path, since both
  // pass through here.
  if (test.type === 'syllabus') {
    Notification.create({
      type: 'syllabus_attempt',
      testId: test._id, testTitle: test.title,
      attemptId: attempt._id, studentId: attempt.userId, studentName: attempt.userName,
      message: `${attempt.userName || 'A student'} attempted "${test.title}" — scored ${correct}/${test.questions.length}`,
    }).catch(e => console.error('Notification.create (syllabus_attempt) failed:', e.message));
  }
  return { correct, incorrect, skipped, score: correct, total: test.questions.length };
}

// Periodic sweep: closes out any in-progress attempt whose time budget has
// expired, even if the student never reopens the app. This is what makes the
// "leave and the test just sits there" loophole impossible — the clock keeps
// running and the test gets force-submitted on schedule regardless of presence.
async function sweepExpiredAttempts() {
  try {
    const inProgress = await TestAttempt.find({ completed: false }).lean();
    if (!inProgress.length) return;
    const testIds = [...new Set(inProgress.map(a => a.testId.toString()))];
    const tests = await PlannedTest.find({ _id: { $in: testIds } }).lean();
    const testMap = new Map(tests.map(t => [t._id.toString(), t]));
    for (const a of inProgress) {
      const test = testMap.get(a.testId.toString());
      if (!test) continue;
      if (test.timerType === 'perQuestion') {
        const { expired } = perQuestionCatchup(test, a);
        if (expired) {
          const doc = await TestAttempt.findById(a._id);
          if (doc && !doc.completed) await finalizeAttempt(doc, test, { auto: true });
        }
        continue;
      }
      const deadline = attemptDeadline(test, a.startedAt);
      if (deadline !== null && Date.now() > deadline) {
        const doc = await TestAttempt.findById(a._id);
        if (doc && !doc.completed) await finalizeAttempt(doc, test, { auto: true });
      }
    }
  } catch (e) { console.warn('[Tests] sweep error:', e.message); }
}

// ── ROUTE REGISTRATION ────────────────────────────────────────────────────────
function initRoutes(app) {
  mongoose.connection.asPromise().then(() => Promise.all([backfillAttemptLog(), backfillLiveQuizzes()])).catch(() => {});
  // Run every 20 s — frequent enough that a student can never sit on an
  // expired/unattended test for long, cheap enough not to matter at this scale.
  setInterval(sweepExpiredAttempts, 20 * 1000);

  // ── AUTH ────────────────────────────────────────────────────────────────────

  app.post('/api/register', async (req, res) => {
    try {
      const { name, email, username, password } = req.body;
      if (!name?.trim())  return res.status(400).json({ error: 'Full name is required' });
      if (!password)      return res.status(400).json({ error: 'Password is required' });
      if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

      // Email is optional for new users — validate only if provided
      const emailVal = email?.trim() || null;
      if (emailVal) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal))
          return res.status(400).json({ error: 'Enter a valid email address' });
      }

      // Username is required for new users (replaces email as primary identifier)
      const uname = username?.trim() || null;
      if (!uname) return res.status(400).json({ error: 'Username is required' });
      if (!/^[a-zA-Z0-9_]{3,30}$/.test(uname))
        return res.status(400).json({ error: 'Username must be 3–30 characters: letters, numbers, underscores only' });
      if (await User.findOne({ username: uname.toLowerCase() }))
        return res.status(400).json({ error: 'Username already taken' });
      if (await PendingReg.findOne({ username: uname.toLowerCase() }))
        return res.status(400).json({ error: 'Username already taken' });

      // Check email uniqueness only if an email was provided
      if (emailVal) {
        if (await User.findOne({ email: emailVal.toLowerCase() }))
          return res.status(400).json({ error: 'An account with this email already exists' });
        if (await PendingReg.findOne({ email: emailVal.toLowerCase() }))
          return res.status(400).json({ error: 'A registration request with this email is already pending' });
      }

      const hashed = await bcrypt.hash(password, 10);
      const pendingDoc = {
        name: name.trim(),
        username: uname.toLowerCase(),
        password: hashed,
      };
      // Only set email if one was actually provided — omitting it entirely avoids
      // the sparse-index conflict that null would cause with other no-email users
      if (emailVal) pendingDoc.email = emailVal.toLowerCase();
      await PendingReg.create(pendingDoc);
      res.json({ pending: true, message: 'Registration submitted! Your account is pending approval by the host.' });
    } catch (e) {
      if (e.code === 11000) {
        const field = Object.keys(e.keyPattern || {})[0] || '';
        if (field === 'username') return res.status(400).json({ error: 'Username already taken' });
        if (field === 'email')    return res.status(400).json({ error: 'An account with this email already exists' });
        return res.status(400).json({ error: 'Username already taken — please choose another' });
      }
      console.error('Register error:', e.message);
      res.status(500).json({ error: 'Registration failed' });
    }
  });

  app.post('/api/login', async (req, res) => {
    try {
      const { identifier, password } = req.body;
      if (!identifier?.trim() || !password)
        return res.status(400).json({ error: 'Email/username and password required' });

      const id = identifier.trim().toLowerCase();
      let user = null;
      if (id.includes('@')) {
        user = await User.findOne({ email: id });
        if (!user) user = await User.findOne({ username: id });
      } else {
        user = await User.findOne({ username: id });
      }

      if (!user || !(await bcrypt.compare(password, user.password)))
        return res.status(400).json({ error: 'Invalid email/username or password' });
      if (user.role !== 'host' && user.status === 'pending')
        return res.status(403).json({ error: 'Your account is pending approval by the host.' });

      const token = jwt.sign(
        { id: user._id, name: user.name, email: user.email || '', username: user.username || '', role: user.role },
        JWT_SECRET, { expiresIn: '7d' }
      );
      res.json({ token, user: { id: user._id, name: user.name, email: user.email || '', username: user.username || '', role: user.role } });
    } catch (e) { res.status(500).json({ error: 'Login failed' }); }
  });

  app.get('/api/check-username', async (req, res) => {
    try {
      const { username } = req.query;
      if (!username || !/^[a-zA-Z0-9_]{3,30}$/.test(username.trim()))
        return res.json({ available: false });
      const exists = await User.findOne({ username: username.trim().toLowerCase() }).lean();
      res.json({ available: !exists });
    } catch (e) { res.status(500).json({ available: false }); }
  });

  app.get('/api/me', requireAuth, async (req, res) => {
    try {
      const user = await User.findById(req.user.id).select('-password').lean();
      if (!user) return res.status(401).json({ error: 'Account not found' });
      const token = jwt.sign(
        { id: user._id, name: user.name, email: user.email || '', username: user.username || '', role: user.role },
        JWT_SECRET, { expiresIn: '7d' }
      );
      res.json({ token, user: { id: user._id, name: user.name, email: user.email || '', username: user.username || '', role: user.role } });
    } catch (e) {
      console.error('/api/me error:', e.message);
      res.status(500).json({ error: 'Server error' });
    }
  });

  app.post('/api/change-password', requireAuth, async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Both passwords required' });
      if (newPassword.length < 6) return res.status(400).json({ error: 'Min 6 characters' });
      const user = await User.findById(req.user.id);
      if (!user || !(await bcrypt.compare(currentPassword, user.password)))
        return res.status(400).json({ error: 'Current password is incorrect' });
      user.password = await bcrypt.hash(newPassword, 10);
      await user.save();
      res.json({ ok: true });
    } catch (e) { res.status(500).json({ error: 'Failed' }); }
  });

  app.post('/api/update-name', requireAuth, async (req, res) => {
    try {
      const { displayName } = req.body;
      if (!displayName?.trim()) return res.status(400).json({ error: 'Display name required' });
      if (displayName.trim().length > 32) return res.status(400).json({ error: 'Max 32 characters' });

      if (req.user.role === 'host') {
        const user = await User.findByIdAndUpdate(req.user.id, { name: displayName.trim() }, { new: true });
        const token = jwt.sign({ id: user._id, name: user.name, email: user.email || '', username: user.username || '', role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        return res.json({ ok: true, token, user: { id: user._id, name: user.name, email: user.email || '', username: user.username || '', role: user.role } });
      }

      const existing = await UpdateReq.findOne({ userId: req.user.id, type: 'name', status: 'pending' });
      if (existing) {
        existing.newValue = displayName.trim();
        await existing.save();
      } else {
        const u = await User.findById(req.user.id).lean();
        await UpdateReq.create({ userId: req.user.id, userName: u?.name || req.user.name, type: 'name', newValue: displayName.trim() });
      }
      res.json({ ok: true, pending: true, message: 'Name change request submitted — awaiting host approval.' });
    } catch (e) { res.status(500).json({ error: 'Failed' }); }
  });

  app.post('/api/update-username', requireAuth, async (req, res) => {
    try {
      const { username } = req.body;
      if (!username?.trim()) return res.status(400).json({ error: 'Username required' });
      const uname = username.trim().toLowerCase();
      if (!/^[a-zA-Z0-9_]{3,30}$/.test(uname))
        return res.status(400).json({ error: 'Username must be 3–30 characters: letters, numbers, underscores only' });
      const existing = await User.findOne({ username: uname }).lean();
      if (existing && existing._id.toString() !== req.user.id)
        return res.status(400).json({ error: 'Username already taken' });

      if (req.user.role === 'host') {
        const user = await User.findByIdAndUpdate(req.user.id, { username: uname }, { new: true });
        const token = jwt.sign({ id: user._id, name: user.name, email: user.email || '', username: user.username || '', role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        return res.json({ ok: true, token, user: { id: user._id, name: user.name, email: user.email || '', username: user.username || '', role: user.role } });
      }

      const existingReq = await UpdateReq.findOne({ userId: req.user.id, type: 'username', status: 'pending' });
      if (existingReq) {
        existingReq.newValue = uname;
        await existingReq.save();
      } else {
        const u = await User.findById(req.user.id).lean();
        await UpdateReq.create({ userId: req.user.id, userName: u?.name || req.user.name, type: 'username', newValue: uname });
      }
      res.json({ ok: true, pending: true, message: 'Username change request submitted — awaiting host approval.' });
    } catch (e) {
      if (e.code === 11000) return res.status(400).json({ error: 'Username already taken' });
      res.status(500).json({ error: 'Failed' });
    }
  });

  // ── ADMIN ───────────────────────────────────────────────────────────────────

  app.get('/api/admin/join-requests', requireHost, async (req, res) => {
    try {
      const reqs = await PendingReg.find().sort({ createdAt: 1 }).lean();
      res.json({ requests: reqs.map(r => ({ id: r._id, name: r.name, email: r.email, username: r.username || '', createdAt: r.createdAt })) });
    } catch (e) { res.status(500).json({ error: 'Failed' }); }
  });

  app.post('/api/admin/join-requests/:id/approve', requireHost, async (req, res) => {
    try {
      console.log('[approve] DB:', mongoose.connection.db.databaseName);
      const pr = await PendingReg.findById(req.params.id);
      if (!pr) return res.status(404).json({ error: 'Request not found' });
      // Check email conflict only if email was provided
      if (pr.email && await User.findOne({ email: pr.email })) {
        await PendingReg.findByIdAndDelete(pr._id);
        return res.status(400).json({ error: 'Email already registered' });
      }
      const newUserDoc = {
        name: pr.name,
        username: pr.username || undefined,
        password: pr.password,
        role: 'student',
        status: 'approved',
      };
      // Only set email if it was provided — omit entirely to avoid sparse-index conflict
      if (pr.email) newUserDoc.email = pr.email;
      const newUser = await User.create(newUserDoc);
      console.log('[approve] User created:', newUser._id, newUser.email);
      await PendingReg.findByIdAndDelete(pr._id);
      res.json({ ok: true });
    } catch (e) {
      console.error('[approve] Error:', e.message, e.code);
      if (e.code === 11000) return res.status(400).json({ error: 'Username or email conflict' });
      res.status(500).json({ error: 'Failed' });
    }
  });

  app.post('/api/admin/join-requests/:id/reject', requireHost, async (req, res) => {
    try {
      await PendingReg.findByIdAndDelete(req.params.id);
      res.json({ ok: true });
    } catch (e) { res.status(500).json({ error: 'Failed' }); }
  });

  app.get('/api/admin/update-requests', requireHost, async (req, res) => {
    try {
      const reqs = await UpdateReq.find({ status: 'pending' }).sort({ createdAt: 1 }).lean();
      res.json({ requests: reqs.map(r => ({ id: r._id, userId: String(r.userId), userName: r.userName || '', type: r.type, newValue: r.newValue, createdAt: r.createdAt })) });
    } catch (e) { res.status(500).json({ error: 'Failed' }); }
  });

  app.post('/api/admin/update-requests/:id/approve', requireHost, async (req, res) => {
    try {
      const ur = await UpdateReq.findById(req.params.id);
      if (!ur) return res.status(404).json({ error: 'Request not found' });
      const update = ur.type === 'name' ? { name: ur.newValue } : { username: ur.newValue };
      await User.findByIdAndUpdate(ur.userId, update);
      ur.status = 'approved'; await ur.save();
      res.json({ ok: true });
    } catch (e) {
      if (e.code === 11000) return res.status(400).json({ error: 'Username already taken' });
      res.status(500).json({ error: 'Failed' });
    }
  });

  app.post('/api/admin/update-requests/:id/reject', requireHost, async (req, res) => {
    try {
      await UpdateReq.findByIdAndUpdate(req.params.id, { status: 'rejected' });
      res.json({ ok: true });
    } catch (e) { res.status(500).json({ error: 'Failed' }); }
  });

  app.get('/api/admin/users', requireHost, async (req, res) => {
    try {
      const users = await User.find().sort({ createdAt: 1 }).select('-password').lean();
      res.json({ users: users.map(u => ({
        id: u._id, name: u.name, email: u.email || '', username: u.username || '',
        role: u.role, status: u.status, createdAt: u.createdAt,
        tags: u.tags || [],
      }))});
    } catch (e) { res.status(500).json({ error: 'Failed' }); }
  });

  app.delete('/api/admin/users/:id', requireHost, async (req, res) => {
    try {
      const uid = req.params.id;
      if (uid === req.user.id) return res.status(400).json({ error: 'Cannot delete your own account' });
      const user = await User.findById(uid);
      if (!user) return res.status(404).json({ error: 'User not found' });
      await Promise.all([
        User.findByIdAndDelete(uid),
        UpdateReq.deleteMany({ userId: uid }),
        LeaderboardEntry.deleteMany({ userId: uid }),
        AttemptLog.deleteMany({ userId: uid }),
        SessionEntry.deleteMany({ userId: uid }),
      ]);
      console.log('[delete-user] Purged user:', uid, user.email);
      res.json({ ok: true });
    } catch (e) {
      console.error('[delete-user] Error:', e.message);
      res.status(500).json({ error: 'Failed to delete user' });
    }
  });

  app.patch('/api/admin/users/:id/role', requireHost, async (req, res) => {
    try {
      const { role } = req.body;
      if (!['student', 'host'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
      const uid = req.params.id;
      if (uid === req.user.id) return res.status(400).json({ error: 'Cannot change your own role' });
      const user = await User.findByIdAndUpdate(uid, { role }, { new: true }).select('-password');
      if (!user) return res.status(404).json({ error: 'User not found' });
      res.json({ ok: true, role: user.role });
    } catch (e) { res.status(500).json({ error: 'Failed to update role' }); }
  });

  // ── Host: set a student's tags (replaces the whole list) ────────────────────
  app.patch('/api/admin/users/:id/tags', requireHost, async (req, res) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'User not found' });
      const tags = cleanTags(req.body?.tags);
      const user = await User.findByIdAndUpdate(req.params.id, { tags }, { new: true }).select('-password');
      if (!user) return res.status(404).json({ error: 'User not found' });
      res.json({ ok: true, tags: user.tags || [] });
    } catch (e) { res.status(500).json({ error: 'Failed to update tags' }); }
  });

  // ── App usage: heartbeat sent while the app is on screen ───────────────────
  // The server measures the gap since the last ping itself, so two open tabs
  // don't double count. A gap over 75s (or start=true) means the app was away.
  app.post('/api/usage/ping', requireAuth, async (req, res) => {
    try {
      const userId = new mongoose.Types.ObjectId(req.user.id);
      const now = new Date();
      const gap = { $divide: [{ $subtract: [now, { $ifNull: ['$lastPing', now] }] }, 1000] };
      const add = req.body?.start ? 0 : { $cond: [{ $lte: [gap, 75] }, { $max: [gap, 0] }, 0] };
      const day = usageDay();
      await AppUsage.updateOne(
        { userId, day },
        [{ $set: { seconds: { $add: [{ $ifNull: ['$seconds', 0] }, add] }, lastPing: now, expiresAt: usageExpiry(day) } }],
        { upsert: true }
      );
      res.json({ ok: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── My own usage: last 7 days, newest first ────────────────────────────────
  app.get('/api/usage/me', requireAuth, async (req, res) => {
    try {
      const days = Array.from({ length: USAGE_DAYS }, (_, i) => usageDay(i));
      const rows = await AppUsage.find({ userId: req.user.id, day: { $in: days } }).lean();
      const map = new Map(rows.map(r => [r.day, r.seconds]));
      res.json({ days: days.map(day => ({ day, seconds: Math.round(map.get(day) || 0) })) });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: students' usage for one day (?back=0..6), most used first ────────
  app.get('/api/admin/usage', requireHost, async (req, res) => {
    try {
      const back = Math.min(Math.max(parseInt(req.query.back, 10) || 0, 0), USAGE_DAYS - 1);
      const day = usageDay(back);
      // safety net for any old row saved without an expiry date
      await AppUsage.deleteMany({ day: { $lt: usageDay(USAGE_DAYS - 1) } });
      const rows = await AppUsage.find({ day, seconds: { $gt: 0 } })
        .sort({ seconds: -1 }).populate('userId', 'name username role').lean();
      const users = rows.filter(r => r.userId && r.userId.role === 'student')
        .map(r => ({ name: r.userId.name, username: r.userId.username || '', seconds: Math.round(r.seconds) }));
      res.json({ day, users });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: who of a tag participated in the last 18 hours
  //    ?tag=10th&type=syllabus|regular ────────────────────────────────────────
  app.get('/api/admin/tag-participation', requireHost, async (req, res) => {
    try {
      const tag = String(req.query.tag || '');
      if (!VALID_TAGS.includes(tag)) return res.status(400).json({ error: 'Unknown tag' });
      const type = req.query.type === 'syllabus' ? 'syllabus' : 'regular';
      const since = new Date(Date.now() - 18 * 60 * 60 * 1000);

      const students = await User.find({ tags: tag, role: 'student' }).select('name username createdAt').lean();
      const ids = students.map(s => s._id);
      const attempts = await TestAttempt.find({ userId: { $in: ids }, $or: [{ startedAt: { $gte: since } }, { submittedAt: { $gte: since } }] })
        .select('testId userId score correct incorrect skipped completed startedAt submittedAt').lean();
      const meta = await testMetaMap([...new Set(attempts.map(a => a.testId.toString()))].map(id => new mongoose.Types.ObjectId(id)));

      const byUser = new Map();
      for (const a of attempts) {
        const t = meta.get(a.testId.toString());
        if (!t) continue;
        if ((t.type === 'syllabus') !== (type === 'syllabus')) continue;
        if (!byUser.has(a.userId.toString())) byUser.set(a.userId.toString(), []);
        byUser.get(a.userId.toString()).push({
          testTitle: t.title, score: a.score || 0, total: t.qc, completed: !!a.completed,
          at: a.submittedAt || a.startedAt,
        });
      }
      const participated = [], notParticipated = [];
      students.sort((a, b) => a.name.localeCompare(b.name));
      for (const s of students) {
        const row = { id: s._id, name: s.name, username: s.username || '' };
        const list = byUser.get(s._id.toString());
        if (list) participated.push({ ...row, attempts: list }); else notParticipated.push(row);
      }
      res.json({ tag, type, participated, notParticipated });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: one student's overall test-participation history ─────────────────
  app.get('/api/admin/users/:id/attempts', requireHost, async (req, res) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'User not found' });
      const attempts = await TestAttempt.find({ userId: req.params.id })
        .select('testId score correct incorrect skipped completed startedAt submittedAt archived autoSubmitted')
        .sort({ startedAt: -1 }).limit(300).lean();
      const meta = await testMetaMap([...new Set(attempts.map(a => a.testId.toString()))].map(id => new mongoose.Types.ObjectId(id)));
      res.json({ attempts: attempts.map(a => {
        const t = meta.get(a.testId.toString()) || {};
        return {
          id: a._id, testTitle: t.title || '(deleted test)', type: t.type === 'syllabus' ? 'syllabus' : 'regular',
          score: a.score || 0, total: t.qc || 0, correct: a.correct || 0, incorrect: a.incorrect || 0, skipped: a.skipped || 0,
          completed: !!a.completed, archived: !!a.archived, at: a.submittedAt || a.startedAt,
        };
      })});
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── NOTICE ──────────────────────────────────────────────────────────────────

  app.get('/api/notice', async (req, res) => {
    try {
      const n = await Notice.findOne().lean();
      res.json({ text: n?.text || '' });
    } catch (e) { res.status(500).json({ error: 'Failed' }); }
  });

  app.post('/api/notice', requireHost, async (req, res) => {
    try {
      const { text } = req.body;
      await Notice.findOneAndUpdate({}, { text: (text || '').slice(0, 500), updatedAt: new Date() }, { upsert: true });
      res.json({ ok: true });
    } catch (e) { res.status(500).json({ error: 'Failed' }); }
  });

  // ── SCHEDULES ────────────────────────────────────────────────────────────────

  app.get('/api/schedules', async (req, res) => {
    try {
      const schedules = await Schedule.find({ ts: { $gt: Date.now() - 3600000 } }).sort({ ts: 1 }).lean();
      res.json({ schedules });
    } catch (e) { res.status(500).json({ error: 'Failed to fetch schedules' }); }
  });

  app.post('/api/schedules', requireAuth, async (req, res) => {
    try {
      const { title, ts, notes } = req.body;
      if (!title?.trim() || !ts) return res.status(400).json({ error: 'Title and timestamp required' });
      if (ts <= Date.now()) return res.status(400).json({ error: 'Timestamp must be in the future' });
      const schedule = await Schedule.create({ title: title.trim(), ts, notes: notes?.trim() || '' });
      res.json({ ok: true, schedule });
    } catch (e) { res.status(500).json({ error: 'Failed to create schedule' }); }
  });

  app.delete('/api/schedules/:id', requireAuth, async (req, res) => {
    try {
      const result = await Schedule.findByIdAndDelete(req.params.id);
      if (!result) return res.status(404).json({ error: 'Schedule not found' });
      res.json({ ok: true });
    } catch (e) { res.status(500).json({ error: 'Failed to delete schedule' }); }
  });

  // ── LEADERBOARD ──────────────────────────────────────────────────────────────

  app.get('/api/leaderboard', async (req, res) => {
    try {
      const period = req.query.period || 'all';

      // Ranked by questions attempted in tests + live quizzes.
      const now = new Date();
      let since = null;                       // 'all'
      if (period === 'today') {
        // Midnight of the current UTC day (5:30 AM IST)
        since = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
      } else if (period === 'week') {
        since = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);   // rolling 7 days
      }

      const agg = await AttemptLog.aggregate([
        ...(since ? [{ $match: { date: { $gte: since } } }] : []),
        { $group: { _id: '$userId', total: { $sum: 1 }, userName: { $last: '$userName' } } },
        { $sort: { total: -1, _id: 1 } },
      ]);

      // Drop deleted accounts and show each student's current name.
      const users = await User.find({ _id: { $in: agg.map(e => e._id) } }).select('name').lean();
      const names = new Map(users.map(u => [String(u._id), u.name]));

      return res.json({ leaderboard: agg.filter(e => names.has(String(e._id))).map(e => ({
        userId:     String(e._id),
        userName:   names.get(String(e._id)) || e.userName || 'Unknown',
        totalScore: e.total,
      }))});
    } catch (e) {
      console.error('/api/leaderboard error:', e.message);
      res.status(500).json({ error: 'Failed to fetch leaderboard' });
    }
  });

  app.post('/api/leaderboard', requireAuth, async (req, res) => {
    try {
      const entries = req.body.entries;
      if (!Array.isArray(entries) || !entries.length)
        return res.status(400).json({ error: 'entries array required' });
      for (const e of entries) {
        if (!e.userId) continue;
        await LeaderboardEntry.findOneAndUpdate(
          { userId: e.userId },
          { $inc: { totalScore: e.totalScore || 0, sessionsPlayed: 1 }, $set: { userName: e.userName, updatedAt: new Date() } },
          { upsert: true }
        );
      }
      res.json({ ok: true });
    } catch (e) { res.status(500).json({ error: 'Failed to save leaderboard' }); }
  });

  // ── SESSION HISTORY ──────────────────────────────────────────────────────────

  app.get('/api/admin/sessions/:userId', requireHost, async (req, res) => {
    try {
      let uid;
      try { uid = new mongoose.Types.ObjectId(req.params.userId); }
      catch(castErr) { return res.status(400).json({ error: 'Invalid user ID' }); }
      const sessions = await SessionEntry.find({ userId: uid }).sort({ date: -1 }).limit(100).lean();
      res.json({ history: sessions.map(s => ({
        date: s.date.toISOString(), score: s.score, total: s.total,
        correct: s.correct, rank: s.rank, participants: s.participants, fastestMs: s.fastestMs ?? null,
      }))});
    } catch (e) { res.status(500).json({ error: 'Failed to fetch sessions' }); }
  });

  app.get('/api/sessions', requireAuth, async (req, res) => {
    try {
      const sessions = await SessionEntry.find({ userId: req.user.id }).sort({ date: -1 }).limit(100).lean();
      res.json({ history: sessions.map(s => ({
        date: s.date.toISOString(), score: s.score, total: s.total,
        correct: s.correct, rank: s.rank, participants: s.participants, fastestMs: s.fastestMs ?? null,
      }))});
    } catch (e) {
      console.error('/api/sessions GET error:', e.message);
      res.status(500).json({ error: 'Failed to fetch session history' });
    }
  });

  app.post('/api/sessions', requireAuth, async (req, res) => {
    try {
      const { date, score, total, correct, rank, participants, fastestMs } = req.body;
      await SessionEntry.create({
        userId:       req.user.id,
        date:         date ? new Date(date) : new Date(),
        score:        Number(score)        || 0,
        total:        Number(total)        || 0,
        correct:      Number(correct)      || 0,
        rank:         Number(rank)         || 0,
        participants: Number(participants) || 0,
        fastestMs:    fastestMs != null ? Number(fastestMs) : null,
      });
      res.json({ ok: true });
    } catch (e) {
      console.error('/api/sessions POST error:', e.message);
      res.status(500).json({ error: 'Failed to save session' });
    }
  });

  // ── SELF QUIZ REPORTS ────────────────────────────────────────────────────────

  app.post('/api/selfquiz/report', async (req, res) => {
    try {
      const { question, correct, reportedAnswer, reporterName, note } = req.body;
      if (!question?.text) return res.status(400).json({ error: 'question.text required' });

      const existing = shared.questionReports.find(r => r.question.text === question.text);
      if (existing) {
        existing.count += 1;
        existing.note   = note || existing.note;
        existing.ts     = Date.now();
        // Fill in the wrong answer if we didn't already have one — keeps the
        // first concrete example rather than clobbering it with a later null.
        if (existing.reportedAnswer === null && reportedAnswer !== null && reportedAnswer !== undefined) {
          existing.reportedAnswer = reportedAnswer;
        }
        // Sync update to DB
        ReportDB.findOneAndUpdate(
          { rid: existing.rid },
          { $set: { count: existing.count, note: existing.note, ts: existing.ts, reportedAnswer: existing.reportedAnswer } }
        ).catch(() => {});
      } else {
        const newRep = {
          rid:            ++shared.reportCounter,
          question,
          correct:        correct ?? null,
          reportedAnswer: reportedAnswer ?? null,
          reporterName:   (reporterName || 'Host (Self Quiz)').slice(0, 40),
          reporterPids:   ['selfquiz'],
          note:           note || '',
          ts:             Date.now(),
          count:          1,
          source:         'selfquiz',
        };
        shared.questionReports.push(newRep);
        // Persist to MongoDB so reports survive server restarts
        ReportDB.create(newRep).catch(e => console.warn('[ReportDB] selfquiz save error:', e.message));
      }
      txHost({ type: 'report_received', reports: shared.questionReports });
      res.json({ ok: true });
    } catch(e) {
      console.error('/api/selfquiz/report error:', e.message);
      res.status(500).json({ error: 'Failed to save report' });
    }
  });

  app.get('/api/selfquiz/reports', requireHost, (req, res) => {
    res.json({ reports: shared.questionReports });
  });

  // ── SESSION BACKUP ───────────────────────────────────────────────────────────

  app.get('/api/session-backup', requireHost, async (req, res) => {
    try {
      const { windowStart, windowEnd } = getBackupWindow();
      const backup = await SessionBackup.findOne({ windowStart }).lean();
      if (!backup) return res.json({ ok: true, found: false, participants: [], windowStart, windowEnd });
      const participants = backup.participants.slice().sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0));
      res.json({ ok: true, found: true, participants, windowStart: backup.windowStart, windowEnd: backup.windowEnd, updatedAt: backup.updatedAt });
    } catch (e) {
      console.error('/api/session-backup GET error:', e.message);
      res.status(500).json({ error: 'Failed to fetch backup' });
    }
  });

  app.post('/api/session-backup/restore', requireHost, async (req, res) => {
    try {
      const { windowStart } = getBackupWindow();
      const backup = await SessionBackup.findOne({ windowStart }).lean();
      if (!backup) return res.status(404).json({ error: "No backup found for today's window" });
      // Note: actual score restoration via WebSocket 'restore_backup' message is preferred.
      // This REST endpoint exists as a fallback for HTTP-only clients.
      res.json({ ok: true, message: 'Use the restore_backup WebSocket message to restore scores into the live session.' });
    } catch (e) {
      console.error('/api/session-backup/restore error:', e.message);
      res.status(500).json({ error: 'Failed to restore backup' });
    }
  });
  /* ══════════════════════════════════════════════════════════════════════════
     PLANNED TEST API
  ══════════════════════════════════════════════════════════════════════════ */

  // ── Host: create a test ────────────────────────────────────────────────────
  app.post('/api/tests', requireHost, async (req, res) => {
    try {
      const { title, subject, timerType, timerValue, questions,
              sourceRepo, sourceFiles, sourceStart, sourceCount,
              availFrom, availTo, tags } = req.body;
      if (!title?.trim()) return res.status(400).json({ error: 'Title required' });
      if (!questions?.length) return res.status(400).json({ error: 'No questions provided' });
      const from = availFrom ? new Date(availFrom) : null;
      const to   = availTo   ? new Date(availTo)   : null;
      if (from && isNaN(from.getTime())) return res.status(400).json({ error: 'Invalid start time' });
      if (to && isNaN(to.getTime()))     return res.status(400).json({ error: 'Invalid end time' });
      if (from && to && from >= to)      return res.status(400).json({ error: 'Start time must be before end time' });
      const test = await PlannedTest.create({
        title: title.trim(), subject: (subject||'').trim(),
        timerType: timerType||'none', timerValue: timerValue||0,
        questions, sourceRepo, sourceFiles, sourceStart, sourceCount,
        availFrom: from, availTo: to,
        tags: Array.isArray(tags) ? cleanTags(tags) : undefined,   // undefined → schema default ['10th']
        createdBy: req.user.id,
      });
      res.json({ ok: true, test });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  /* ════════════════════════════════════════════════════════════════════════
     SYLLABUS TEST — presets, the global daily window, and publishing.
     Entirely separate from the regular test flow above; nothing here alters
     it. A TestPreset is a reusable template; Publish spins up a fresh
     PlannedTest (type:'syllabus') from it without consuming the preset.
     ══════════════════════════════════════════════════════════════════════ */

  // ── Host: get / set the single global daily window ─────────────────────────
  // Readable by any authenticated user (students need it to know when the
  // Syllabus Test button is active); only a host can change it.
  app.get('/api/syllabus-window', requireAuth, async (req, res) => {
    try {
      const win = await SyllabusWindow.findOne({}).lean();
      res.json({
        fromTime: win?.fromTime || null,
        toTime: win?.toTime || null,
        isOpen: isSyllabusWindowOpen(win, resolveNow(req)),
      });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });
  app.post('/api/syllabus-window', requireHost, async (req, res) => {
    try {
      const { fromTime, toTime } = req.body;
      const hhmm = /^([01]\d|2[0-3]):[0-5]\d$/;
      if (!hhmm.test(fromTime||'') || !hhmm.test(toTime||''))
        return res.status(400).json({ error: 'fromTime/toTime must be "HH:MM" 24h' });
      const win = await SyllabusWindow.findOneAndUpdate(
        {}, { fromTime, toTime, updatedAt: new Date() },
        { upsert: true, new: true },
      );
      res.json({ ok: true, fromTime: win.fromTime, toTime: win.toTime, isOpen: isSyllabusWindowOpen(win, resolveNow(req)) });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: get / set the answer-reveal waiting intervals ────────────────────
  app.get('/api/test-timing', requireHost, async (req, res) => {
    try { res.json(await getTestTiming()); }
    catch (e) { res.status(500).json({ error: e.message }); }
  });
  app.post('/api/test-timing', requireHost, async (req, res) => {
    try {
      const update = { updatedAt: new Date() };
      for (const key of Object.keys(TIMING_DEFAULTS)) {
        const v = req.body?.[key];
        if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 60)
          return res.status(400).json({ error: 'Each value must be a number from 0 to 60 seconds' });
        update[key] = v;
      }
      await TestTiming.findOneAndUpdate({}, update, { upsert: true, new: true });
      res.json({ ok: true, ...(await getTestTiming()) });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: create a preset (template only — does not publish anything) ──────
  app.post('/api/presets', requireHost, async (req, res) => {
    try {
      const { title, subject, timerType, timerValue, questions, randomize,
              sourceRepo, sourceFiles, sourceStart, sourceCount, folderId, tags } = req.body;
      if (!title?.trim()) return res.status(400).json({ error: 'Title required' });
      if (!questions?.length) return res.status(400).json({ error: 'No questions provided' });
      const folder = await resolveFolderId(folderId);
      if (folder.error) return res.status(400).json({ error: folder.error });
      const preset = await TestPreset.create({
        title: title.trim(), subject: (subject||'').trim(),
        timerType: timerType||'none', timerValue: timerValue||0,
        questions, randomize: !!randomize,
        tags: Array.isArray(tags) ? cleanTags(tags) : undefined,
        sourceRepo, sourceFiles, sourceStart, sourceCount,
        folderId: folder.id,
        createdBy: req.user.id,
      });
      res.json({ ok: true, preset });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: list all presets (with a lightweight publish count) ──────────────
  app.get('/api/presets', requireHost, async (req, res) => {
    try {
      // Aggregate (rather than .select('-questions')) so each preset also
      // carries its question count without shipping the questions themselves.
      const presets = await TestPreset.aggregate([
        { $addFields: { questionCount: { $size: { $ifNull: ['$questions', []] } } } },
        { $project: { questions: 0 } },
        { $sort: { createdAt: -1 } },
      ]);
      const counts = await PlannedTest.aggregate([
        { $match: { type: 'syllabus', presetId: { $in: presets.map(p => p._id) } } },
        { $group: { _id: '$presetId', count: { $sum: 1 } } },
      ]);
      const countMap = Object.fromEntries(counts.map(c => [c._id.toString(), c.count]));
      const folderDocs = await SyllabusFolder.find({}).lean();
      const inFolder = {};
      presets.forEach(p => { if (p.folderId) inFolder[p.folderId.toString()] = (inFolder[p.folderId.toString()] || 0) + 1; });
      const folders = folderDocs
        .map(f => ({ ...f, presetCount: inFolder[f._id.toString()] || 0 }))
        .sort(naturalByName);
      res.json({
        presets: presets.map(p => ({ ...p, publishedCount: countMap[p._id.toString()] || 0 })),
        folders,
      });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: fetch one preset WITH its full baked-in questions — used to
  //    prefill the edit form (the list route above strips questions to stay
  //    light). ───────────────────────────────────────────────────────────────
  app.get('/api/presets/:id', requireHost, async (req, res) => {
    try {
      const preset = await TestPreset.findById(req.params.id).lean();
      if (!preset) return res.status(404).json({ error: 'Preset not found' });
      res.json({ preset });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: edit a preset's settings (does not touch already-published tests) ─
  app.put('/api/presets/:id', requireHost, async (req, res) => {
    try {
      const { title, subject, timerType, timerValue, questions, randomize,
              sourceRepo, sourceFiles, sourceStart, sourceCount, tags } = req.body;
      const preset = await TestPreset.findById(req.params.id);
      if (!preset) return res.status(404).json({ error: 'Preset not found' });
      if (title !== undefined) preset.title = title.trim();
      if (subject !== undefined) preset.subject = subject.trim();
      if (timerType !== undefined) preset.timerType = timerType;
      if (timerValue !== undefined) preset.timerValue = timerValue;
      if (Array.isArray(questions) && questions.length) preset.questions = questions;
      if (randomize !== undefined) preset.randomize = !!randomize;
      if (Array.isArray(tags)) preset.tags = cleanTags(tags);
      if (sourceRepo !== undefined) preset.sourceRepo = sourceRepo;
      if (Array.isArray(sourceFiles)) preset.sourceFiles = sourceFiles;
      if (sourceStart !== undefined) preset.sourceStart = sourceStart;
      if (sourceCount !== undefined) preset.sourceCount = sourceCount;
      await preset.save();
      res.json({ ok: true, preset });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: delete a preset (published tests from it are left intact) ────────
  app.delete('/api/presets/:id', requireHost, async (req, res) => {
    try {
      const preset = await TestPreset.findByIdAndDelete(req.params.id);
      if (!preset) return res.status(404).json({ error: 'Preset not found' });
      res.json({ ok: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: folders (for sorting presets) ────────────────────────────────────
  app.post('/api/folders', requireHost, async (req, res) => {
    try {
      const v = await validateFolderName(req.body?.name);
      if (v.error) return res.status(400).json({ error: v.error });
      const folder = await SyllabusFolder.create({ name: v.name, createdBy: req.user.id });
      res.json({ ok: true, folder });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // Rename and/or lock/unlock. Locking hides the folder's contents from
  // students and blocks starting its tests; nothing is deleted or changed.
  app.put('/api/folders/:id', requireHost, async (req, res) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Folder not found' });
      const folder = await SyllabusFolder.findById(req.params.id);
      if (!folder) return res.status(404).json({ error: 'Folder not found' });
      const { name, locked } = req.body || {};
      if (name !== undefined) {
        const v = await validateFolderName(name, folder._id);
        if (v.error) return res.status(400).json({ error: v.error });
        folder.name = v.name;
      }
      if (locked !== undefined) {
        if (typeof locked !== 'boolean') return res.status(400).json({ error: 'locked must be true or false' });
        folder.locked = locked;
      }
      await folder.save();
      res.json({ ok: true, folder });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // Deleting a folder never deletes presets — they drop back to the top level.
  app.delete('/api/folders/:id', requireHost, async (req, res) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Folder not found' });
      const folder = await SyllabusFolder.findByIdAndDelete(req.params.id);
      if (!folder) return res.status(404).json({ error: 'Folder not found' });
      await TestPreset.updateMany({ folderId: folder._id }, { $set: { folderId: null } });
      res.json({ ok: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: move a preset into a folder (folderId: null → top level) ─────────
  app.put('/api/presets/:id/move', requireHost, async (req, res) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Preset not found' });
      const folder = await resolveFolderId(req.body?.folderId);
      if (folder.error) return res.status(400).json({ error: folder.error });
      const preset = await TestPreset.findByIdAndUpdate(req.params.id, { $set: { folderId: folder.id } }, { new: true }).select('-questions');
      if (!preset) return res.status(404).json({ error: 'Preset not found' });
      res.json({ ok: true, preset });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: publish a preset — spins up a brand-new live syllabus test.
  //    The preset itself is left untouched so it can be published again
  //    later for a fresh round (e.g. tomorrow). ───────────────────────────────
  app.post('/api/presets/:id/publish', requireHost, async (req, res) => {
    try {
      const preset = await TestPreset.findById(req.params.id).lean();
      if (!preset) return res.status(404).json({ error: 'Preset not found' });
      let questions = preset.questions;
      if (preset.randomize) questions = questions.slice().sort(() => Math.random() - .5);
      const test = await PlannedTest.create({
        title: preset.title, subject: preset.subject,
        timerType: preset.timerType, timerValue: preset.timerValue,
        type: 'syllabus', presetId: preset._id,
        tags: Array.isArray(preset.tags) ? preset.tags : [],   // legacy presets (no field) stay visible to everyone
        questions,
        sourceRepo: preset.sourceRepo, sourceFiles: preset.sourceFiles,
        sourceStart: preset.sourceStart, sourceCount: preset.sourceCount,
        // No availFrom/availTo — syllabus tests are gated by the single
        // global daily window instead, checked at list/start time.
        createdBy: req.user.id,
      });
      res.json({ ok: true, test });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: list all tests ───────────────────────────────────────────────────
  app.get('/api/tests/host', requireHost, async (req, res) => {
    try {
      // Not scoped to createdBy: this is a single-admin app (one 'host' role,
      // not per-teacher isolation — see /api/tests/:id/host below, which
      // already has no such restriction). Filtering the list by createdBy
      // meant a test became permanently invisible in history the moment it
      // was created under a different host session/account than whichever
      // one is currently logged in — even though it's still fully active
      // and students can take it. Every host should see every test.
      const tests = await PlannedTest.find({})
        .select('-questions').sort({ createdAt: -1 }).lean();
      res.json({ tests });
    } catch (e) {
      console.error('/api/tests/host error:', e);
      res.status(500).json({ error: e.message });
    }
  });

  // ── Host: get one test with full questions ─────────────────────────────────
  app.get('/api/tests/:id/host', requireHost, async (req, res) => {
    try {
      const test = await PlannedTest.findById(req.params.id).lean();
      if (!test) return res.status(404).json({ error: 'Not found' });
      res.json({ test });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: update status (close/reopen) ────────────────────────────────────
  app.put('/api/tests/:id/status', requireHost, async (req, res) => {
    try {
      const { status } = req.body;
      if (!['active','closed'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
      const test = await PlannedTest.findOneAndUpdate(
        { _id: req.params.id },
        { status }, { new: true }
      );
      if (!test) return res.status(404).json({ error: 'Not found' });
      res.json({ ok: true, test });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: reschedule (update availability window) ─────────────────────────
  app.put('/api/tests/:id/schedule', requireHost, async (req, res) => {
    try {
      const { availFrom, availTo } = req.body;
      const from = availFrom ? new Date(availFrom) : null;
      const to   = availTo   ? new Date(availTo)   : null;
      if (availFrom && isNaN(from.getTime())) return res.status(400).json({ error: 'Invalid start time' });
      if (availTo && isNaN(to.getTime()))     return res.status(400).json({ error: 'Invalid end time' });
      if (from && to && from >= to)           return res.status(400).json({ error: 'Start time must be before end time' });
      const test = await PlannedTest.findOneAndUpdate(
        { _id: req.params.id },
        { availFrom: from, availTo: to },
        { new: true }
      );
      if (!test) return res.status(404).json({ error: 'Not found' });
      res.json({ ok: true, test });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: delete a test ───────────────────────────────────────────────────
  app.delete('/api/tests/:id', requireHost, async (req, res) => {
    try {
      await PlannedTest.findOneAndDelete({ _id: req.params.id });
      await TestAttempt.deleteMany({ testId: req.params.id });
      res.json({ ok: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: get all attempts for a test ─────────────────────────────────────
  app.get('/api/tests/:id/attempts', requireHost, async (req, res) => {
    try {
      const attempts = await TestAttempt.find({ testId: req.params.id, archived: { $ne: true } })
        .sort({ score: -1, submittedAt: 1 }).lean();
      res.json({ attempts });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: get one attempt in full (per-question detail) ───────────────────
  app.get('/api/tests/:testId/attempts/:attemptId', requireHost, async (req, res) => {
    try {
      const attempt = await TestAttempt.findById(req.params.attemptId).lean();
      const test    = await PlannedTest.findById(req.params.testId).lean();
      if (!attempt || !test) return res.status(404).json({ error: 'Not found' });
      res.json({ attempt, questions: test.questions });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Student: list available (active) tests. ?type=regular|syllabus,
  //    defaults to 'regular' so any existing client call is unaffected. ──────
  app.get('/api/tests', requireAuth, async (req, res) => {
    try {
      const now = new Date();
      const type = req.query.type === 'syllabus' ? 'syllabus' : 'regular';
      // Pre-existing tests created before this field existed have no `type`
      // in the raw DB doc (schema defaults don't apply to .lean() reads), so
      // match "regular" as "not syllabus" rather than an exact equality.
      const query = { status: 'active', type: type === 'syllabus' ? 'syllabus' : { $ne: 'syllabus' } };
      const and = [];
      if (type === 'regular') {
        // Still show tests scheduled to start in the future (so the client can
        // render a countdown) — only fully hide ones whose end time has passed.
        and.push({ $or: [{ availTo: null }, { availTo: { $gte: now } }] });
      }
      // Tag visibility: students only see tests carrying one of their tags
      // (or untagged/legacy tests). Hosts previewing the list see everything.
      if (req.user.role !== 'host') {
        const me = await User.findById(req.user.id).select('tags').lean();
        and.push(tagVisibleFilter(me?.tags || []));
      }
      if (and.length) query.$and = and;
      // Count questions inside MongoDB: pulling every question of every active
      // test just to count them made this list slower with each new test.
      const tests = await PlannedTest.aggregate([
        { $match: query },
        { $project: {
          title: 1, subject: 1, timerType: 1, timerValue: 1, createdAt: 1, sourceRepo: 1,
          availFrom: 1, availTo: 1, type: 1, presetId: 1,
          questionCount: { $size: { $ifNull: ['$questions', []] } },
        } },
      ]);
      // Which of these does this student already have an attempt on?
      // Regular: only unfinished ones matter (drives Start → Rejoin).
      // Syllabus: a syllabus test disappears from this list entirely the
      // moment the student completes it — full attempts are excluded below.
      const myAttempts = await TestAttempt.find({
        userId: req.user.id, testId: { $in: tests.map(t => t._id) }, archived: { $ne: true },
        ...(type === 'syllabus' ? {} : { completed: false }),
      }).select('testId completed').lean();
      const completedSet   = new Set(myAttempts.filter(a => a.completed).map(a => a.testId.toString()));
      const inProgressSet  = new Set(myAttempts.filter(a => !a.completed).map(a => a.testId.toString()));
      const questionCounts = tests
        .filter(t => type !== 'syllabus' || !completedSet.has(t._id.toString()))
        .map(t => ({
          ...t,
          presetId: type === 'syllabus' ? t.presetId : undefined,
          inProgress: inProgressSet.has(t._id.toString()),
        }));

      if (type !== 'syllabus') return res.json({ tests: questionCounts });

      // ── Syllabus: group by folder ────────────────────────────────────────
      // A test's folder is its preset's folder (looked up live). A folder is
      // only sent when it holds at least one test THIS student can still take
      // (empty / fully-completed folders never show). Locked folders are sent
      // as name-only stubs — their tests are withheld from the response.
      const presetIds = [...new Set(questionCounts.map(t => t.presetId).filter(Boolean).map(String))];
      const presetDocs = presetIds.length
        ? await TestPreset.find({ _id: { $in: presetIds } }).select('folderId').lean() : [];
      const folderOfPreset = new Map(presetDocs.filter(p => p.folderId).map(p => [p._id.toString(), p.folderId.toString()]));
      const folderIds = [...new Set(folderOfPreset.values())];
      const folderDocs = folderIds.length
        ? await SyllabusFolder.find({ _id: { $in: folderIds } }).select('name locked').lean() : [];
      const folderById = new Map(folderDocs.map(f => [f._id.toString(), f]));

      const perFolder = new Map();   // folderId → visible test count
      const outTests = [];
      for (const t of questionCounts) {
        const fid = t.presetId ? folderOfPreset.get(t.presetId.toString()) : null;
        const folder = fid ? folderById.get(fid) : null;   // null if folder was deleted
        if (folder) {
          perFolder.set(fid, (perFolder.get(fid) || 0) + 1);
          if (folder.locked) continue;                      // never leak locked contents
        }
        outTests.push({ ...t, presetId: undefined, folderId: folder ? fid : null });
      }
      const folders = folderDocs
        .map(f => ({ _id: f._id, name: f.name, locked: !!f.locked, testCount: perFolder.get(f._id.toString()) || 0 }))
        .filter(f => f.testCount > 0)
        .sort(naturalByName);
      res.json({ tests: outTests, folders });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Student: start / resume a test ─────────────────────────────────────────
  // Idempotent: calling this again for a test the student already started
  // (rejoin after closing the browser, switching apps, losing connection, etc.)
  // returns the SAME attempt — same startedAt, same saved answers — so the
  // clock can never be reset and progress is never lost. If the time budget
  // ran out while they were away, it is auto-submitted here instead.
  app.get('/api/tests/:id/take', requireAuth, async (req, res) => {
    try {
      const test = await PlannedTest.findById(req.params.id).lean();
      if (!test || test.status !== 'active') return res.status(404).json({ error: 'Test not available' });

      const existingDone = await TestAttempt.findOne({ testId: req.params.id, userId: req.user.id, completed: true, archived: { $ne: true } });
      if (existingDone) return res.status(409).json({ error: 'Already submitted', attemptId: existingDone._id });

      // A test inside a LOCKED syllabus folder can't be started or rejoined
      // until the host unlocks the folder (enforced here, not just in the UI).
      if (test.type === 'syllabus') {
        const folder = await folderForTest(test);
        if (folder?.locked) {
          return res.status(403).json({ error: `The folder "${folder.name}" is locked by the host`, folderLocked: true });
        }
      }

      // Correct answers are now sent along with the test so the client can
      // reveal right/wrong the instant a student taps an option, with no
      // network round-trip in between. This is purely cosmetic feedback —
      // the score that actually counts is always recomputed server-side
      // from the saved answers when the attempt is finalized (see
      // finalizeAttempt), so a tampered client display can't change a grade.
      const questions = test.questions;

      let attempt = await TestAttempt.findOne({ testId: req.params.id, userId: req.user.id, completed: false });

      if (attempt) {
        if (test.timerType === 'perQuestion') {
          // Fast-forward through any question slots that fully elapsed while
          // the student was away, anchored to real per-question start times
          // (not a fixed multiple of the test start) so no leftover time from
          // an earlier question ever gets folded into a later one.
          const { idx, qStart, expired } = perQuestionCatchup(test, attempt);
          if (expired) {
            const result = await finalizeAttempt(attempt, test, { auto: true });
            return res.status(409).json({ error: 'Time ran out while you were away — test was auto-submitted', autoSubmitted: true, result });
          }
          if (idx !== attempt.currentQIdx || qStart !== new Date(attempt.questionStartedAt).getTime()) {
            attempt.currentQIdx = idx;
            attempt.questionStartedAt = new Date(qStart);
            await attempt.save();
          }
        } else {
          const deadline = attemptDeadline(test, attempt.startedAt);
          if (deadline !== null && Date.now() > deadline) {
            const result = await finalizeAttempt(attempt, test, { auto: true });
            return res.status(409).json({ error: 'Time ran out while you were away — test was auto-submitted', autoSubmitted: true, result });
          }
        }
        // Resume exactly where they left off.
        return res.json({
          test: { ...test, questions },
          attempt: { id: attempt._id, startedAt: attempt.startedAt, answers: attempt.answers, currentQIdx: attempt.currentQIdx, questionStartedAt: attempt.questionStartedAt },
          delays: await delaysForTest(test),
          resuming: true,
        });
      }

      if (req.user.role !== 'host') {
        const me = await User.findById(req.user.id).select('tags').lean();
        if (!testVisibleToTags(test, me?.tags || [])) return res.status(403).json({ error: 'This test is not available for your group' });
      }
      const now = new Date();
      if (test.availFrom && now < new Date(test.availFrom)) {
        return res.status(403).json({ error: 'This test hasn\'t started yet', availFrom: test.availFrom });
      }
      if (test.availTo && now > new Date(test.availTo)) {
        return res.status(403).json({ error: 'This test has closed' });
      }
      if (test.type === 'syllabus') {
        const win = await SyllabusWindow.findOne({}).lean();
        if (!isSyllabusWindowOpen(win, resolveNow(req))) {
          return res.status(403).json({ error: 'Syllabus Test is closed right now', fromTime: win?.fromTime, toTime: win?.toTime });
        }
      }
      attempt = await TestAttempt.create({
        testId: req.params.id,
        userId: req.user.id,
        userName: req.user.name,
        answers: new Array(test.questions.length).fill(null),
        startedAt: now,
        currentQIdx: 0,
        questionStartedAt: now,
        completed: false,
      });
      res.json({
        test: { ...test, questions },
        attempt: { id: attempt._id, startedAt: attempt.startedAt, answers: attempt.answers, currentQIdx: attempt.currentQIdx, questionStartedAt: attempt.questionStartedAt },
        delays: await delaysForTest(test),
        resuming: false,
      });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Student: save progress on one question (locks in answer, marks furthest
  //    question reached) — called after every answer so a rejoin can resume
  //    mid-test even if the student never gets to hit Submit themselves. ──────
  app.post('/api/tests/:id/progress', requireAuth, async (req, res) => {
    try {
      const { questionIdx, answer } = req.body;
      if (typeof questionIdx !== 'number') return res.status(400).json({ error: 'questionIdx required' });
      const attempt = await TestAttempt.findOne({ testId: req.params.id, userId: req.user.id, completed: false });
      if (!attempt) return res.status(404).json({ error: 'No active attempt' });
      const test = await PlannedTest.findById(req.params.id).lean();
      if (test) {
        if (test.timerType === 'perQuestion') {
          const { expired } = perQuestionCatchup(test, attempt);
          if (expired) {
            const result = await finalizeAttempt(attempt, test, { auto: true });
            return res.status(409).json({ error: 'Time ran out — test was auto-submitted', autoSubmitted: true, result });
          }
        } else {
          const deadline = attemptDeadline(test, attempt.startedAt);
          if (deadline !== null && Date.now() > deadline) {
            const result = await finalizeAttempt(attempt, test, { auto: true });
            return res.status(409).json({ error: 'Time ran out — test was auto-submitted', autoSubmitted: true, result });
          }
        }
      }
      if (questionIdx >= 0 && questionIdx < attempt.answers.length) {
        attempt.answers[questionIdx] = (answer === null || answer === undefined) ? null : answer;
      }
      // While the answer reveal is on screen, push the next question's anchor
      // past the pause so a long pause can't eat its time (or get the attempt
      // swept as expired). /qstart replaces this with the real start time.
      if (test?.timerType === 'perQuestion' && typeof answer === 'number' && questionIdx + 1 > attempt.currentQIdx) {
        const d = await delaysForTest(test);
        const wait = answer === test.questions[questionIdx]?.correct ? d.correct : d.wrong;
        attempt.questionStartedAt = new Date(Date.now() + wait * 1000);
      }
      attempt.currentQIdx = Math.max(attempt.currentQIdx, questionIdx + 1);
      await attempt.save();
      await logAttempted(attempt).catch(e => console.warn('[Leaderboard] log error:', e.message));
      res.json({ ok: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Student: mark the real moment a new question became visible ────────────
  // Called exactly once, right as the client transitions to a new question
  // (after any reveal pause) — this is what anchors that question's own
  // fixed timer window server-side, so a rejoin/refresh mid-test resumes
  // with the correct remaining time instead of re-granting a full slot or
  // inheriting time left over from the previous question.
  app.post('/api/tests/:id/qstart', requireAuth, async (req, res) => {
    try {
      const { questionIdx } = req.body;
      if (typeof questionIdx !== 'number') return res.status(400).json({ error: 'questionIdx required' });
      const attempt = await TestAttempt.findOne({ testId: req.params.id, userId: req.user.id, completed: false });
      if (!attempt) return res.status(404).json({ error: 'No active attempt' });
      // Ignore stale/out-of-order calls — only a call for the furthest
      // question reached so far is allowed to move the anchor forward.
      if (questionIdx >= attempt.currentQIdx) {
        attempt.currentQIdx = questionIdx;
        attempt.questionStartedAt = new Date();
        await attempt.save();
      }
      res.json({ ok: true, questionStartedAt: attempt.questionStartedAt });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Student: submit attempt ────────────────────────────────────────────────
  app.post('/api/tests/:id/submit', requireAuth, async (req, res) => {
    try {
      const test = await PlannedTest.findById(req.params.id).lean();
      if (!test || test.status !== 'active') return res.status(404).json({ error: 'Test not available' });

      let attempt = await TestAttempt.findOne({ testId: req.params.id, userId: req.user.id, completed: false });
      const existingDone = await TestAttempt.findOne({ testId: req.params.id, userId: req.user.id, completed: true, archived: { $ne: true } });
      if (existingDone) return res.status(409).json({ error: 'Already submitted' });

      const { answers } = req.body; // array of number|null, length == questions.length
      if (!Array.isArray(answers) || answers.length !== test.questions.length)
        return res.status(400).json({ error: 'Answers array length mismatch' });

      // Normally an attempt was created on /take and tracked via /progress —
      // finalize that same record so the original startedAt (and the time
      // limit anchored to it) is preserved. Only fabricate a new one as a
      // defensive fallback if somehow no attempt record exists.
      if (!attempt) {
        attempt = await TestAttempt.create({
          testId: req.params.id, userId: req.user.id, userName: req.user.name,
          answers, startedAt: new Date(), currentQIdx: test.questions.length, completed: false,
        });
      } else {
        attempt.answers = answers;
      }

      const result = await finalizeAttempt(attempt, test, { auto: false });
      res.json({ ok: true, result });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Student: request a reattempt on a completed Syllabus Test round.
  //    One request per attempt — the host actions it manually from their
  //    notification inbox, nothing here re-opens the test automatically. ─────
  app.post('/api/tests/:id/request-reattempt', requireAuth, async (req, res) => {
    try {
      const test = await PlannedTest.findById(req.params.id).select('title type').lean();
      if (!test) return res.status(404).json({ error: 'Test not found' });
      if (test.type !== 'syllabus') return res.status(400).json({ error: 'Reattempt requests are only for Syllabus Tests' });
      const attempt = await TestAttempt.findOne({ testId: req.params.id, userId: req.user.id, completed: true, archived: { $ne: true } });
      if (!attempt) return res.status(403).json({ error: 'Submit this test before requesting a reattempt' });
      if (attempt.reattemptRequested) return res.status(409).json({ error: 'Already requested' });
      attempt.reattemptRequested = true;
      attempt.reattemptRequestedAt = new Date();
      attempt.reattemptStatus = 'pending';
      await attempt.save();
      await Notification.create({
        type: 'reattempt_request',
        testId: test._id, testTitle: test.title,
        attemptId: attempt._id, studentId: req.user.id, studentName: req.user.name,
        message: `${req.user.name} asked to retake "${test.title}"`,
      });
      res.json({ ok: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  /* ════════════════════════════════════════════════════════════════════════
     NOTIFICATIONS — host inbox. Fed by finalizeAttempt() (syllabus_attempt)
     and the reattempt-request route above. Filterable by type so the two
     kinds don't just pile into one undifferentiated feed.
     ══════════════════════════════════════════════════════════════════════ */
  app.get('/api/notifications', requireHost, async (req, res) => {
    try {
      const query = {};
      if (req.query.type === 'syllabus_attempt' || req.query.type === 'reattempt_request') query.type = req.query.type;
      const notifications = await Notification.find(query).sort({ createdAt: -1 }).limit(200).lean();
      const unreadCount = await Notification.countDocuments({ read: false });
      res.json({ notifications, unreadCount });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });
  app.post('/api/notifications/:id/read', requireHost, async (req, res) => {
    try {
      await Notification.findByIdAndUpdate(req.params.id, { read: true });
      res.json({ ok: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });
  app.post('/api/notifications/read-all', requireHost, async (req, res) => {
    try {
      const query = {};
      if (req.query.type === 'syllabus_attempt' || req.query.type === 'reattempt_request') query.type = req.query.type;
      await Notification.updateMany({ ...query, read: false }, { read: true });
      res.json({ ok: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Host: accept or reject a reattempt request. ──────────────────────────
  //    Accept → the student's completed attempt is archived (kept for the
  //    host's records, hidden from the student), so the test shows up in their
  //    Available list again and /take starts a fresh attempt.
  //    Reject → the attempt stays as-is and the student sees it was declined.
  async function resolveReattempt(req, res, decision) {
    try {
      const n = await Notification.findById(req.params.id);
      if (!n || n.type !== 'reattempt_request') return res.status(404).json({ error: 'Request not found' });
      if (n.resolution && n.resolution !== 'pending') {
        return res.status(409).json({ error: `Already ${n.resolution}`, resolution: n.resolution });
      }
      const attempt = n.attemptId ? await TestAttempt.findById(n.attemptId) : null;
      if (!attempt) return res.status(404).json({ error: 'Attempt no longer exists' });
      const now = new Date();
      if (decision === 'accepted') {
        const test = await PlannedTest.findById(n.testId).select('status').lean();
        if (!test || test.status !== 'active') return res.status(409).json({ error: 'This test is no longer active' });
        attempt.archived = true;
      }
      attempt.reattemptStatus = decision;
      attempt.reattemptResolvedAt = now;
      await attempt.save();
      n.resolution = decision;
      n.resolvedAt = now;
      n.read = true;
      await n.save();
      res.json({ ok: true, resolution: decision });
    } catch (e) { res.status(500).json({ error: e.message }); }
  }
  app.post('/api/notifications/:id/accept-reattempt', requireHost, (req, res) => resolveReattempt(req, res, 'accepted'));
  app.post('/api/notifications/:id/reject-reattempt', requireHost, (req, res) => resolveReattempt(req, res, 'rejected'));

  // ── Student: my attempts (summary only — no per-question answers) ─────────
  app.get('/api/my-attempts', requireAuth, async (req, res) => {
    try {
      const attempts = await TestAttempt.find({ userId: req.user.id, completed: true, archived: { $ne: true } })
        .select('-answers').populate('testId', 'title subject questionCount type').sort({ submittedAt: -1 }).lean();
      res.json({ attempts });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Student: question-by-question review of my own submitted regular test ──
  app.get('/api/my-attempts/:id', requireAuth, async (req, res) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Result not found' });
      const attempt = await TestAttempt.findOne({ _id: req.params.id, userId: req.user.id, completed: true, archived: { $ne: true } }).lean();
      const test = attempt && await PlannedTest.findById(attempt.testId).select('title type questions').lean();
      if (!test) return res.status(404).json({ error: 'Result not found' });
      if (test.type === 'syllabus') return res.status(403).json({ error: 'Review is only available for regular tests' });
      res.json({ title: test.title, questions: test.questions, answers: attempt.answers });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // ── Student: per-test class leaderboard — DISABLED. Students no longer
  //    have access to per-test leaderboards; they see their own results only
  //    (see /api/my-attempts and the submit response). Route kept as a stub
  //    returning 403 so any stale client code fails safely instead of
  //    leaking rankings. Host-side leaderboard functionality (live quiz /
  //    final leaderboard via ws.js, and /api/leaderboard) is unaffected. ──
  app.get('/api/tests/:id/leaderboard', requireAuth, async (req, res) => {
    res.status(403).json({ error: 'Not available' });
  });

  // ── Student: submit a question report during a test ───────────────────────
  // Mirrors ws.js's 'report_question' handler for live quiz exactly: same
  // student can't double-report the same question, and a second student
  // reporting an already-reported question merges into it (count++,
  // reporterPids) instead of spawning a duplicate entry.
  app.post('/api/tests/:testId/report', requireAuth, async (req, res) => {
    try {
      const { questionIdx, reportedAnswer, note } = req.body;
      const test = await PlannedTest.findById(req.params.testId).lean();
      if (!test) return res.status(404).json({ error: 'Test not found' });
      const q = test.questions[questionIdx];
      if (!q || !q.text) return res.status(400).json({ error: 'Invalid question index' });

      const reporterId = req.user.id.toString();

      const existingRep = shared.questionReports.find(r =>
        r.question.text === q.text && r.reporterPids.includes(reporterId)
      );
      if (existingRep) return res.json({ ok: true, alreadyReported: true });

      const dupRep = shared.questionReports.find(r => r.question.text === q.text);
      if (dupRep) {
        dupRep.count += 1;
        dupRep.reporterPids.push(reporterId);
        await ReportDB.findOneAndUpdate(
          { rid: dupRep.rid },
          { $set: { count: dupRep.count, reporterPids: dupRep.reporterPids } }
        );
      } else {
        // Uses the same shared, monotonically-increasing counter as the
        // live-quiz and self-quiz report paths (seeded from the DB's max rid
        // at startup). The previous countDocuments()+1 scheme broke the
        // moment any report was ever deleted (e.g. host dismissing one via
        // the live reports panel) — count() no longer matched the true max
        // rid, so the next report's id could collide with an existing
        // document and fail the unique index, throwing a 500 that the client
        // silently swallowed as "sent".
        const newRep = {
          rid: ++shared.reportCounter,
          question: { text: q.text, options: q.options, subject: q.subject||'', chapter: q.chapter||'' },
          correct: q.correct,
          reportedAnswer: reportedAnswer ?? null,
          reporterName: req.user.name,
          reporterPids: [reporterId],
          note: note || '',
          source: 'test',
          ts: Date.now(),
          count: 1,
        };
        // Also add to the in-memory list the host's live reports panel/badge
        // actually reads from — writing to Mongo alone (as before) never
        // surfaced test reports there at all, live or on reload.
        shared.questionReports.push(newRep);
        await ReportDB.create(newRep);
      }
      txHost({ type: 'report_received', reports: shared.questionReports });
      res.json({ ok: true });
    } catch (e) {
      console.error('/api/tests/:testId/report error:', e.message);
      res.status(500).json({ error: e.message });
    }
  });
}

module.exports = { initRoutes };
