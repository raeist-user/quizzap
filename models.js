'use strict';

const mongoose = require('mongoose');

// ── USER ──────────────────────────────────────────────────────────────────────
const userSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true, maxlength: 50 },
  // email is optional for new users — sparse index ignores MISSING fields (undefined), not null
  // Do NOT set default:null here; omit the field entirely when not provided
  email:       { type: String, required: false, trim: true, lowercase: true, unique: true, sparse: true },
  username:    {
    type: String, lowercase: true, trim: true, sparse: true, unique: true,
    validate: {
      validator: v => v === null || v === undefined || /^[a-zA-Z0-9_]{3,30}$/.test(v),
      message:   'Username must be 3–30 characters: letters, numbers, underscores only',
    },
  },
  password:    { type: String, required: true },
  role:        { type: String, enum: ['student','host'], default: 'student' },
  status:      { type: String, enum: ['pending','approved'], default: 'approved' },
  // Host-assigned classification tags (currently only '10th'). Untagged
  // students are plain "student". Tagged students get priority in the host's
  // user list and only see tests that carry a matching tag.
  tags:        { type: [String], default: [] },
  createdAt:   { type: Date, default: Date.now },
});
const User = mongoose.model('User', userSchema);

// ── PENDING REGISTRATIONS ─────────────────────────────────────────────────────
const pendingRegSchema = new mongoose.Schema({
  name:      { type: String, required: true, trim: true, maxlength: 50 },
  // email omitted entirely (undefined) when not provided — sparse index won't index it
  email:     { type: String, required: false, trim: true, lowercase: true, unique: true, sparse: true },
  username:  { type: String, lowercase: true, trim: true, sparse: true, unique: true },
  password:  { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});
const PendingReg = mongoose.model('PendingReg', pendingRegSchema);

// ── UPDATE REQUESTS ───────────────────────────────────────────────────────────
const updateReqSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName:  { type: String },
  type:      { type: String, enum: ['name','username'], required: true },
  newValue:  { type: String, required: true, trim: true },
  status:    { type: String, enum: ['pending','approved','rejected'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
});
const UpdateReq = mongoose.model('UpdateReq', updateReqSchema);

// ── GLOBAL NOTICE ─────────────────────────────────────────────────────────────
const noticeSchema = new mongoose.Schema({
  text:      { type: String, default: '', maxlength: 500 },
  updatedAt: { type: Date, default: Date.now },
});
const Notice = mongoose.model('Notice', noticeSchema);

// ── SCHEDULE ──────────────────────────────────────────────────────────────────
const scheduleSchema = new mongoose.Schema({
  title:     { type: String, required: true, trim: true, maxlength: 60 },
  ts:        { type: Number, required: true },
  notes:     { type: String, trim: true, maxlength: 100, default: '' },
  createdAt: { type: Date, default: Date.now },
});
const Schedule = mongoose.model('Schedule', scheduleSchema);

// ── LEADERBOARD (all-time cumulative) ─────────────────────────────────────────
const leaderboardSchema = new mongoose.Schema({
  userId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true },
  userName:       { type: String },
  totalScore:     { type: Number, default: 0 },
  sessionsPlayed: { type: Number, default: 0 },
  updatedAt:      { type: Date, default: Date.now },
});
const LeaderboardEntry = mongoose.model('LeaderboardEntry', leaderboardSchema);

// ── SCORE LOG (one doc per user per shutdown — drives today/week leaderboard) ─
// Replaces the old TodayLBEntry + WeekLBEntry collections.
// The leaderboard API aggregates this by date range; no manual resets needed.
const scoreLogSchema = new mongoose.Schema({
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  userName: { type: String },
  score:    { type: Number, default: 0 },
  date:     { type: Date,   default: Date.now, index: true },
});
const ScoreLog = mongoose.model('ScoreLog', scoreLogSchema);

// ── ATTEMPT LOG (one doc per question answered in a test — drives leaderboard) ─
// Kept separate from TestAttempt so deleting a test doesn't erase the counts.
const attemptLogSchema = new mongoose.Schema({
  attemptId: { type: mongoose.Schema.Types.ObjectId, required: true },
  qIdx:      { type: Number, required: true },
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  userName:  { type: String },
  date:      { type: Date, default: Date.now, index: true },
});
attemptLogSchema.index({ attemptId: 1, qIdx: 1 }, { unique: true });
const AttemptLog = mongoose.model('AttemptLog', attemptLogSchema);

// ── SESSION BACKUP ────────────────────────────────────────────────────────────
const sessionBackupSchema = new mongoose.Schema({
  windowStart:  { type: Date, required: true, unique: true, index: true },
  windowEnd:    { type: Date, required: true },
  participants: [{
    userId:       { type: String, default: null },
    pid:          { type: String },
    name:         { type: String },
    currentScore: { type: Number, default: 0 },
    bankedScore:  { type: Number, default: 0 },
    totalScore:   { type: Number, default: 0 },
    updatedAt:    { type: Date,   default: Date.now },
  }],
  updatedAt: { type: Date, default: Date.now },
});
const SessionBackup = mongoose.model('SessionBackup', sessionBackupSchema);

// ── SESSION HISTORY ───────────────────────────────────────────────────────────
const sessionSchema = new mongoose.Schema({
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  date:         { type: Date, default: Date.now },
  score:        { type: Number, default: 0 },
  total:        { type: Number, default: 0 },
  correct:      { type: Number, default: 0 },
  rank:         { type: Number, default: 0 },
  participants: { type: Number, default: 0 },
  fastestMs:    { type: Number, default: null },
});
const SessionEntry = mongoose.model('SessionEntry', sessionSchema);

// ── PLANNED TEST ──────────────────────────────────────────────────────────────
const plannedTestSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true, maxlength: 100 },
  subject:     { type: String, trim: true, maxlength: 80, default: '' },
  timerType:   { type: String, enum: ['total','perQuestion','none'], default: 'none' },
  timerValue:  { type: Number, default: 0 },          // seconds (total) or seconds per Q
  // 'regular' = the existing host-published, date-scheduled test flow.
  // 'syllabus' = spun up from a TestPreset via Publish, gated by the single
  // daily SyllabusWindow instead of per-test availFrom/availTo.
  type:        { type: String, enum: ['regular','syllabus'], default: 'regular', index: true },
  presetId:    { type: mongoose.Schema.Types.ObjectId, ref: 'TestPreset', default: null },
  questions:   [{                                       // baked-in at creation time
    text:    { type: String },
    options: [{ type: String }],
    correct: { type: Number },
    // Source folder name (e.g. "10th Urdu") — same tag live quiz attaches to
    // each question when loaded from GitHub. Lets the test-taking view pick
    // the right font per question, exactly like the live quiz does, instead
    // of guessing off the whole test's free-typed title/subject.
    subject: { type: String, default: '' },
    // Source filename (without .txt) — together with subject this is what
    // the host's "Save & Fix" / delete-from-GitHub tools need to locate the
    // original question in its source file.
    chapter: { type: String, default: '' },
  }],
  // Source metadata (for display / audit)
  sourceRepo:   { type: String, default: '' },
  sourceFiles:  [{ type: String }],
  sourceStart:  { type: Number, default: 0 },         // nth question start index
  sourceCount:  { type: Number, default: 0 },
  // Visibility tags — a test is only shown to students who hold at least one
  // of these tags. Defaults to ['10th']. An EMPTY list means "everyone".
  // (Tests created before tags existed have no field at all → also everyone.)
  tags:        { type: [String], default: ['10th'] },
  status:       { type: String, enum: ['active','closed'], default: 'active' },
  // Scheduling window — test is only startable once availFrom has passed
  // (if set) and before availTo (if set). Null means no restriction on that
  // side. The student-facing list shows a live countdown until availFrom.
  availFrom:    { type: Date, default: null },
  availTo:      { type: Date, default: null },
  createdBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt:    { type: Date, default: Date.now },
});
const PlannedTest = mongoose.model('PlannedTest', plannedTestSchema);

// ── TEST PRESET (Syllabus Test) ────────────────────────────────────────────────
// A reusable template a host builds once and can Publish repeatedly. Each
// Publish spins up a brand-new PlannedTest (type:'syllabus') from the baked-in
// questions here; the preset itself is never consumed and stays in the list
// so it can be published again for a fresh round later.
const testPresetSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true, maxlength: 100 },
  subject:     { type: String, trim: true, maxlength: 80, default: '' },
  timerType:   { type: String, enum: ['total','perQuestion','none'], default: 'none' },
  timerValue:  { type: Number, default: 0 },
  questions:   [{
    text:    { type: String },
    options: [{ type: String }],
    correct: { type: Number },
    subject: { type: String, default: '' },
    chapter: { type: String, default: '' },
  }],
  randomize:   { type: Boolean, default: false }, // re-shuffled fresh on every Publish
  // Visibility tags — a test is only shown to students who hold at least one
  // of these tags. Defaults to ['10th']. An EMPTY list means "everyone".
  // (Tests created before tags existed have no field at all → also everyone.)
  tags:        { type: [String], default: ['10th'] },
  // Which SyllabusFolder this preset is filed in (null = top level / unfiled).
  // Tests published from the preset inherit its folder LIVE (looked up via
  // presetId at read time), so moving a preset also moves its live tests.
  folderId:    { type: mongoose.Schema.Types.ObjectId, ref: 'SyllabusFolder', default: null, index: true },
  sourceRepo:  { type: String, default: '' },
  sourceFiles: [{ type: String }],
  sourceStart: { type: Number, default: 0 },
  sourceCount: { type: Number, default: 0 },
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt:   { type: Date, default: Date.now },
});
const TestPreset = mongoose.model('TestPreset', testPresetSchema);

// ── SYLLABUS FOLDER ───────────────────────────────────────────────────────────
// Host-made folder for sorting presets (and therefore their published tests).
// Students see a folder only while it holds at least one test they can still
// take. When `locked` is true the folder stays visible to students but greyed
// out — its contents are withheld and starting a test inside it is refused
// server-side — until the host unlocks it again.
const syllabusFolderSchema = new mongoose.Schema({
  name:      { type: String, required: true, trim: true, maxlength: 60 },
  locked:    { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
});
const SyllabusFolder = mongoose.model('SyllabusFolder', syllabusFolderSchema);

// ── SYLLABUS WINDOW ───────────────────────────────────────────────────────────
// Single global daily time-of-day gate for the whole Syllabus Test section
// (not per-test, not per-date — just "HH:MM"–"HH:MM", every day). A single
// singleton document; upserted in place whenever the host edits it. Wraps
// past midnight when toTime <= fromTime (e.g. "19:00"–"00:00").
const syllabusWindowSchema = new mongoose.Schema({
  fromTime:  { type: String, default: null }, // "HH:MM" 24h, null = never set
  toTime:    { type: String, default: null },
  updatedAt: { type: Date, default: Date.now },
});
const SyllabusWindow = mongoose.model('SyllabusWindow', syllabusWindowSchema);

// ── TEST TIMING (host "Customize panel") ──────────────────────────────────────
// Single singleton document: how many seconds the answer reveal stays on screen
// before a test moves to the next question.
const testTimingSchema = new mongoose.Schema({
  regularCorrect:  { type: Number, default: 3, min: 0, max: 60 },
  regularWrong:    { type: Number, default: 5, min: 0, max: 60 },
  syllabusCorrect: { type: Number, default: 3, min: 0, max: 60 },
  syllabusWrong:   { type: Number, default: 5, min: 0, max: 60 },
  updatedAt:       { type: Date, default: Date.now },
});
const TestTiming = mongoose.model('TestTiming', testTimingSchema);

// ── NOTIFICATIONS (host-facing) ─────────────────────────────────────────────
// Two kinds today: a student completing a syllabus round ('syllabus_attempt'),
// and a student asking to retake one ('reattempt_request'). Kept as one
// collection with a `type` so the host inbox can filter instead of mixing
// everything into one undifferentiated feed.
const notificationSchema = new mongoose.Schema({
  type:        { type: String, enum: ['syllabus_attempt','reattempt_request'], required: true, index: true },
  testId:      { type: mongoose.Schema.Types.ObjectId, ref: 'PlannedTest', default: null },
  testTitle:   { type: String, default: '' },
  attemptId:   { type: mongoose.Schema.Types.ObjectId, ref: 'TestAttempt', default: null },
  studentId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  studentName: { type: String, default: '' },
  message:     { type: String, default: '' },
  read:        { type: Boolean, default: false, index: true },
  createdAt:   { type: Date, default: Date.now, index: true },
  // reattempt_request only — the host's decision. Older notifications created
  // before this field existed have no value and are treated as 'pending'.
  resolution:  { type: String, enum: ['pending','accepted','rejected'], default: 'pending' },
  resolvedAt:  { type: Date, default: null },
});
const Notification = mongoose.model('Notification', notificationSchema);

// ── TEST ATTEMPT ──────────────────────────────────────────────────────────────
const testAttemptSchema = new mongoose.Schema({
  testId:     { type: mongoose.Schema.Types.ObjectId, ref: 'PlannedTest', required: true, index: true },
  userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName:   { type: String },
  // answers[i] = chosen option index (0-3), or null = skipped
  answers:    [{ type: Number, default: null }],
  correct:    { type: Number, default: 0 },
  incorrect:  { type: Number, default: 0 },
  skipped:    { type: Number, default: 0 },
  score:      { type: Number, default: 0 },
  startedAt:  { type: Date, default: Date.now },
  submittedAt:{ type: Date, default: null },
  completed:  { type: Boolean, default: false },
  // Tracks furthest question reached — lets a rejoining student resume exactly
  // where they left off, and lets the server know how far the clock has run.
  currentQIdx:{ type: Number, default: 0 },
  // Real-world anchor for the CURRENT question's own timer (perQuestion mode).
  // Updated only at the moment a question actually becomes visible to the
  // student, so unused time on a question never bleeds into the next one —
  // every question gets exactly timerValue seconds, no more, no less.
  questionStartedAt: { type: Date, default: Date.now },
  // True once an attempt was closed out automatically by the server because
  // its time budget ran out while the student was away (no exit loophole).
  autoSubmitted: { type: Boolean, default: false },
  // Question-level reports submitted during this attempt
  reports:    [{
    questionIdx: Number,
    reportedAnswer: Number,
    note: String,
    ts: { type: Date, default: Date.now },
  }],
  // Syllabus tests only — a student can ask the host to let them retake a
  // specific completed round. One request per attempt (button disables/shows
  // "Requested" once set); the host actions it manually, nothing automated.
  reattemptRequested:   { type: Boolean, default: false },
  reattemptRequestedAt: { type: Date, default: null },
  // Host's decision on the request: 'pending' | 'accepted' | 'rejected'.
  // (Legacy attempts with reattemptRequested=true and no status = pending.)
  reattemptStatus:      { type: String, enum: ['none','pending','accepted','rejected'], default: 'none' },
  reattemptResolvedAt:  { type: Date, default: null },
  // Set once this attempt's answers are copied into AttemptLog (backfill).
  attemptsLogged:       { type: Boolean, default: false },
  // Set when the host accepts a reattempt: the old result is kept for the
  // host's records but no longer counts as "the" attempt, so the student can
  // take the test again from scratch.
  archived:             { type: Boolean, default: false },
});
// One in-progress (or completed) attempt per student per test — fast lookup
// for resume/rejoin checks on the available-tests list and on /take.
testAttemptSchema.index({ testId: 1, userId: 1 });
testAttemptSchema.index({ userId: 1, completed: 1 });
const TestAttempt = mongoose.model('TestAttempt', testAttemptSchema);

// ── QUESTION REPORTS ──────────────────────────────────────────────────────────
const reportDBSchema = new mongoose.Schema({
  rid:            { type: Number, required: true, unique: true },
  question:       { type: Object },
  correct:        { type: Number, default: null },
  reportedAnswer: { type: Number, default: null },
  reporterName:   { type: String },
  reporterPids:   [{ type: String }],
  ts:             { type: Number, default: Date.now },
  count:          { type: Number, default: 1 },
  source:         { type: String, default: 'student' },
  note:           { type: String, default: '' },
});
const ReportDB = mongoose.model('ReportDB', reportDBSchema);

// ── CHATBOX (home-screen group chat) ──────────────────────────────────────────
const chatMessageSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  userName:  { type: String, required: true },
  role:      { type: String, enum: ['student','host'], default: 'student' },
  text:      { type: String, required: true, maxlength: 1000 },
  createdAt: { type: Date, default: Date.now, index: true },
  editedAt:  { type: Date, default: null },
  pinned:    { type: Boolean, default: false, index: true },
  pinnedBy:  { type: String, default: '' },
  reactions: [{ _id: false, emoji: String, users: [String] }],
});
const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);

// ── APP USAGE (foreground time per user per IST day) ───────────────────────────
const appUsageSchema = new mongoose.Schema({
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  day:      { type: String, required: true },          // "YYYY-MM-DD" (IST)
  seconds:  { type: Number, default: 0 },
  lastPing: { type: Date, default: null },
  expiresAt:{ type: Date },                            // MongoDB deletes the row after this
});
appUsageSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
appUsageSchema.index({ userId: 1, day: 1 }, { unique: true });
appUsageSchema.index({ day: 1, seconds: -1 });
const AppUsage = mongoose.model('AppUsage', appUsageSchema);

module.exports = {
  AppUsage,
  ChatMessage,
  User, PendingReg, UpdateReq, Notice, Schedule,
  LeaderboardEntry, ScoreLog, AttemptLog,
  SessionBackup, SessionEntry, ReportDB,
  PlannedTest, TestAttempt, TestPreset, SyllabusFolder, SyllabusWindow, Notification,
  TestTiming,
};
