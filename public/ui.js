/* ══════════════════════════════════════
   AUTH SCREENS
══════════════════════════════════════ */
let authTab='login';
function authHTML(){
  return `<div class="auth-page">
    <div class="auth-box">
      <div class="auth-logo">📚 Shadab Coaching Centre</div>
      <div class="auth-sub">Sign in to join or host live quizzes</div>
      <div class="auth-tabs">
        <button class="auth-tab${authTab==='login'?' active':''}" id="tab-login">Sign in</button>
        <button class="auth-tab${authTab==='register'?' active':''}" id="tab-register">Register</button>
      </div>
      ${authTab==='login'?loginFormHTML():registerFormHTML()}
    </div>
  </div>`;
}
function loginFormHTML(){
  return `<div>
    <div class="form-group"><label class="form-label">Email or username</label><input class="form-input" type="text" id="auth-identifier" placeholder="you@gmail.com or your_username" autocomplete="username" autocapitalize="none" spellcheck="false"/></div>
    <div class="form-group"><label class="form-label">Password</label><input class="form-input" type="password" id="auth-pw" placeholder="••••••••" autocomplete="current-password"/></div>
    <div id="auth-err" class="form-error"></div>
    <button class="btn btn-dark btn-full mt2" id="btn-login">Sign in →</button>
  </div>`;
}
function registerFormHTML(){
  return `<div>
    <div class="form-group"><label class="form-label">Full name</label><input class="form-input" type="text" id="auth-name" placeholder="Your name" autocomplete="name"/></div>
    <div class="form-group"><label class="form-label">Username</label><div style="position:relative"><input class="form-input" type="text" id="auth-username" placeholder="your_username" autocomplete="off" autocapitalize="none" spellcheck="false" style="padding-right:36px"/><span id="un-status" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);font-size:.85rem;line-height:1;pointer-events:none"></span></div><small id="un-hint" style="font-size:.72rem;margin-top:3px;display:block;color:var(--mid)">Letters, numbers, underscores only · 3–30 characters · used to sign in</small></div>
    <div class="form-group"><label class="form-label">Password <span style="font-weight:400;text-transform:none;letter-spacing:0">(min 6 chars)</span></label><input class="form-input" type="password" id="auth-pw" placeholder="••••••••" autocomplete="new-password"/></div>
    <div id="auth-err" class="form-error"></div>
    <button class="btn btn-dark btn-full mt2" id="btn-register">Create account →</button>
  </div>`;
}
/* ══════════════════════════════════════
   LANDING (HOME)
══════════════════════════════════════ */
function landingHTML(){
  const isHost = currentUser?.role === 'host';

  const tabs=`<div class="home-tabs mb3">
    <button class="home-tab${homeSection==='home'?' active':''}" id="ht-home">🏠 Home</button>
    <button class="home-tab${homeSection==='leaderboard'?' active':''}" id="ht-lb">🏆 Leaderboard</button>
  </div>`;

  if(homeSection==='leaderboard'){
    const lbData = homeLbTab==='today' ? todayLB : homeLbTab==='week' ? weekLB : allTimeLB;
    const isLoading = lbData === null;
    const hasError  = lbErrors[homeLbTab];

    function buildRows(){
      if(isLoading){
        return `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:48px 20px;gap:12px;color:var(--mid)">
          <div class="spinner"></div><span style="font-size:.84rem">Loading…</span></div>`;
      }
      if(hasError){
        return `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px 20px;gap:10px;color:var(--mid);text-align:center">
          <div style="font-size:1.8rem">⚠️</div>
          <span style="font-size:.84rem">${esc(hasError)}</span>
          <button class="btn btn-ghost btn-sm" id="btn-lb-refresh" style="margin-top:4px">Try again</button></div>`;
      }
      if(!lbData.length){
        return `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:48px 20px;gap:10px;color:var(--mid)">
          <div style="font-size:2.4rem">🏆</div>
          <span style="font-size:.84rem">No questions attempted in this period</span></div>`;
      }
      const medals=['🥇','🥈','🥉'];
      const myId=String(currentUser?.id||'');
      const myIdx=lbData.findIndex(e=>String(e.userId)===myId);
      const rows=lbData.map((e,i)=>{
        const isMe=String(e.userId)===myId;
        const medal=medals[i]||('<span style="font-size:.75rem;color:var(--mid)">#'+(i+1)+'</span>');
        const nameWt=isMe?'700':(i<3?'600':'400');
        const youTag=isMe?' <span style="font-size:.68rem;font-weight:400;color:var(--mid)">← you</span>':'';
        return `<div class="lb-row${isMe?' me':''}">
          <div class="score-rank" style="min-width:28px;text-align:center">${medal}</div>
          <div style="flex:1;font-weight:${nameWt};min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(e.userName||'—')}${youTag}</div>
          <div style="display:flex;align-items:center;gap:4px;flex-shrink:0"><span class="score-pts">${e.totalScore||0}<span style="font-size:.7rem;font-weight:400;color:var(--mid)"> Qs</span></span></div>
        </div>`;
      }).join('');
      if(myIdx===-1&&myId){
        return rows+`<div style="border-top:2px dashed var(--line)">
          <div class="lb-row me" style="opacity:.7">
            <div class="score-rank" style="min-width:28px;text-align:center"><span style="font-size:.75rem;color:var(--mid)">—</span></div>
            <div style="flex:1;font-weight:700;min-width:0">${esc(currentUser.name||'—')} <span style="font-size:.68rem;font-weight:400;color:var(--mid)">← you · not ranked yet</span></div>
            <div class="score-pts">0<span style="font-size:.7rem;font-weight:400;color:var(--mid)"> Qs</span></div>
          </div></div>`;
      }
      return rows;
    }

    const tabDefs=[
      {id:'today',label:'📅 Today',sub:'Questions attempted today'},
      {id:'week', label:'📆 Week', sub:'Questions attempted in the last 7 days'},
      {id:'all',  label:'🏆 All-time',sub:'All questions attempted in tests and live quizzes'},
    ];
    const activeDef=tabDefs.find(t=>t.id===homeLbTab);
    const tabBar=`<div style="display:flex;border:1px solid var(--line);border-radius:var(--r);overflow:hidden;margin-bottom:14px">
      ${tabDefs.map(t=>`<button data-hlb="${t.id}"
          style="flex:1;padding:8px 4px;font-size:.8rem;font-weight:500;border:none;cursor:pointer;
                 background:${homeLbTab===t.id?'var(--ink)':'var(--faint)'};
                 color:${homeLbTab===t.id?'#fff':'var(--mid)'};
                 transition:background .15s;border-right:1px solid var(--line)"
        >${t.label}</button>`).join('')}
    </div>`;
    const count=(!isLoading&&!hasError&&lbData?.length)?lbData.length:null;
    const countTag=count!==null?`<span style="font-size:.74rem;color:var(--mid)">${count} player${count!==1?'s':''}</span>`:'';

    return `<div class="lb-full-screen">
      <div class="lb-full-inner">
        ${isHost ? controlPanelHTML() : ''}
        ${tabs}
        ${tabBar}
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;gap:6px">
          <span style="font-size:.8rem;color:var(--mid)">${esc(activeDef?.sub||'')}</span>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
            ${countTag}
            <button class="btn btn-ghost btn-sm" id="btn-lb-refresh" title="Refresh">↻</button>
          </div>
        </div>
        <div class="score-list" style="overflow-y:auto;flex:1;border-radius:var(--r)">${buildRows()}</div>
      </div>
    </div>`;
  }

  // ── HOME section ──────────────────────────────────────────────────────────
  const n=(S.participants||[]).length;
  const nextS=serverSchedules&&serverSchedules.length?serverSchedules[0]:null;
  const schedHint=nextS
    ?`<div class="notice n-accent mt3" style="text-align:left;font-size:.8rem">
        📅 Next: <strong>${esc(nextS.title)}</strong> · ${new Date(nextS.ts).toLocaleDateString('en-GB',{day:'numeric',month:'short'})} at ${new Date(nextS.ts).toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'})} (${cdStr(nextS.ts)})
      </div>`
    :'';

  // Notice display for students
  const noticeDisplay=(!isHost&&hostNotice)
    ?`<div class="student-notice">
        <div class="student-notice-label">📢 Notice from Host</div>
        ${esc(hostNotice)}
      </div>`
    :'';

  // Join Session stays plain (ghost) until the host actually opens a session, then it lights up
  const joinCls = S.sessionOpen ? 'btn-dark' : 'btn-ghost';

  // Live "time on the app today" counter (filled by usage.js)
  const usageLive=`<button type="button" class="usage-live" id="btn-usage-live">
      <span class="usage-ring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="track" cx="22" cy="22" r="19"/><circle class="run" id="usage-live-ring" cx="22" cy="22" r="19" style="stroke-dashoffset:${window.usageRingOffset?window.usageRingOffset():119.4}"/></svg><i>${_pico('clock',20)}</i></span>
      <span class="usage-label">Used today</span>
      <span class="usage-time" id="usage-live-time">${window.usageLiveText?window.usageLiveText():'-- hrs -- min'}</span>
    </button>`;

  // Buttons differ by role
  const actionButtons = isHost
    ? `<button class="btn btn-dark btn-lg" id="go-host">🖥 Host Interface</button>
       <button class="btn btn-ghost btn-lg" id="btn-tb-home-regular" style="margin-top:2px">📋 Regular Test</button>
       <button class="btn btn-ghost btn-lg" id="btn-tb-home-syllabus" style="margin-top:2px">🗂️ Syllabus Test</button>
       <button class="btn btn-ghost btn-lg" id="go-selfquiz" style="margin-top:2px">📝 Self Quiz</button>
       ${chatEntryBtn()}`
    : `<button class="btn ${joinCls} btn-lg" id="go-join">🎓 Join Session</button>
       <button class="btn btn-ghost btn-lg" id="btn-at-home-regular" style="margin-top:2px">📋 Regular Test</button>
       <button class="btn btn-ghost btn-lg" id="btn-at-home-syllabus" style="margin-top:2px">🗂️ Syllabus Test</button>
       ${chatEntryBtn()}`;

  // ── NEW LAYOUT home: hero card + 2×1 tiles (chat lives in the bottom bar) ──
  if(document.documentElement.classList.contains('bottom-layout')){
    let nextLine='Tap below when your host opens a session';
    const liveNow=!!S.sessionOpen;
    if(nextS){
      const d=new Date(nextS.ts);
      const t=d.toLocaleTimeString('en',{hour:'numeric',minute:'2-digit'});
      const when=(d.toDateString()===new Date().toDateString())?('Today '+t):(d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+' '+t);
      nextLine='Next live quiz: '+esc(nextS.title)+' · '+when;
    }
    let regBadge=0;
    if(!isHost){
      const attemptedIds=new Set((typeof myAttempts!=='undefined'&&myAttempts||[]).map(a=>(a.testId?._id||a.testId||'').toString()));
      regBadge=((typeof availTests!=='undefined'&&availTests)||[]).filter(t=>{
        if(attemptedIds.has(String(t._id))) return false;
        const notYetOpen=t.availFrom&&new Date(t.availFrom).getTime()>Date.now();
        return !notYetOpen;
      }).length;
    }
    if(liveNow) nextLine='A session is live \u2014 tap to join';
    const hero=isHost
      ?`<div class="bl-card bl-hero">
          <div class="bl-hero-ico">🎓</div>
          <h2>Start a live session</h2>
          <p class="bl-sub">Pick questions, open the room and let students join.</p>
          <button class="btn btn-dark bl-hero-btn" id="go-host">🖥 Host Interface</button>
        </div>`
      :`<div class="bl-card bl-hero">
          <div class="bl-hero-ico">📚</div>
          <h2>Join a session</h2>
          <p class="bl-sub">${nextLine}</p>
          <button class="btn ${joinCls} bl-hero-btn" id="go-join">🎓 Join Session</button>
        </div>`;
    const regId=isHost?'btn-tb-home-regular':'btn-at-home-regular';
    const sylId=isHost?'btn-tb-home-syllabus':'btn-at-home-syllabus';
    return `<div class="lb-full-screen home-scroll">
      <div class="lb-full-inner">
        ${isHost ? controlPanelHTML() : ''}
        <div class="bl-col">
          ${hero}
          <div class="bl-tiles">
            <button class="btn btn-ghost bl-tile" id="${regId}"><span class="bl-tile-ico">📋</span>Regular Test${regBadge?`<span class="bl-badge">${regBadge}</span>`:''}</button>
            <button class="btn btn-ghost bl-tile" id="${sylId}"><span class="bl-tile-ico">🗂️</span>Syllabus Test</button>
          </div>
          ${isHost?`<button class="btn btn-ghost bl-selfquiz" id="go-selfquiz">📝 Self Quiz</button>`:''}
          ${noticeDisplay}
          ${isHost&&n?`<p class="muted small" style="text-align:center">${n} student${n!==1?'s':''} in session</p>`:''}
          ${schedHint.replace('notice n-accent mt3','notice n-accent')}
          ${usageLive}
        </div>
      </div>
    </div>`;
  }

  return `<div class="lb-full-screen home-scroll">
    <div class="lb-full-inner">
      ${isHost ? controlPanelHTML() : ''}
      ${tabs}
      <div class="col gap3">
        ${actionButtons}
      </div>
      ${noticeDisplay}
      ${n?`<p class="muted small mt3" style="text-align:center">${n} student${n!==1?'s':''} in session</p>`:''}
      ${schedHint}
      ${usageLive}
    </div>
  </div>`;
}

/* ══════════════════════════════════════
   #Chatbox — its own window
══════════════════════════════════════ */
function chatEntryBtn(){
  const label=(typeof window.chatUnreadLabel==='function')?window.chatUnreadLabel():'';
  return `<div class="chat-entry-row">
    <button class="btn btn-ghost btn-lg chat-entry" id="go-chat">💬 #Chatbox<span class="chat-unread"${label?'':' style="display:none"'}>${label}</span></button>
  </div>`;
}
function chatPageHTML(){
  return `<div class="chat-page" id="chat-page"><div id="chatbox-slot" class="cb-slot-full"></div></div>`;
}
function openChat(){
  if(showingChat) return;
  showingChat=true;
  navPush(); render();
}

/* ══════════════════════════════════════
   PLANNED TEST — STUDENT UI
══════════════════════════════════════ */

function availTestsHTML(){
  if(!availTestsOpen) return '';
  const tab = availTestsTab;

  // ── Chooser screen: Regular Test / Syllabus Test ──────────────────────────
  function chooserBody(){
    const attemptedIds = new Set((myAttempts||[]).map(a=>(a.testId?._id||a.testId||'').toString()));
    const regularBadge = (availTests||[]).filter(t=>{
      if(attemptedIds.has(t._id.toString())) return false;
      const notYetOpen = t.availFrom && new Date(t.availFrom).getTime() > Date.now();
      return !notYetOpen;
    }).length;
    const winOpen = !!sylWindow?.isOpen;
    return `<div style="padding:20px 16px;display:flex;gap:14px">
      <button class="btn syl-chooser-btn" id="btn-at-open-regular" style="flex:1;aspect-ratio:1;position:relative;flex-direction:column;justify-content:center;align-items:center;gap:6px;background:#9ca3af;color:#fff;border:none;border-radius:14px;font-size:1.05rem;font-weight:700">
        ${regularBadge?`<span style="position:absolute;top:-8px;right:-8px;background:#dc2626;color:#fff;min-width:26px;height:26px;border-radius:13px;display:flex;align-items:center;justify-content:center;font-size:.8rem;font-weight:800;padding:0 6px;box-shadow:0 1px 3px rgba(0,0,0,.3)">${regularBadge}</span>`:''}
        Regular<br/>Test
      </button>
      <button class="btn syl-chooser-btn" id="btn-at-open-syllabus" style="flex:1;aspect-ratio:1;flex-direction:column;justify-content:center;align-items:center;gap:6px;background:${winOpen?'#4338ca':'#cbd5e1'};color:#fff;border:none;border-radius:14px;font-size:1.05rem;font-weight:700;cursor:pointer">
        Syllabus<br/>Test
        ${!winOpen?`<span style="font-size:.65rem;font-weight:600;opacity:.9">${sylWindow&&sylWindow.fromTime?`Opens ${fmtTime12(sylWindow.fromTime)}`:'Not scheduled yet'}</span>`:''}
      </button>
    </div>`;
  }

  // ── Syllabus Test (student) ────────────────────────────────────────────────
  function sylTestCard(t){
    const isRejoin = t.inProgress;
    const timerLabel = t.timerType==='total'?`⏱ ${Math.round(t.timerValue/60)} min total`
      :t.timerType==='perQuestion'?`⏱ ${t.timerValue}s / question`:'No timer';
    return `<div class="at-card" data-test-id="${t._id}" style="${isRejoin?'border-color:#f59e0b;':''}margin-bottom:8px">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:8px">
        <div style="flex:1;min-width:0">
          <div style="font-weight:700;font-size:.9rem">${esc(t.title)}</div>
          ${t.subject?`<div style="font-size:.75rem;color:var(--mid);margin-top:1px">📚 ${esc(t.subject)}</div>`:''}
        </div>
        <button class="btn btn-sm at-start-btn" data-test-id="${t._id}" style="flex-shrink:0;padding:5px 14px;font-size:.78rem;${isRejoin?'background:#f59e0b;border-color:#f59e0b;color:#fff;':'background:#4338ca;border-color:#4338ca;color:#fff;'}">
          ${isRejoin?'↻ Rejoin':'Start →'}
        </button>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <span style="font-size:.72rem;background:var(--faint);padding:2px 8px;border-radius:20px;color:var(--mid)">${timerLabel}</span>
        <span style="font-size:.72rem;background:var(--faint);padding:2px 8px;border-radius:20px;color:var(--mid)">📝 ${t.questionCount||0} questions</span>
        ${isRejoin?`<span style="font-size:.72rem;background:#fef3c7;padding:2px 8px;border-radius:20px;color:#92400e;font-weight:600">⏳ In progress — clock is still running</span>`:''}
      </div>
    </div>`;
  }

  // One folder row. Unlocked → tappable, opens the folder. Locked → greyed out,
  // not tappable (the server also refuses to start anything inside it).
  function sylFolderCard(f){
    if(f.locked){
      return `<div class="syl-folder-locked" aria-disabled="true" style="display:flex;align-items:center;gap:12px;border:1.5px solid #d1d5db;border-radius:12px;padding:14px;margin-bottom:8px;background:#f3f4f6;filter:grayscale(1);opacity:.75;cursor:not-allowed;user-select:none">
        <div style="font-size:1.6rem;line-height:1">📁</div>
        <div style="flex:1;min-width:0">
          <div style="font-weight:700;font-size:.9rem;color:#6b7280;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(f.name)}</div>
          <div style="font-size:.72rem;color:#9ca3af;margin-top:1px">Locked by host</div>
        </div>
        <div style="font-size:1.2rem;line-height:1">🔒</div>
      </div>`;
    }
    const n = f.testCount||0;
    return `<div class="at-card syl-folder-open" data-folder-id="${f._id}" role="button" tabindex="0" style="display:flex;align-items:center;gap:12px;cursor:pointer;padding:14px;margin-bottom:8px;border-color:#a5b4fc;background:#eef2ff">
      <div style="font-size:1.6rem;line-height:1">📁</div>
      <div style="flex:1;min-width:0">
        <div style="font-weight:700;font-size:.9rem;color:#3730a3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(f.name)}</div>
        <div style="font-size:.72rem;color:var(--mid);margin-top:1px">${n} test${n!==1?'s':''}</div>
      </div>
      <div style="font-size:1.3rem;color:#6366f1;line-height:1">›</div>
    </div>`;
  }

  function syllabusAvailableBody(){
    const winOpen = !!sylWindow?.isOpen;
    if(sylLoadError && (!sylWindow || (winOpen && !sylTests))){
      return `<div style="padding:40px 24px;text-align:center;color:var(--mid);font-size:.85rem">
        Couldn't load. Check your internet and try again.<br>
        <button class="btn btn-dark btn-sm" id="btn-syl-retry" style="margin-top:12px">Retry</button></div>`;
    }
    if(!sylWindow) return '<div style="padding:40px;text-align:center"><div class="spinner"></div></div>';
    if(!winOpen){
      return `<div style="padding:50px 24px;text-align:center;color:var(--mid)">
        <div style="font-size:2.2rem;margin-bottom:10px">🔒</div>
        <div style="font-size:.9rem;font-weight:700;color:var(--ink);margin-bottom:4px">Syllabus Test is closed right now</div>
        <div style="font-size:.8rem">${sylWindow&&sylWindow.fromTime&&sylWindow.toTime
          ?`Opens daily ${fmtTime12(sylWindow.fromTime)} – ${fmtTime12(sylWindow.toTime)}`
          :'The host hasn\'t scheduled a window yet.'}</div>
      </div>`;
    }
    if(!sylTests) return '<div style="padding:40px;text-align:center"><div class="spinner"></div></div>';

    const folders = sylFolders||[];
    const openFolder = sylOpenFolderId ? folders.find(f=>f._id===sylOpenFolderId && !f.locked) : null;
    const windowNotice = `<div class="notice n-accent" style="font-size:.76rem;margin-bottom:10px">🕒 Open now — ${fmtTime12(sylWindow.fromTime)} to ${fmtTime12(sylWindow.toTime)} daily</div>`;

    // ── Inside a folder ────────────────────────────────────────────────────
    if(openFolder){
      const inside = sylTests.filter(t=>t.folderId===openFolder._id);
      return `<div style="padding:12px">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
          <button class="btn btn-ghost btn-sm" id="btn-syl-folder-back" style="padding:4px 8px;flex-shrink:0">← Back</button>
          <div style="font-weight:700;font-size:.9rem;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">📁 ${esc(openFolder.name)}</div>
        </div>
        ${windowNotice}
        ${inside.length?inside.map(sylTestCard).join('')
          :`<div style="padding:30px;text-align:center;color:var(--mid);font-size:.85rem">Nothing left to take in this folder.</div>`}
      </div>`;
    }

    // ── Top level: folders first, then any unfiled tests ───────────────────
    const unfiled = sylTests.filter(t=>!t.folderId);
    if(!folders.length && !unfiled.length) return `<div style="padding:40px;text-align:center;color:var(--mid)"><div style="font-size:2rem;margin-bottom:8px">📋</div><div style="font-size:.85rem">No syllabus tests published right now.</div></div>`;
    return `<div style="padding:12px">
      ${windowNotice}
      ${folders.map(sylFolderCard).join('')}
      ${unfiled.map(sylTestCard).join('')}
    </div>`;
  }

  // Renders one "Attempted" card. Regular tests get the disabled/grey
  // leaderboard button (existing behavior); Syllabus tests instead get a
  // Request Reattempt action, since they have no leaderboard concept at all
  // and live in their own separate Attempted tab.
  function renderAttemptCard(a){
    const t=a.testId||{};
    const total=(a.correct||0)+(a.incorrect||0)+(a.skipped||0);
    const pct=total?Math.round((a.correct||0)/total*100):0;
    const d=a.submittedAt?new Date(a.submittedAt).toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'}):'';
    const isSyl = t.type==='syllabus';
    const reMsg = sylReattemptMsg[t._id];
    let trailing;
    if(isSyl){
      trailing = a.reattemptStatus==='rejected'
        ? `<button class="btn btn-sm" disabled style="width:100%;justify-content:center;margin-top:8px;font-size:.75rem;background:#fee2e2;color:#b91c1c;border-color:#fecaca;cursor:default">✗ Reattempt Declined by Host</button>`
        : a.reattemptRequested
        ? `<button class="btn btn-sm" disabled style="width:100%;justify-content:center;margin-top:8px;font-size:.75rem;background:#fef3c7;color:#92400e;border-color:#fde68a;cursor:default">✓ Reattempt Requested</button>`
        : `<button class="btn btn-sm reattempt-btn" data-test-id="${t._id}" style="width:100%;justify-content:center;margin-top:8px;font-size:.75rem;background:#4338ca;border-color:#4338ca;color:#fff">🔄 Request Reattempt</button>`;
    } else {
      trailing = `<button class="btn btn-sm" disabled style="width:100%;justify-content:center;margin-top:8px;font-size:.75rem;background:#e5e7eb;color:#9ca3af;border-color:#e5e7eb;cursor:not-allowed;pointer-events:none">🏆 View Leaderboard</button>`;
    }
    return `<div style="border:1.5px solid var(--line);border-radius:10px;padding:12px;margin-bottom:8px;background:var(--white)">
      <div style="font-weight:700;font-size:.88rem;margin-bottom:4px">${esc(t.title||'Test')}</div>
      ${t.subject?`<div style="font-size:.72rem;color:var(--mid);margin-bottom:8px">📚 ${esc(t.subject)}</div>`:''}
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px">
        <div style="background:#dcfce7;border-radius:8px;padding:8px;text-align:center">
          <div style="font-size:1.2rem;font-weight:700;color:#16a34a">${a.correct||0}</div>
          <div style="font-size:.65rem;color:#15803d;font-weight:600">CORRECT</div>
        </div>
        <div style="background:#fee2e2;border-radius:8px;padding:8px;text-align:center">
          <div style="font-size:1.2rem;font-weight:700;color:#dc2626">${a.incorrect||0}</div>
          <div style="font-size:.65rem;color:#b91c1c;font-weight:600">WRONG</div>
        </div>
        <div style="background:#f3f4f6;border-radius:8px;padding:8px;text-align:center">
          <div style="font-size:1.2rem;font-weight:700;color:var(--mid)">${a.skipped||0}</div>
          <div style="font-size:.65rem;color:var(--mid);font-weight:600">SKIPPED</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;font-size:.75rem;color:var(--mid)">
        <span>Score: <strong style="color:var(--ink)">${a.score||0}/${total}</strong> (${pct}%)</span>
        <span>${d}</span>
      </div>
      ${trailing}
      ${isSyl&&reMsg?`<div class="notice n-bad" style="font-size:.72rem;margin-top:6px">${esc(reMsg)}</div>`:''}
      ${!isSyl?`<button class="btn btn-sm at-review-btn" data-attempt-id="${a._id}" style="width:100%;justify-content:center;margin-top:8px;font-size:.75rem;background:#4338ca;border-color:#4338ca;color:#fff">🔍 View Details</button>`:''}
    </div>`;
  }

  // Syllabus Test's OWN Attempted tab — separate from Regular's, syllabus
  // attempts only, each with a Request Reattempt action instead of a
  // leaderboard button.
  function syllabusAttemptedBody(){
    if(!myAttempts) return '<div style="padding:40px;text-align:center"><div class="spinner"></div></div>';
    const sylAttempts = myAttempts.filter(a=>a.testId?.type==='syllabus');
    if(!sylAttempts.length) return '<div style="padding:40px;text-align:center;color:var(--mid)"><div style="font-size:2rem;margin-bottom:8px">📂</div><div style="font-size:.85rem">No submitted syllabus tests yet.</div></div>';
    return `<div style="padding:12px">${sylAttempts.map(renderAttemptCard).join('')}</div>`;
  }
  function syllabusBody(){
    return `<div>
      <div style="display:flex;border-bottom:1.5px solid var(--line)">
        <button class="btn" id="btn-syl-tab-available" style="flex:1;border:none;border-radius:0;padding:10px;font-size:.82rem;font-weight:600;border-bottom:3px solid ${sylStudentTab==='available'?'#6366f1':'transparent'};color:${sylStudentTab==='available'?'#4338ca':'var(--mid)'}">📝 Available</button>
        <button class="btn" id="btn-syl-tab-attempted" style="flex:1;border:none;border-radius:0;padding:10px;font-size:.82rem;font-weight:600;border-bottom:3px solid ${sylStudentTab==='attempted'?'#6366f1':'transparent'};color:${sylStudentTab==='attempted'?'#4338ca':'var(--mid)'}">📂 Attempted</button>
      </div>
      ${sylStudentTab==='attempted' ? syllabusAttemptedBody() : syllabusAvailableBody()}
    </div>`;
  }

  function cardBody(){
    if(tab==='available'){
      if(!availTests) return '<div style="padding:40px;text-align:center"><div class="spinner"></div></div>';
      if(!availTests.length) return '<div style="padding:40px;text-align:center;color:var(--mid)"><div style="font-size:2rem;margin-bottom:8px">📋</div><div style="font-size:.85rem">No tests available right now.</div></div>';
      // Build a set of attempted test IDs for fast lookup
      const attemptedIds = new Set((myAttempts||[]).map(a=>(a.testId?._id||a.testId||'').toString()));
      return availTests.map(t=>{
        const isAttempted = attemptedIds.has(t._id.toString());
        const isRejoin = !isAttempted && t.inProgress;
        const now = Date.now();
        // Scheduled but not yet open — show a live "Starts in …" countdown
        // instead of a Start button. Rejoining an already-started attempt is
        // never gated by this, since the window only controls the first start.
        const notYetOpen = !isAttempted && !isRejoin && t.availFrom && new Date(t.availFrom).getTime() > now;
        const timerLabel = t.timerType==='total'?`⏱ ${Math.round(t.timerValue/60)} min total`
          :t.timerType==='perQuestion'?`⏱ ${t.timerValue}s / question`:'No timer';
        return `<div class="at-card" data-test-id="${t._id}" style="${isAttempted?'filter:grayscale(1);opacity:.65;':''}${isRejoin?'border-color:#f59e0b;':''}${notYetOpen?'border-color:#94a3b8;':''}">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:8px">
            <div style="flex:1;min-width:0">
              <div style="font-weight:700;font-size:.9rem">${esc(t.title)}</div>
              ${t.subject?`<div style="font-size:.75rem;color:var(--mid);margin-top:1px">📚 ${esc(t.subject)}</div>`:''}
            </div>
            ${notYetOpen
              ? `<button class="btn btn-sm" disabled data-avail-from="${new Date(t.availFrom).getTime()}" data-countdown-label style="flex-shrink:0;padding:5px 14px;font-size:.78rem;background:#e2e8f0;border-color:#e2e8f0;color:#475569;cursor:default;min-width:92px;text-align:center">${formatCountdown(new Date(t.availFrom).getTime()-now)}</button>`
              : `<button class="btn btn-sm at-start-btn" data-test-id="${t._id}" style="flex-shrink:0;padding:5px 14px;font-size:.78rem;${isAttempted?'background:#9ca3af;border-color:#9ca3af;color:#fff;cursor:pointer;':isRejoin?'background:#f59e0b;border-color:#f59e0b;color:#fff;':'background:#4338ca;border-color:#4338ca;color:#fff;'}">
                  ${isAttempted?'Re-attempt':isRejoin?'↻ Rejoin':'Start →'}
                </button>`
            }
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <span style="font-size:.72rem;background:var(--faint);padding:2px 8px;border-radius:20px;color:var(--mid)">${timerLabel}</span>
            <span style="font-size:.72rem;background:var(--faint);padding:2px 8px;border-radius:20px;color:var(--mid)">📝 ${t.questionCount||0} questions</span>
            ${isAttempted?`<span style="font-size:.72rem;background:#f3f4f6;padding:2px 8px;border-radius:20px;color:#6b7280;font-weight:600">✓ Submitted</span>`:''}
            ${isRejoin?`<span style="font-size:.72rem;background:#fef3c7;padding:2px 8px;border-radius:20px;color:#92400e;font-weight:600">⏳ In progress — clock is still running</span>`:''}
            ${notYetOpen?`<span style="font-size:.72rem;background:#f1f5f9;padding:2px 8px;border-radius:20px;color:#475569;font-weight:600">🕒 Scheduled — starts ${new Date(t.availFrom).toLocaleString('en',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</span>`:''}
          </div>
        </div>`;
      }).join('');
    }
    // Attempted tab — Regular tests only now; Syllabus has its own separate
    // Attempted tab (see syllabusAttemptedBody below).
    const regularAttempts = (myAttempts||[]).filter(a=>a.testId?.type!=='syllabus');
    if(!myAttempts) return '<div style="padding:40px;text-align:center"><div class="spinner"></div></div>';
    if(!regularAttempts.length) return '<div style="padding:40px;text-align:center;color:var(--mid)"><div style="font-size:2rem;margin-bottom:8px">📂</div><div style="font-size:.85rem">No submitted tests yet.</div></div>';
    return regularAttempts.map(renderAttemptCard).join('');
  }  return `<div id="avail-tests-overlay" style="position:fixed;inset:0;background:var(--white);z-index:500;display:flex;flex-direction:column;overflow:hidden">
    <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:2px solid var(--line);background:var(--faint);flex-shrink:0">
      <span style="font-weight:700;font-size:.95rem;display:flex;align-items:center;gap:8px">
        📋 Test${atSection==='regular'?' — Regular':atSection==='syllabus'?' — Syllabus':''}
      </span>
      <button class="btn btn-ghost btn-sm" id="btn-avail-tests-close">✕ Close</button>
    </div>
    ${atSection==='regular'?`<div style="display:flex;border-bottom:1.5px solid var(--line);flex-shrink:0">
      <button class="btn" id="btn-at-tab-available" style="flex:1;border:none;border-radius:0;padding:10px;font-size:.82rem;font-weight:600;border-bottom:3px solid ${tab==='available'?'#6366f1':'transparent'};color:${tab==='available'?'#4338ca':'var(--mid)'}">📝 Available</button>
      <button class="btn" id="btn-at-tab-attempted" style="flex:1;border:none;border-radius:0;padding:10px;font-size:.82rem;font-weight:600;border-bottom:3px solid ${tab==='attempted'?'#6366f1':'transparent'};color:${tab==='attempted'?'#4338ca':'var(--mid)'}">📂 Attempted</button>
    </div>`:''}
    <div style="flex:1;overflow-y:auto;${atSection==='regular'?'padding:12px':''}">
      ${atSection==='chooser'?chooserBody():atSection==='syllabus'?syllabusBody():cardBody()}
    </div>
  </div>`;
}

/* ── Student-facing per-test leaderboard ──────────────────────────────────────
   Compact, mobile-first rank list (no table/screenshot layout) — shown right
   after a student submits a test, and re-openable anytime after from that
   test's card in the "Attempted" tab via the 🏆 View Leaderboard button. */
function testLbOverlayHTML(){
  if(!testLbOpen) return '';
  const medals=['🥇','🥈','🥉'];
  let body;
  if(testLbLoading){
    body=`<div style="padding:50px 20px;text-align:center"><div class="spinner"></div></div>`;
  } else if(testLbError){
    body=`<div style="padding:40px 20px;text-align:center;color:var(--mid)">
      <div style="font-size:2rem;margin-bottom:8px">⚠️</div>
      <div style="font-size:.85rem">${esc(testLbError)}</div>
    </div>`;
  } else {
    const attempts=testLbData?.attempts||[];
    body=attempts.length ? attempts.map((a,i)=>{
      const mine=a.userId===testLbData.myUserId;
      const pct=a.total?Math.round(a.score/a.total*100):0;
      return `<div style="display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:10px;margin-bottom:5px;background:${mine?'#eef2ff':'var(--white)'};border:1.5px solid ${mine?'#c7d2fe':'var(--line)'}">
        <div style="width:30px;text-align:center;font-size:${i<3?'1.15rem':'.8rem'};font-weight:700;color:${i<3?'inherit':'var(--mid)'};flex-shrink:0">${medals[i]||('#'+(i+1))}</div>
        <div style="flex:1;min-width:0;font-size:.85rem;font-weight:${mine?'700':'500'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(a.userName||'Anonymous')}${mine?' <span style="color:#6366f1;font-weight:700">(You)</span>':''}</div>
        <div style="text-align:right;flex-shrink:0">
          <div style="font-size:.85rem;font-weight:700">${a.score}<span style="font-weight:400;color:var(--mid);font-size:.72rem">/${a.total}</span></div>
          <div style="font-size:.65rem;color:var(--mid)">${pct}%</div>
        </div>
      </div>`;
    }).join('') : `<div style="padding:40px 20px;text-align:center;color:var(--mid)">
      <div style="font-size:2rem;margin-bottom:8px">🏆</div>
      <div style="font-size:.85rem">No results yet.</div>
    </div>`;
  }
  const title=testLbData?.test?.title||'Test';
  const subject=testLbData?.test?.subject;
  return `<div id="test-lb-overlay" style="position:fixed;inset:0;background:var(--white);z-index:550;display:flex;flex-direction:column;overflow:hidden">
    <div style="padding:10px 14px;border-bottom:2px solid var(--line);background:var(--faint);flex-shrink:0">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <span style="font-weight:700;font-size:.95rem">🏆 Leaderboard</span>
        <button class="btn btn-ghost btn-sm" id="btn-test-lb-close">✕ Close</button>
      </div>
      <div style="font-size:.78rem;font-weight:600;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(title)}</div>
      ${subject?`<div style="font-size:.7rem;color:var(--mid)">📚 ${esc(subject)}</div>`:''}
    </div>
    <div style="flex:1;overflow-y:auto;padding:10px 12px">${body}</div>
  </div>`;
}

/* ── Answer review (regular tests) ─────────────────────────────────────────── */
function atReviewHTML(){
  if(!atReview) return '';
  const {loading,error,data} = atReview;
  let body;
  if(loading) body='<div style="padding:50px;text-align:center"><div class="spinner"></div></div>';
  else if(error) body=`<div style="padding:40px 20px;text-align:center;color:var(--mid);font-size:.85rem">${esc(error)}<br>
    <button class="btn btn-dark btn-sm at-review-btn" data-attempt-id="${atReview.id}" style="margin-top:12px">Retry</button></div>`;
  else body=data.questions.map((q,i)=>{
    const mine=data.answers[i] ?? null;
    const status = mine===null ? ['Skipped','var(--mid)'] : mine===q.correct ? ['✓ Correct','#16a34a'] : ['✗ Wrong','#dc2626'];
    const opts=q.options.map((o,j)=>{
      const right=j===q.correct, picked=j===mine;
      const look = right ? 'background:#dcfce7;border-color:#16a34a;color:#14532d'
        : picked ? 'background:#fee2e2;border-color:#dc2626;color:#7f1d1d' : 'border-color:var(--line)';
      const tag = picked ? 'Your answer' : right ? 'Correct answer' : '';
      return `<div style="display:flex;gap:8px;align-items:center;border:1.5px solid;border-radius:8px;padding:8px 10px;margin-top:6px;font-size:.88rem;${look}">
        <strong>${'ABCD'[j]}</strong><span class="${urduCls(q)}" style="flex:1;min-width:0">${renderMath(o)}</span>
        ${tag?`<span style="font-size:.65rem;font-weight:700;flex-shrink:0">${tag}</span>`:''}</div>`;
    }).join('');
    return `<div style="border:1.5px solid var(--line);border-radius:10px;padding:12px;margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;font-size:.72rem;font-weight:700;margin-bottom:6px">
        <span style="color:var(--mid)">Question ${i+1}</span><span style="color:${status[1]}">${status[0]}</span></div>
      <div class="${urduCls(q)}" style="font-weight:600;font-size:.95rem">${renderMath(q.text)}</div>
      ${opts}</div>`;
  }).join('');
  return `<div style="position:fixed;inset:0;background:var(--white);z-index:560;display:flex;flex-direction:column">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;border-bottom:2px solid var(--line);background:var(--faint);flex-shrink:0">
      <span style="font-weight:700;font-size:.95rem;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(data?.title||'Test details')}</span>
      <button class="btn btn-ghost btn-sm" id="btn-at-review-close" style="flex-shrink:0">✕ Close</button>
    </div>
    <div id="at-review-body" style="flex:1;overflow-y:auto;padding:12px">${body}</div>
  </div>`;
}

/* ── Test Taking Interface ──────────────────────────────────────────────────── */
// Selecting an option immediately reveals correct/wrong (green/red + a sound),
// matching live-quiz style. The report button stays visible the whole time,
// including during the pause before the next question loads automatically.
// See atAdvanceQuestion / atPersistProgress below.
function atTestHTML(){
  if(!atTest) return '';
  const q          = atTest.questions[atQIdx];
  const total      = atTest.questions.length;
  const answered   = atAnswers.filter(a=>a!==null&&a!==undefined).length;
  const myAnswer   = atAnswers[atQIdx]??null;
  const effectiveAnswered = myAnswer !== null;
  const revealed   = !!atRevealData;
  const correctIdx = revealed ? atRevealData.correct : -1;

  const opts = q.options.map((o,i)=>{
    let cls = 'opt-card';
    if(revealed){
      cls += ' locked';
      if(i===myAnswer){ cls += (i===correctIdx?' correct':' wrong-chosen'); }
      else if(i===correctIdx){ cls += ' correct'; }
    } else if(effectiveAnswered){
      cls += ' locked';
      if(i===myAnswer) cls += ' chosen';
    }
    return `<div class="${cls}" data-at-opt="${i}" style="font-size:1.08rem"><div class="opt-key">${'ABCD'[i]}</div><span class="${''+urduCls(q)}" style="font-size:1.08rem">${renderMath(o)}</span></div>`;
  }).join('');

  let notice = '';
  if(revealed){
    notice = `<div class="notice ${atRevealData.isCorrect?'n-good':'n-bad'} mt3">${atRevealData.isCorrect ? '✓ Correct!' : `✗ Wrong. Correct: ${esc(q.options[correctIdx]??'')}` }</div>`;
  }

  // Report button — same style as live quiz, always below options, and always
  // visible (including during the 3 s locked/advance window).
  const reportRow = `<div style="text-align:center;margin-top:14px">
    <button class="btn btn-ghost btn-sm at-report-btn" data-q-idx="${atQIdx}"
      style="color:var(--mid);font-size:.73rem;gap:5px;padding:5px 13px;border-color:var(--line)">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
      Report wrong answer
    </button>
  </div>`;

  // Timer — same .timer-wrap markup as live quiz
  let timerSection = '';
  if(atTest.timerType !== 'none'){
    let initPct=100, initSecs='';
    if(atTest.timerType==='total' && atStartTime){
      const rem=Math.max(0,(atTest.timerValue||0)-(Date.now()-atStartTime)/1000);
      initPct=rem/(atTest.timerValue||1)*100;
      const mm=Math.floor(rem/60),ss=Math.floor(rem%60);
      initSecs=`${mm}:${String(ss).padStart(2,'0')}`;
    } else if(atTest.timerType==='perQuestion' && atQStartTime){
      // atQStartTime is the real moment this question became visible (server-
      // anchored via questionStartedAt) — same value the interval and RAF use.
      const rem=Math.max(0,(atTest.timerValue||0)-(Date.now()-atQStartTime)/1000);
      initPct=rem/(atTest.timerValue||1)*100;
      initSecs=`${Math.ceil(rem)}s`;
    }
    timerSection=`<div class="timer-wrap" style="padding:0 16px;margin-top:12px">
      <div class="timer-bar-track"><div id="at-timer-bar" class="timer-bar-fill" style="width:${Math.max(0,Math.min(100,initPct))}%"></div></div>
      <div id="at-timer-lbl" class="timer-digits">${initSecs}</div>
    </div>`;
  }

  // Line progress bar + live ✓ / ✗ tally, as in Self Quiz. A question that
  // timed out unanswered counts as neither.
  const correctCount = atAnswers.filter((a,i)=>a!==null&&a!==undefined&&a===atTest.questions[i]?.correct).length;
  const wrongCount   = answered - correctCount;
  const pct     = (atQIdx+1)/total*100;
  const prevPct = revealed ? pct : atQIdx/total*100; // slide only when a new question appears
  const bump    = ok => revealed && atRevealData.isCorrect===ok ? ' bump' : '';

  return `<div style="position:fixed;inset:0;background:var(--white);z-index:500;display:flex;flex-direction:column;overflow:hidden">
    <div style="flex-shrink:0;border-bottom:1.5px solid var(--line);background:var(--faint);padding:7px 13px">
      <div class="at-head">
        <span class="at-count">Question ${atQIdx+1} / ${total}</span>
        <span class="at-tally" aria-live="polite"><span class="at-ok${bump(true)}">✓ ${correctCount}</span><span class="at-no${bump(false)}">✗ ${wrongCount}</span></span>
      </div>
      <div class="at-progress" role="progressbar" aria-valuemin="1" aria-valuemax="${total}" aria-valuenow="${atQIdx+1}"><div style="width:${pct}%;--from:${prevPct}%"></div></div>
    </div>
    ${timerSection}
    <div class="page" style="overflow-y:auto;-webkit-overflow-scrolling:touch;flex:1">
      <h2 class="mb3${urduCls(q)}" style="${urduCls(q)?'font-size:1.15rem;font-weight:600;letter-spacing:0':'font-size:1.48rem;font-weight:600;line-height:1.25;letter-spacing:-.02em'};user-select:none;-webkit-user-select:none">${renderMath(q.text)}</h2>
      <div class="opt-grid" style="user-select:none;-webkit-user-select:none">${opts}</div>
      ${notice}
      ${reportRow}
    </div>
    ${revealed && atTest.type==='syllabus' ? `<div style="flex-shrink:0;padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px));border-top:1.5px solid var(--line);background:var(--white)">
      <button class="btn btn-dark btn-lg" id="btn-at-next" style="width:100%;justify-content:center">${atQIdx<total-1?'Next question':'Submit test'}</button>
    </div>` : ''}
  </div>`;
}

// Moves from the current question to the next (or submits, if this was the
// last one). Shared by: the post-answer pause, the syllabus Next button, and a per-question timer
// running out with nothing chosen.
function atAdvanceQuestion(){
  clearTimeout(atNextHandle); atNextHandle=null; // a manual Next must not be followed by the timed one
  if(!atTest) return;
  atAutoAdvancing = false;
  atQPausedElapsed = 0;
  atRevealData = null;
  atBeepedSeconds.clear();
  const total = atTest.questions.length;
  if(atQIdx < total-1){
    atQIdx++;
    // Anchor the new question's timer to right now — the exact moment it
    // becomes visible — so it always gets its own full, fixed timerValue
    // seconds, regardless of how much time was left over on the previous
    // question. Synced to the server (best effort) so a refresh/rejoin
    // resumes with the same anchor instead of a fresh or inherited one.
    if(atTest.timerType==='perQuestion'){
      atQStartTime = Date.now();
      atSyncQuestionStart(atQIdx);
    }
    render();
  } else {
    render();
    doSubmitTest();
  }
}

// Best-effort sync of the real per-question start anchor to the server —
// fire-and-forget, same spirit as atPersistProgress. If it fails, the local
// atQStartTime still drives the countdown correctly for this session; only a
// refresh before the next successful sync would fall back to the server's
// last-known anchor.
async function atSyncQuestionStart(qIdx){
  if(!atTest || !atAttemptId) return;
  try{
    await fetch('/api/tests/'+atTest._id+'/qstart',{
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+authToken},
      body:JSON.stringify({questionIdx:qIdx})
    });
  }catch(e){ /* best effort */ }
}

// Saves one answer to the server-side attempt in the background — this is
// what makes rejoining work, since even if the student vanishes right after
// answering, the server already has this question recorded. Reveal itself is
// computed locally and instantly (see the click handler above); this call
// doesn't gate it. If the server reports the attempt was auto-submitted in
// the meantime (time ran out), the test is closed out locally too instead of
// carrying on against a dead attempt.
async function atPersistProgress(qIdx, answer){
  if(!atTest || !atAttemptId) return;
  try{
    const r = await fetch('/api/tests/'+atTest._id+'/progress',{
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+authToken},
      body:JSON.stringify({questionIdx:qIdx, answer:(answer===undefined?null:answer)})
    });
    if(r.status===409){
      const d = await r.json().catch(()=>({}));
      if(atTimerHandle){ clearInterval(atTimerHandle); atTimerHandle=null; }
      window.removeEventListener('beforeunload', window._atUnloadGuard);
      atTest=null; atAttemptId=null; atAnswers=[]; atRevealData=null; atAutoAdvancing=false; atBeepedSeconds=new Set();
      showToast(`⏱ Time ran out — test was auto-submitted. Score: ${d.result?.score??'?'}/${d.result?.total??'?'}`,'neutral');
      availTestsTab='attempted';
      fetchMyAttempts();
      fetchAvailTests();
      render();
    }
  }catch(e){ /* network hiccup — best effort; server sweep + next progress call will catch up */ }
}
/* ══════════════════════════════════════
   HALTED SCREEN
══════════════════════════════════════ */
function haltedHTML(){
  const exiledSet=new Set(S.exiledPids||[]);
  const amIExiledH=exiledSet.has(myPid);
  const allSorted=sortParticipants(haltedSnapshot);
  // Regular participants don't see exiled; exiled see only each other
  const sorted=amIExiledH
    ? allSorted.filter(p=>exiledSet.has(p.id))
    : allSorted.filter(p=>!exiledSet.has(p.id));
  const medals=['🥇','🥈','🥉'];
  const myP=sorted.find(p=>p.id===myPid);
  const myRank=sorted.findIndex(p=>p.id===myPid)+1;
  const total=haltedTotalQuestions||0;
  const totalStr=total>0?String(total):'?';
  const rows=sorted.length
    ?sorted.map((p,i)=>`
      <div class="lb-row${p.id===myPid?' me':''}">
        <div class="score-rank">${medals[i]||('#'+(i+1))}</div>
        <div style="flex:1;font-weight:${i<3?'600':'400'}">${esc(p.name)}${p.id===myPid?' <span style="font-size:.68rem;color:var(--mid)">(you)</span>':''}</div>
        <div class="score-pts"><span style="font-weight:700">${p.score||0}</span><span style="font-size:.7rem;color:var(--mid);font-weight:400">/${totalStr}</span></div>
      </div>`).join('')
    :`<div style="padding:20px;text-align:center;color:var(--mid)">No scores yet.</div>`;

  if(haltedIsPreview){
    // New session — show previous session results while waiting for next question
    return `<div style="display:flex;flex-direction:column;height:calc(100vh - 54px);overflow:hidden;padding:16px 20px;max-width:520px;margin:0 auto">
      <div style="text-align:center;padding:20px 0 16px;flex-shrink:0">
        <div style="font-size:2.4rem;margin-bottom:10px">🏁</div>
        <h2 style="margin-bottom:6px">Session complete!</h2>
        <p class="muted small">The host will push new questions soon.<br>Your score resets to 0 for the new session.</p>
        ${myP?`<div style="margin-top:10px;display:inline-flex;align-items:center;gap:7px;padding:5px 13px;background:#e8f5ee;border:1px solid #b7dfc7;border-radius:20px;font-size:.77rem;font-weight:600;color:#166534">Previous: ${myP.score||0}/${totalStr} &nbsp;·&nbsp; Rank #${myRank}</div>`:''}
      </div>
      <div style="font-size:.67rem;text-align:center;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:var(--mid);margin-bottom:6px;flex-shrink:0">📋 Previous Session Results</div>
      <div class="lb-panel" style="flex:1;overflow:hidden;display:flex;flex-direction:column">
        <div class="lb-head"><span style="font-size:.82rem;font-weight:600">Final Standings</span><span class="small muted">${sorted.length} student${sorted.length!==1?'s':''}</span></div>
        <div style="overflow-y:auto;flex:1">${rows}</div>
      </div>
    </div>`;
  }

  // Normal halt — session paused
  return `<div style="display:flex;flex-direction:column;height:calc(100vh - 54px);overflow:hidden;padding:16px 20px;max-width:520px;margin:0 auto">
    <div style="text-align:center;padding:20px 0 16px;flex-shrink:0">
      <div style="font-size:2.4rem;margin-bottom:10px;animation:blink 1.4s ease-in-out infinite">⏸</div>
      <h2 style="margin-bottom:6px">Session paused</h2>
      <p class="muted small">The host has paused the quiz.<br>Please wait patiently — they may continue<br>or start a new session shortly.</p>
      ${myP?`<div style="margin-top:10px;display:inline-flex;align-items:center;gap:7px;padding:5px 13px;background:#e8f5ee;border:1px solid #b7dfc7;border-radius:20px;font-size:.77rem;font-weight:600;color:#166534">Score: ${myP.score||0}/${totalStr} &nbsp;·&nbsp; Rank #${myRank}</div>`:''}
    </div>
    <div class="lb-panel" style="flex:1;overflow:hidden;display:flex;flex-direction:column">
      <div class="lb-head"><span style="font-size:.82rem;font-weight:600">🏆 Current Standings</span><span class="small muted">${sorted.length} student${sorted.length!==1?'s':''}</span></div>
      <div style="overflow-y:auto;flex:1">${rows}</div>
    </div>
  </div>`;
}

/* ══════════════════════════════════════
   DISMISSED SCREEN
══════════════════════════════════════ */
function studentDismissedHTML(){
  const allSorted=sortParticipants(haltedSnapshot);
  // Prefer the exile flag baked into each entry of the final leaderboard snapshot — by the
  // time this screen renders, S.exiledPids has already been reset server-side (exile is
  // session-scoped), so it can no longer be trusted to split the two leaderboards.
  const hasExiledFlags = allSorted.some(p=>'exiled' in p);
  const exiledSet=new Set(S.exiledPids||[]);
  const isExiled = p => hasExiledFlags ? !!p.exiled : exiledSet.has(p.id);
  // Whether *this* student was exiled comes straight from the server (authoritative —
  // doesn't depend on matching myPid against a possibly-remapped leaderboard entry id).
  const amIExiledD = dismissedAmIExiled;
  const sorted=amIExiledD
    ? allSorted.filter(p=>isExiled(p))
    : allSorted.filter(p=>!isExiled(p));
  const medals=['🥇','🥈','🥉'];
  const myP=sorted.find(p=>p.id===myPid);
  const myRank=sorted.findIndex(p=>p.id===myPid)+1;
  const total=haltedTotalQuestions||0;
  const totalStr=total>0?String(total):'?';
  const rows=sorted.length
    ?sorted.map((p,i)=>`
      <div class="lb-row${p.id===myPid?' me':''}">
        <div class="score-rank">${medals[i]||('#'+(i+1))}</div>
        <div style="flex:1;font-weight:${i<3?'600':'400'}">${esc(p.name)}${p.id===myPid?' <span style="font-size:.68rem;color:var(--mid)">(you)</span>':''}</div>
        <div class="score-pts"><span style="font-weight:700">${p.score||0}</span><span style="font-size:.7rem;color:var(--mid);font-weight:400">/${totalStr}</span></div>
      </div>`).join('')
    :`<div style="padding:20px;text-align:center;color:var(--mid)">No scores yet.</div>`;
  const circ=125.7;
  const offset=(circ*(dismissedCountdown/120)).toFixed(1);
  return `<div style="display:flex;flex-direction:column;height:calc(100vh - 54px);overflow:hidden;padding:16px 20px;max-width:520px;margin:0 auto">
    <div style="text-align:center;padding:18px 0 12px;flex-shrink:0">
      <div style="position:relative;width:72px;height:72px;margin:0 auto 14px">
        <svg width="72" height="72" viewBox="0 0 72 72" style="transform:rotate(-90deg)">
          <circle cx="36" cy="36" r="20" fill="none" stroke="var(--line)" stroke-width="4"/>
          <circle id="dismissed-ring" cx="36" cy="36" r="20" fill="none" stroke="var(--bad)" stroke-width="4"
            stroke-dasharray="${circ}" stroke-dashoffset="${offset}" style="transition:stroke-dashoffset 1s linear"/>
        </svg>
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:.85rem;font-weight:700;color:var(--bad);line-height:1" id="dismissed-cd-num">${Math.floor(dismissedCountdown/60)}:${String(dismissedCountdown%60).padStart(2,'0')}</div>
      </div>
      <div style="font-size:2rem;margin-bottom:8px">🎓</div>
      <h2 style="margin-bottom:5px">Session has ended</h2>
      <p class="muted small">The host has closed this session.<br>Going home in ${Math.floor(dismissedCountdown/60)}m ${dismissedCountdown%60}s.</p>
      ${myP?`<div style="margin-top:10px;display:inline-flex;align-items:center;gap:7px;padding:5px 13px;background:#e8f5ee;border:1px solid #b7dfc7;border-radius:20px;font-size:.77rem;font-weight:600;color:#166534">Final: ${myP.score||0}/${totalStr} &nbsp;·&nbsp; #${myRank} of ${sorted.length}</div>`:''}
      <div style="margin-top:14px">
        <button class="btn btn-dark" id="btn-dismissed-home" style="gap:7px;padding:9px 22px">🏠 Go Home Now</button>
      </div>
    </div>
    <div style="font-size:.67rem;text-align:center;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:${amIExiledD?'#991b1b':'var(--mid)'};margin-bottom:6px;flex-shrink:0">${amIExiledD?'🚫 Exiled Leaderboard':'🏆 Final Leaderboard'}</div>
    <div class="lb-panel" style="flex:1;overflow:hidden;display:flex;flex-direction:column;margin-top:0">
      <div class="lb-head"><span style="font-size:.82rem;font-weight:600">Final Standings</span><span class="small muted">${sorted.length} student${sorted.length!==1?'s':''}</span></div>
      <div style="overflow-y:auto;flex:1">${rows}</div>
    </div>
  </div>`;
}
/* ══════════════════════════════════════
   CONTROL PANEL (host only — between nav and home tabs)
══════════════════════════════════════ */
function controlPanelHTML(){
  const jrBadge=joinRequests.length?`<span class="req-badge">${joinRequests.length}</span>`:'';
  const urBadge=updateRequests.length?`<span class="req-badge">${updateRequests.length}</span>`:'';

  // Join Requests box
  const jrRows=joinRequests.length
    ?joinRequests.map(r=>`
      <div class="req-item">
        <div class="req-item-info">
          <div class="req-item-name">${esc(r.name)}</div>
          <div class="req-item-sub">${esc(r.email)}${r.username?' · @'+esc(r.username):''}</div>
        </div>
        <div class="req-actions">
          <button class="btn btn-good btn-sm" style="padding:3px 9px;font-size:.7rem" data-jr-approve="${r.id}">✓</button>
          <button class="btn btn-bad btn-sm" style="padding:3px 9px;font-size:.7rem" data-jr-reject="${r.id}">✕</button>
        </div>
      </div>`).join('')
    :`<div class="req-empty">No pending join requests</div>`;

  // Update Requests box
  const urRows=updateRequests.length
    ?updateRequests.map(r=>`
      <div class="req-item">
        <div class="req-item-info">
          <div class="req-item-name">${esc(r.userName)} <span style="font-size:.68rem;font-weight:400;color:var(--mid)">wants to change ${r.type}</span></div>
          <div class="req-item-sub">→ <strong>${esc(r.newValue)}</strong></div>
        </div>
        <div class="req-actions">
          <button class="btn btn-good btn-sm" style="padding:3px 9px;font-size:.7rem" data-ur-approve="${r.id}">✓</button>
          <button class="btn btn-bad btn-sm" style="padding:3px 9px;font-size:.7rem" data-ur-reject="${r.id}">✕</button>
        </div>
      </div>`).join('')
    :`<div class="req-empty">No pending update requests</div>`;

  return `<div class="ctrl-panel">
    <div class="ctrl-panel-head">
      <span class="ctrl-panel-title">⚙️ Control Panel</span>
      <button class="btn btn-ghost btn-sm" id="btn-cp-refresh" style="font-size:.7rem;padding:3px 9px">↻ Refresh</button>
    </div>

    <!-- Box-button row -->
    <div class="cp-btn-row">
      <button class="cp-btn" id="cpbtn-join" onclick="cpToggle('join')" aria-label="Join Requests" title="Join Requests">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
          <line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>
        </svg>
        <span class="cp-btn-label">Join Requests</span>
        ${joinRequests.length?`<span class="cp-btn-badge">${joinRequests.length}</span>`:''}
      </button>
      <button class="cp-btn" id="cpbtn-update" onclick="cpToggle('update')" aria-label="Update Requests" title="Update Requests">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
        </svg>
        <span class="cp-btn-label">Update Requests</span>
        ${updateRequests.length?`<span class="cp-btn-badge">${updateRequests.length}</span>`:''}
      </button>
      <button class="cp-btn" id="cpbtn-notice" onclick="cpToggle('notice')" aria-label="Global Notice" title="Global Notice">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
        <span class="cp-btn-label">Global Notice</span>
        ${hostNotice?'<span class="cp-btn-active">ON</span>':''}
      </button>
      <button class="cp-btn" id="cpbtn-users" onclick="cpToggle('users')" aria-label="Registered Users" title="Registered Users">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
        <span class="cp-btn-label">Registered Users</span>
        ${registeredUsers.length?('<span style="position:absolute;bottom:4px;right:5px;font-size:.52rem;color:#9ca3af;font-weight:600">'+registeredUsers.length+'</span>'):''}
      </button>
    </div>

    <!-- Expandable panels -->
    <div class="cp-stage" id="cpStage">
    <div class="cp-panel" id="cppanel-join">
      <div class="cp-panel-head">
        <span class="cp-panel-title">Join Requests</span>
        ${joinRequests.length?`<span class="req-badge">${joinRequests.length}</span>`:''}
      </div>
      <div style="max-height:200px;overflow-y:auto">${jrRows}</div>
    </div>

    <div class="cp-panel" id="cppanel-update">
      <div class="cp-panel-head">
        <span class="cp-panel-title">Update Requests</span>
        ${updateRequests.length?`<span class="req-badge">${updateRequests.length}</span>`:''}
      </div>
      <div style="max-height:200px;overflow-y:auto">${urRows}</div>
    </div>

    <div class="cp-panel" id="cppanel-notice">
      <div class="cp-panel-head">
        <span class="cp-panel-title">Global Notice</span>
        <span style="font-size:.68rem;color:var(--mid)">Broadcasts to all students</span>
      </div>
      <div class="notice-board-body">
        <textarea id="notice-input" placeholder="Type a notice for students…" maxlength="500">${esc(hostNotice)}</textarea>
        <button class="btn btn-dark btn-sm" id="btn-notice-post" style="flex-shrink:0;padding:8px 14px">Post</button>
      </div>
    </div>

    <div class="cp-panel" id="cppanel-users">
      <div class="cp-panel-head">
        <span class="cp-panel-title">Registered Users</span>
        <span style="font-size:.68rem;color:var(--mid)">${registeredUsers.length} account${registeredUsers.length===1?'':'s'}</span>
      </div>
      <div id="users-list" style="max-height:260px;overflow-y:auto">${usersListHTML()}
      </div>
    </div>
    </div>
  </div>`;
}

/* ── Registered Users list: 10th-tagged first, then students; newest joined first ── */
function userTagPillHTML(u){
  if(u.role==='host') return `<span class="user-role-pill" style="background:#7c3aed">host</span>`;
  if((u.tags||[]).includes('10th')) return `<span class="user-role-pill" style="background:#f59e0b;color:#1f1300">10th</span>`;
  return `<span class="user-role-pill" style="background:#0ea5e9">student</span>`;
}
function usersListHTML(){
  if(!registeredUsers.length) return '<div class="req-empty">No registered users</div>';
  return sortedRegisteredUsers().map(u=>{
    const has10=(u.tags||[]).includes('10th');
    const open=u.role!=='host' && String(u.id)===String(userMenuOpen);
    const seg=(tag,label,on)=>`<button type="button" class="utm-opt${on?' on':''}" aria-pressed="${on}" data-tag-set="${tag}" data-uid="${u.id}">${label}</button>`;
    return `<div class="user-row-wrap${open?' open':''}">
      <div class="user-inspect-row" data-uid="${u.id}" data-role="${u.role}"${u.role==='host'?'':` role="button" tabindex="0" aria-expanded="${open}"`}>
        <div class="user-inspect-info">
          <div class="user-inspect-name">
            <span class="name">${esc(u.name)}</span>
            ${userTagPillHTML(u)}
          </div>
          <div class="user-inspect-sub">${esc(u.email)}${u.username?(u.email?' · ':'')+'@'+esc(u.username):''}</div>
        </div>
        ${u.role==='host'?'':`<svg class="utm-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6,9 12,15 18,9"/></svg>`}
      </div>
      ${u.role==='host'?'':`<div class="user-tag-menu"${open?'':' hidden'}>
        <div class="utm-seg" role="group" aria-label="Tag">${seg('10th','10th',has10)}${seg('','No tag',!has10)}</div>
        <button type="button" class="utm-profile" data-profile="${u.id}">View profile</button>
      </div>`}
    </div>`;
  }).join('');
}

/* ══════════════════════════════════════
   PARTICIPANT
══════════════════════════════════════ */
function participantHTML(){
  // Gate: if session not open and not yet joined, show no-session screen
  if(!S.sessionOpen&&!myName) return noSessionHTML();
  if(!myName)            return joinHTML();
  if(S.status==='idle')  return waitHTML();
  if(S.status==='ended') return studentEndHTML();
  return questionViewHTML();
}

function noSessionHTML(){
  const scheds=serverSchedules;
  const next=scheds&&scheds.length?scheds[0]:null;
  return `<div class="center"><div class="box" style="text-align:center">
    <div style="font-size:2.5rem;margin-bottom:16px">📚</div>
    <h2 class="mb2">No session active</h2>
    ${next
      ?`<p class="muted mb3">The next scheduled session:</p>
        <div class="sched-card" style="text-align:left;margin:0 auto 20px;max-width:320px">
          <div class="sched-date-blk"><div class="sched-day">${new Date(next.ts).getDate()}</div><div class="sched-mon">${new Date(next.ts).toLocaleString('en',{month:'short'})}</div></div>
          <div class="sched-info">
            <div class="sched-title">${esc(next.title)}</div>
            <div class="sched-meta">${new Date(next.ts).toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'})}${next.notes?' · '+esc(next.notes):''}</div>
            <div class="sched-cd">${cdStr(next.ts)}</div>
          </div>
        </div>`
      :`<p class="muted mb3">There are no sessions scheduled.<br>Wait till the host starts a session.</p>`}
    <button class="btn btn-ghost btn-sm" id="btn-back-home">← Back</button>
  </div></div>`;
}

function joinHTML(){
  const name=currentUser?.name||'';
  const initials=name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()||'?';
  return `<div class="center"><div class="box">
    <h2 class="mb1">Join session</h2>
    <p class="muted mb3">You'll join as:</p>
    <div style="display:flex;align-items:center;gap:12px;padding:14px;background:var(--faint);border:1px solid var(--line);border-radius:var(--r);margin-bottom:20px">
      <div style="width:38px;height:38px;border-radius:50%;background:var(--ink);color:#fff;display:flex;align-items:center;justify-content:center;font-size:.9rem;font-weight:600;flex-shrink:0">${initials}</div>
      <div style="min-width:0">
        <div style="font-weight:600;font-size:.95rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(name)}</div>
        <div class="muted small">${currentUser?.username?'@'+esc(currentUser.username):''}</div>
      </div>
    </div>
    <button class="btn btn-dark btn-full" id="btn-enter">Join →</button>
  </div></div>`;
}

function waitHTML(){
  const parts=S.participants||[];
  const exiledSet=new Set(S.exiledPids||[]);
  const amIExiled=exiledSet.has(myPid);
  const myP=parts.find(p=>p.id===myPid);
  const history=S.myHistory||[];
  const waitMsg=history.length?'Wait for next question…':'Waiting for host to start…';
  const medals=['🥇','🥈','🥉'];

  // Filter leaderboard: exiled participants see only other exiled; regular see only non-exiled
  const visibleParts = amIExiled
    ? parts.filter(p=>exiledSet.has(p.id))        // exiled students: see exile leaderboard
    : parts.filter(p=>!exiledSet.has(p.id));       // regular students: hide exiled

  const sortedParts=sortParticipants(visibleParts);

  // 🔥 Fastest finger: use persisted lastFastestPid (survives revealed → idle transition)
  const fastestPidP = lastFastestPid;

  // 🔥 Streak map for participant view (clientStreaks, score-diff-tracked)
  const streakMapP = getStreakMap();

  let lbRows='';
  sortedParts.forEach((p,i)=>{
    const isMe=p.id===myPid;
    const online=p.online!==false;
    const cumTime=cumulativeAnswerTimes[p.id]??null;
    const cumTimeStr=cumTime!==null?(cumTime).toFixed(2)+'s':'';
    const lastH=isMe&&history.length?history[history.length-1]:null;
    const answeredLast=lastH&&lastH.myAnswer!==null&&lastH.myAnswer!==undefined;
    const gotRight=answeredLast&&lastH.myAnswer===lastH.correct;
    const scoreColor=isMe&&answeredLast?(gotRight?'#16a34a':'var(--ink)'):'inherit';
    const isFastP=p.id===fastestPidP;
    const pStreak=streakMapP[p.id]||0;
    const rowBg=isFastP?';background:#fffbeb':'';
    lbRows+='<div class="lb-row'+(isMe?' me':'')+(online?'" style="border-left:2px solid #b7dfc7'+rowBg:'"'+(rowBg?' style="'+rowBg.slice(1)+'"':''))+'">'+
      '<div class="score-rank">'+(medals[i]||('#'+(i+1)))+'</div>'+
      '<div style="flex:1;min-width:0">'+
        '<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(p.name)+(isMe?' <span style="font-size:.7rem;color:var(--mid)">\u2190 you</span>':'')+'</div>'+
        ((isFastP||pStreak>=3)?'<div style="display:flex;gap:4px;margin-top:2px">'+
          (isFastP?'<span class="ff-badge">⚡ Fastest</span>':'')+
          streakBadgeHTML(pStreak)+
        '</div>':'')+
      '</div>'+
      (cumTimeStr?'<span style="font-size:.68rem;color:var(--mid);min-width:42px;text-align:right;margin-right:5px" title="Cumulative answer time">⏱'+cumTimeStr+'</span>':'')+
      '<div class="score-pts" style="color:'+scoreColor+';font-weight:600">'+(p.score||0)+'</div>'+
      '</div>';
  });

  let lbHTML='';
  if(history.length){
    // After at least one question: show full leaderboard with scores
    const lbTitle=amIExiled?'🚫 Exiled Leaderboard':'🏆 Leaderboard';
    const lbCount=amIExiled?visibleParts.length+' exiled':parts.filter(p=>!exiledSet.has(p.id)).length+' students';
    lbHTML='<div class="lb-panel">'+
      '<div class="lb-head"><span style="font-size:.82rem;font-weight:600">'+lbTitle+'</span><span class="small muted">'+lbCount+'</span></div>'+
      (lbRows||'<div style="padding:16px;text-align:center;color:var(--mid);font-size:.82rem">No students yet.</div>')+
      '</div>';
  } else if(visibleParts.length){
    // Before any question: show who has joined as chips with online/offline indicator
    const chips=visibleParts.map(p=>{
      const isMe=p.id===myPid;
      // Only highlight the current student's own chip as green
      const avatarBg=isMe?'#16a34a':'var(--line)';
      const chipBorder=isMe?'1px solid #b7dfc7':'1px solid var(--line)';
      const chipBg=isMe?'#f0fdf4':'var(--white)';
      return '<div class="student-chip" style="background:'+chipBg+';border:'+chipBorder+'">'+
        '<div class="s-av" style="background:'+avatarBg+';color:#fff;border:none">'+esc(p.name.slice(0,2).toUpperCase())+'</div>'+
        '<span>'+esc(p.name)+(isMe?' <span style="font-size:.68rem;color:var(--mid)">\u2190 you</span>':'')+'</span>'+
        '</div>';
    }).join('');
    lbHTML='<div style="width:100%;max-width:480px;margin-top:4px">'+
      '<div style="font-size:.7rem;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:var(--mid);margin-bottom:8px;text-align:center">'+visibleParts.length+' student'+(visibleParts.length!==1?'s':'')+' joined</div>'+
      '<div class="student-grid">'+chips+'</div>'+
      '</div>';
  }

  return '<div class="wait-shell">'+
    '<div class="wait-header">'+
      '<div class="spinner"></div>'+
      '<h2>'+waitMsg+'</h2>'+
      '<p class="muted mt1">'+visibleParts.length+' student'+(visibleParts.length!==1?'s':'')+' in the room</p>'+
    '</div>'+
    '<div class="voice-bar" style="max-width:480px;width:100%;margin-bottom:8px">'+
      '<div id="mic-dot" class="mic-dot"></div>'+
      '<span style="flex:1;color:var(--mid);font-size:.8rem">Host voice</span>'+
    '</div>'+
    (isSpeakingNow && !_micForcedByHost
      ? '<div style="display:flex;align-items:center;gap:6px;margin-bottom:14px;max-width:480px;width:100%">'+
          '<div style="display:flex;align-items:center;gap:7px;padding:7px 14px;background:#ede9fe;border:1.5px solid #6366f1;border-radius:40px;font-size:.82rem;font-weight:600;color:#4338ca;flex:1">'+
            '<span>🎙️</span>'+
            'You\'re speaking — mic is live'+
          '</div>'+
          '<button class="btn btn-sm" style="background:#fee2e2;color:#be123c;border-color:#fecdd3;font-size:.76rem" id="btn-end-speak">Done</button>'+
        '</div>'
      : speakRequestPending
        ? '<div style="display:flex;align-items:center;gap:8px;margin-bottom:14px;padding:8px 14px;background:#f5f3ff;border:1.5px solid #a5b4fc;border-radius:40px;font-size:.82rem;color:#4338ca;max-width:480px;width:100%">'+
            '<div style="width:14px;height:14px;border:2px solid #a5b4fc;border-top-color:#6366f1;border-radius:50%;animation:spin .8s linear infinite;flex-shrink:0"></div>'+
            'Waiting for host to allow…'+
          '</div>'
        : '<div style="display:flex;align-items:center;gap:8px;margin-bottom:14px">'+
            '<button class="btn btn-ghost btn-sm" id="btn-leave">Leave session</button>'+
            '<button class="btn btn-ghost btn-sm" id="btn-raise-hand" style="gap:5px;font-size:.8rem">🎙️ Request to Speak</button>'+
            '<button class="btn btn-ghost btn-sm" id="btn-thumbs-up" title="Send thumbs up to host" style="gap:3px;font-size:.8rem;padding:4px 8px">👍🏻</button>'+
          '</div>'
    )+
    lbHTML+
    '</div>';
}

function questionViewHTML(){
  const q=S.question; if(!q) return waitHTML();
  const answered=S.myAnswer!==null&&S.myAnswer!==undefined;
  // Also check sessionStorage: prevents re-answering on refresh before WS state arrives
  let localAnswer=null;
  try{ const v=sessionStorage.getItem('qans_'+(S.questionPushedAt||'')); if(v!==null) localAnswer=+v; }catch(_){}
  const effectiveAnswer = answered ? S.myAnswer : (localAnswer!==null ? localAnswer : null);
  const effectiveAnswered = effectiveAnswer !== null && effectiveAnswer !== undefined;
  const revealed=S.status==='revealed', correct=S.correct;
  const opts=q.options.map((o,i)=>{
    let cls='opt-card';
    if(revealed){cls+=' locked';if(i===effectiveAnswer){cls+=(i===correct?' correct':' wrong-chosen');}}
    else if(effectiveAnswered){cls+=' locked';if(i===effectiveAnswer)cls+=' chosen';}
    else if(i===effectiveAnswer) cls+=' chosen';
    return `<div class="${cls}" data-opt="${i}"><div class="opt-key">${'ABCD'[i]}</div><span class="${''+urduCls(q)}">${renderMath(o)}</span></div>`;
  }).join('');
  let notice='';
  if(revealed&&effectiveAnswered){ const ok=effectiveAnswer===correct; notice=`<div class="notice ${ok?'n-good':'n-bad'} mt3">${ok?'✓ Correct — +1 point':`✗ Wrong. Correct: ${esc(q.options[correct])}`}</div>`; }
  else if(effectiveAnswered&&!revealed){ notice=`<div class="notice n-neutral mt3">Answer submitted — waiting for reveal.</div>`; }
  const hasTimer=S.timerSeconds&&S.status==='question';
  // Report button: visible after reveal so student can flag wrong answer key
  const canReport=revealed&&q&&!myReportedQuestions.has(q.text);
  const alreadyReported=revealed&&q&&myReportedQuestions.has(q.text);
  const reportRow=revealed?`<div style="text-align:center;margin-top:14px">${canReport?`<button class="btn btn-ghost btn-sm" id="btn-report-q" style="color:var(--mid);font-size:.73rem;gap:5px;padding:5px 13px;border-color:var(--line)"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>Report wrong answer</button>`:alreadyReported?`<span style="font-size:.72rem;color:var(--good)">✓ Reported — thanks for flagging</span>`:''}</div>`:'';
  return `${scoreBannerHTML()}<div class="page">
    <div class="row between mb2">
      <div class="row gap2"><div id="mic-dot" class="mic-dot"></div><span class="small muted">Score: <strong>${S.myScore||0}</strong> pts</span></div>
      <div class="row gap2">
        ${(isSpeakingNow && !_micForcedByHost)
          ? `<button class="btn btn-sm" id="btn-end-speak" style="gap:4px;font-size:.78rem;background:#ede9fe;color:#4338ca;border-color:#a5b4fc">🎙️ Done Speaking</button>`
          : speakRequestPending
            ? `<button class="btn btn-ghost btn-sm" disabled style="gap:4px;font-size:.78rem;opacity:.6"><span style="display:inline-block;width:10px;height:10px;border:2px solid #a5b4fc;border-top-color:#6366f1;border-radius:50%;animation:spin .8s linear infinite"></span> Waiting…</button>`
            : `<button class="btn btn-ghost btn-sm" id="btn-raise-hand" style="gap:4px;font-size:.78rem" title="Request to speak">🎙️ Speak</button>`
        }
        <button class="btn btn-ghost btn-sm" id="btn-thumbs-up" title="Send thumbs up to host" style="gap:3px;font-size:.78rem;padding:4px 8px">👍🏻</button>
        <button class="btn btn-ghost btn-sm" id="btn-leave">Leave</button>
      </div>
    </div>
    ${hasTimer?`<div class="timer-wrap"><div class="timer-bar-track"><div id="timer-bar" class="timer-bar-fill" style="width:100%"></div></div><div id="timer-digits" class="timer-digits">${S.timerSeconds}s</div></div>`:''}
    <h2 class="mb3${urduCls(q)}" style="user-select:none;-webkit-user-select:none">${renderMath(q.text)}</h2>
    <div class="opt-grid" style="user-select:none;-webkit-user-select:none">${opts}</div>
    ${notice}
    ${reportRow}
  </div>`;
}

function studentEndHTML(){
  const exiledSet=new Set(S.exiledPids||[]);
  const amIExiledE=exiledSet.has(myPid);
  const allSorted=sortParticipants(S.participants||[]);
  const sorted=amIExiledE
    ? allSorted.filter(p=>exiledSet.has(p.id))
    : allSorted.filter(p=>!exiledSet.has(p.id));
  const myRank=sorted.findIndex(p=>p.id===myPid)+1;
  const medals=['🥇','🥈','🥉'];
  return `<div class="page">
    <h1 class="mb1">Session ended</h1>
    <p class="muted mb2">You finished <strong>#${myRank}</strong> of ${sorted.length}</p>
    <div class="notice n-neutral mb4" style="font-size:.82rem">The host may continue the session or close it. Please wait…</div>
    <h3 class="mb2">Leaderboard</h3>
    <div class="score-list">
      ${sorted.map((p,i)=>`<div class="score-row${p.id===myPid?' me':i<3?' top':''}">
        <div class="score-rank">${medals[i]||i+1}</div>
        <div class="score-name">${esc(p.name)}${p.id===myPid?' <span style="font-size:.7rem;color:var(--mid)">← you</span>':''}</div>
        <div class="score-pts">${p.score||0}</div>
      </div>`).join('')}
    </div>
  </div>`;
}
/* ══════════════════════════════════════
   HOST PASSWORD
══════════════════════════════════════ */
function hostPassHTML(){
  return `<div class="center"><div class="box">
    <h2 class="mb1">Host Interface</h2>
    <p class="muted mb3">Enter the host password to continue.</p>
    <input type="password" id="pw-in" placeholder="Password" maxlength="20" autocomplete="off" class="form-input"/>
    <p id="pw-err" style="color:var(--bad);font-size:.8rem;min-height:1.2em;margin-top:5px"></p>
    <div class="row gap2 mt2">
      <button class="btn btn-ghost btn-sm" id="btn-pw-back">← Back</button>
      <button class="btn btn-dark" id="btn-pw-ok" style="flex:1">Enter →</button>
    </div>
  </div></div>`;
}

/* ══════════════════════════════════════
   HALT CONFIRMATION OVERLAY (host)
══════════════════════════════════════ */
/* ══════════════════════════════════════
   KICK CONFIRMATION MODAL (host)
══════════════════════════════════════ */
function kickConfirmModalHTML(){
  if(!kickConfirmPid) return '';
  return `<div id="kick-modal-backdrop" style="position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9000;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(2px)">
    <div style="background:#fff;border-radius:16px;padding:24px 22px;max-width:320px;width:90%;box-shadow:0 12px 40px rgba(0,0,0,.22);animation:popIn .18s cubic-bezier(.34,1.56,.64,1) both">
      <div style="font-size:1.5rem;text-align:center;margin-bottom:10px">🚫</div>
      <div style="font-size:.95rem;font-weight:700;text-align:center;margin-bottom:6px">Kick student?</div>
      <div style="font-size:.83rem;color:var(--mid);text-align:center;margin-bottom:20px">
        <strong style="color:var(--ink)">${esc(kickConfirmName)}</strong> will be removed and banned from rejoining this session.
      </div>
      <div style="display:flex;gap:10px">
        <button id="btn-kick-cancel" class="btn btn-ghost" style="flex:1;justify-content:center">Cancel</button>
        <button id="btn-kick-confirm" class="btn" style="flex:1;justify-content:center;background:#be123c;color:#fff;border-color:#be123c;font-weight:700">Kick</button>
      </div>
    </div>
  </div>`;
}

function haltBombOverlayHTML(){
  if(!showingHaltBomb) return '';
  return `<div id="halt-bomb-overlay" style="position:fixed;inset:0;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;z-index:800;backdrop-filter:blur(3px)">
    <div style="text-align:center;user-select:none">
      <div id="bomb-emoji" style="font-size:5rem;line-height:1;animation:bombDrop .5s cubic-bezier(.34,1.56,.64,1) both,bombWobble .35s ease-in-out .55s 4 alternate;display:inline-block">💣</div>
      <div id="blast-rings-wrap" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none"></div>
      <div style="margin-top:18px;color:rgba(255,255,255,.7);font-size:.85rem;font-weight:600;letter-spacing:.06em;text-transform:uppercase" id="bomb-label">${showingHaltMenu?'Halting session…':'Ending session…'}</div>
    </div>
  </div>`;
}

function dismissBombOverlayHTML(){
  if(!showingDismissBomb) return '';
  return `<div id="dismiss-bomb-overlay" style="position:fixed;inset:0;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;z-index:810;backdrop-filter:blur(4px)">
    <div style="text-align:center;user-select:none;position:relative">
      <div id="dismiss-bomb-emoji" style="font-size:6rem;line-height:1;animation:bombDrop .5s cubic-bezier(.34,1.56,.64,1) both,bombWobble .3s ease-in-out .6s 5 alternate;display:inline-block">💣</div>
      <div id="dismiss-blast-rings-wrap" style="position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);pointer-events:none"></div>
      <div style="margin-top:20px;color:rgba(255,255,255,.85);font-size:1rem;font-weight:700;letter-spacing:.07em;text-transform:uppercase" id="dismiss-bomb-label">Sending students home…</div>
      <div style="margin-top:6px;color:rgba(255,255,255,.45);font-size:.72rem">Session shutting down</div>
    </div>
  </div>`;
}


function haltMenuOverlayHTML(){
  if(!showingHaltMenu) return '';
  return `<div style="position:absolute;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;z-index:500;backdrop-filter:blur(2px)">
    <div style="background:var(--white);border-radius:18px 18px 0 0;width:100%;max-width:480px;display:flex;flex-direction:column;animation:slideUp .22s ease">
      <div style="padding:16px 20px 12px;border-bottom:1px solid var(--line);flex-shrink:0;text-align:center">
        <div style="width:36px;height:4px;background:var(--line);border-radius:2px;margin:0 auto 14px"></div>
        <div style="font-size:1.6rem;margin-bottom:4px">⏸</div>
        <div style="font-size:1rem;font-weight:600;margin-bottom:2px">Session Halted</div>
        <p class="muted small">Students are on pause. What next?</p>
      </div>
      <div style="padding:14px 16px 24px;display:flex;flex-direction:column;gap:10px;flex-shrink:0">
        <button class="btn btn-lg" id="btn-restore-backup" style="justify-content:center;gap:8px;background:#0e7a5a;color:#fff;border-color:#0e7a5a">
          📥 Restore Today's Scores <span style="opacity:.75;font-weight:400;font-size:.78rem">· recover after glitch</span>
        </button>
        <button class="btn btn-lg" id="btn-stop-dismiss" style="justify-content:center;gap:8px;background:#be123c;color:#fff;border-color:#be123c">
          ⏹ Stop &amp; Dismiss Students
        </button>
        <button class="btn btn-ghost btn-sm" id="btn-halt-cancel" style="justify-content:center;margin-top:2px">Cancel — keep session going</button>
      </div>
    </div>
  </div>`;
}

function backupRestoreOverlayHTML(){
  if(!showingBackupOverlay) return '';
  const { list, loading, error, restoredMsg } = backupOverlayState;
  const medals = ['🥇','🥈','🥉'];
  const rows = loading
    ? `<div style="padding:28px;text-align:center;color:var(--mid)"><div style="width:22px;height:22px;border:2.5px solid var(--line);border-top-color:var(--accent);border-radius:50%;animation:spin .8s linear infinite;display:inline-block"></div><div style="margin-top:8px;font-size:.8rem">Loading backup…</div></div>`
    : error
      ? `<div style="padding:20px;text-align:center;color:var(--bad);font-size:.85rem">${esc(error)}</div>`
      : !list.length
        ? `<div style="padding:20px;text-align:center;color:var(--mid);font-size:.85rem">No backup found for today's window (5 AM–5 AM IST).</div>`
        : list.map((p,i)=>`
          <div style="display:flex;align-items:center;gap:10px;padding:9px 14px;border-bottom:1px solid var(--line)">
            <div style="min-width:26px;text-align:center;font-size:${i<3?'1rem':'.78rem'};color:var(--mid)">${medals[i]||('#'+(i+1))}</div>
            <div style="flex:1;font-weight:${i<3?'700':'500'};font-size:.87rem;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${esc(p.name)}</div>
            <div style="text-align:right;min-width:64px">
              <span style="font-weight:700;font-size:.9rem">${p.totalScore||0}</span>
              <span style="font-size:.67rem;color:var(--mid);display:block">total</span>
            </div>
          </div>`).join('');
  const actionBtn = restoredMsg
    ? `<div style="padding:12px 16px;background:#d4f5e8;color:#0e7a5a;border-radius:8px;font-size:.84rem;font-weight:600;text-align:center">${esc(restoredMsg)}</div>`
    : `<button class="btn btn-good btn-lg" id="btn-confirm-restore" style="justify-content:center" ${loading||error||!list.length?'disabled':''}>📥 Import & Restore These Scores</button>`;
  return `<div style="position:fixed;inset:0;background:rgba(0,0,0,.62);display:flex;align-items:flex-end;justify-content:center;z-index:700;backdrop-filter:blur(3px)">
    <div style="background:var(--white);border-radius:20px 20px 0 0;width:100%;max-width:500px;max-height:86vh;display:flex;flex-direction:column;animation:slideUp .22s ease">
      <div style="padding:16px 20px 12px;border-bottom:1px solid var(--line);flex-shrink:0;text-align:center">
        <div style="width:36px;height:4px;background:var(--line);border-radius:2px;margin:0 auto 12px"></div>
        <div style="font-size:1.5rem;margin-bottom:4px">📥</div>
        <div style="font-size:1rem;font-weight:700">Restore Today's Session Backup</div>
        <p style="font-size:.76rem;color:var(--mid);margin-top:3px">Scores saved up to the last revealed question · 5 AM–5 AM IST window</p>
      </div>
      <div style="overflow-y:auto;flex:1">${rows}</div>
      <div style="padding:14px 16px 28px;display:flex;flex-direction:column;gap:8px;flex-shrink:0;border-top:1px solid var(--line)">
        ${actionBtn}
        <button class="btn btn-ghost btn-sm" id="btn-close-backup-overlay" style="justify-content:center">Close</button>
      </div>
    </div>
  </div>`;
}


function hostFinalLeaderboardHTML(){
  if(!hostShutdownLeaderboard) return '';
  const lb=hostShutdownLeaderboard;
  const publicList=lb.public||[];
  const exiledList=lb.exiled||[];
  const entries = hostShutdownLbTab==='exiled' ? exiledList : publicList;
  const medals=['🥇','🥈','🥉'];
  const totalQ=lb.totalQ||0;
  const totalStr=totalQ>0?String(totalQ):'?';
  const rows=entries.length
    ?entries.map((p,i)=>`
      <div class="lb-row">
        <div class="score-rank">${medals[i]||('#'+(i+1))}</div>
        <div style="flex:1;font-weight:${i<3?'600':'400'}">${esc(p.name)}</div>
        <div class="score-pts"><span style="font-weight:700">${p.score||0}</span><span style="font-size:.7rem;color:var(--mid);font-weight:400">/${totalStr}</span></div>
      </div>`).join('')
    :`<div style="padding:20px;text-align:center;color:var(--mid)">No scores to display.</div>`;
  const toggleBtns=(publicList.length||exiledList.length)?`<div style="display:flex;gap:6px;margin-bottom:12px;flex-shrink:0">
    <button class="btn btn-sm" id="btn-shutdown-lb-tab-public" style="flex:1;justify-content:center;font-size:.8rem;${hostShutdownLbTab==='exiled'?'color:var(--mid);border-color:var(--line)':'background:#1d1d22;color:#fff;border-color:#1d1d22'}">🏆 Public (${publicList.length})</button>
    <button class="btn btn-sm" id="btn-shutdown-lb-tab-exiled" style="flex:1;justify-content:center;font-size:.8rem;${hostShutdownLbTab==='exiled'?'background:#dc2626;color:#fff;border-color:#dc2626':'color:#991b1b;border-color:#fca5a5'}">🚫 Exiled (${exiledList.length})</button>
  </div>`:'';
  const modeLabel = hostShutdownLbTab==='exiled' ? 'Exiled' : 'Public';
  return `<div style="display:flex;flex-direction:column;height:calc(100vh - 54px);overflow:hidden;padding:16px 20px;max-width:520px;margin:0 auto">
    <div style="text-align:center;padding:20px 0 16px;flex-shrink:0">
      <div style="font-size:2.4rem;margin-bottom:10px">🏆</div>
      <h2 style="margin-bottom:6px">Final Leaderboard</h2>
      <p class="muted small">${entries.length} student${entries.length!==1?'s':''} &nbsp;·&nbsp; ${totalStr} question${totalQ!==1?'s':''} &nbsp;·&nbsp; ${modeLabel}</p>
    </div>
    ${toggleBtns}
    <div class="lb-panel" style="flex:1;overflow:hidden;display:flex;flex-direction:column">
      <div class="lb-head"><span style="font-size:.82rem;font-weight:600">🏁 ${modeLabel} Standings</span><span class="small muted">${entries.length} student${entries.length!==1?'s':''}</span></div>
      <div style="overflow-y:auto;flex:1">${rows}</div>
    </div>
    <div style="padding:14px 0 8px;flex-shrink:0;display:flex;flex-direction:column;gap:8px">
      <button class="btn btn-good" id="btn-host-lb-export" style="width:100%;justify-content:center;gap:8px">
        📸 Save as Screenshot
      </button>
      <button class="btn btn-dark" id="btn-host-lb-close" style="width:100%;justify-content:center;gap:8px">
        ← Back to Host Menu
      </button>
    </div>
  </div>`;
}

function schedOverlayHTML(){ return teacherDashboardHTML(); }

function teacherDashboardHTML(){
  if(!sidebarSchedOpen) return '';
  const parts=Object.values(S.participants||{}).slice().sort((a,b)=>(b.score||0)-(a.score||0));
  const frozen=new Set(S.frozenPids||[]);
  const exiled=new Set(S.exiledPids||[]);
  function ini(n){return n.split(' ').map(w=>w[0]||'').join('').slice(0,2).toUpperCase();}

  const cards=parts.map(p=>{
    const isSpeaking=typeof hlPid!=='undefined' && hlPid===p.id;
    const isFrozen=frozen.has(p.id);
    const isExiled=exiled.has(p.id);
    const cardBorder=isExiled?'#fca5a5':isFrozen?'#bae6fd':'var(--line)';
    const cardBg=isExiled?'#fff5f5':isFrozen?'#f0f9ff':'var(--white)';
    let avatarStyle=isSpeaking?'background:#6366f1;color:#fff':isExiled?'background:#fca5a5;color:#7f1d1d':isFrozen?'background:#bae6fd;color:#0369a1':'background:#e0e7ff;color:#4338ca';
    let avatarContent=isExiled?'🚫':isFrozen?'🧊':ini(p.name);
    return `<div style="border:1.5px solid ${cardBorder};border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:7px;background:${cardBg}">
      <div style="display:flex;align-items:center;gap:7px">
        <div class="j-av" style="width:30px;height:30px;font-size:.7rem;flex-shrink:0;${avatarStyle}">${avatarContent}</div>
        <div style="flex:1;min-width:0">
          <div style="font-size:.8rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}${isFrozen?' <span style="font-size:.65rem;color:#0369a1;background:#e0f2fe;padding:1px 5px;border-radius:8px">frozen</span>':''}${isExiled?' <span style="font-size:.65rem;color:#991b1b;background:#fee2e2;padding:1px 5px;border-radius:8px">exiled</span>':''}</div>
          <div style="font-size:.7rem;color:var(--mid)">${p.score||0} pts${isSpeaking?' · 🎙️ speaking':''}</div>
        </div>
        <button class="btn btn-sm btn-kick-student" data-kick-pid="${p.id}" data-kick-name="${esc(p.name)}" style="padding:3px 8px;background:#fff1f2;color:#be123c;border-color:#fecdd3;font-size:.72rem;flex-shrink:0">✕</button>
      </div>
      <div style="display:flex;gap:5px">
        <button class="btn btn-sm td-mic-toggle" data-td-pid="${p.id}" style="flex:1;justify-content:center;font-size:.7rem;padding:4px 6px;${isSpeaking?'background:#e0e7ff;color:#4338ca;border-color:#a5b4fc':'background:var(--faint);color:var(--mid);border-color:var(--line)'}">
          🎙️ ${isSpeaking?'Mute':'Mic'}
        </button>
        <button class="btn btn-sm td-freeze-btn" data-freeze-pid="${p.id}" data-frozen="${isFrozen?'1':'0'}" style="flex:1;justify-content:center;font-size:.7rem;padding:4px 6px;${isFrozen?'background:#e0f2fe;color:#0369a1;border-color:#bae6fd':'background:var(--faint);color:var(--mid);border-color:var(--line)'}">
          🧊 ${isFrozen?'Unfreeze':'Freeze'}
        </button>
        <button class="btn btn-sm td-exile-btn" data-exile-pid="${p.id}" data-exiled="${isExiled?'1':'0'}" style="flex:1;justify-content:center;font-size:.7rem;padding:4px 6px;${isExiled?'background:#fee2e2;color:#991b1b;border-color:#fca5a5':'background:var(--faint);color:var(--mid);border-color:var(--line)'}">
          🚫 ${isExiled?'Unexile':'Exile'}
        </button>
      </div>
      <div style="display:flex;align-items:center;gap:4px">
        <span style="font-size:.68rem;color:var(--mid);white-space:nowrap">Score:</span>
        <button class="btn btn-ghost btn-sm td-adj-btn" data-adj-pid="${p.id}" data-adj-dir="-" style="padding:2px 8px;font-size:.85rem;font-weight:700;flex-shrink:0">−</button>
        <input type="number" class="form-input td-adj-val" data-adj-pid="${p.id}" value="1" min="1" max="99" style="width:46px;text-align:center;padding:3px 4px;font-size:.8rem;flex-shrink:0"/>
        <button class="btn btn-ghost btn-sm td-adj-btn" data-adj-pid="${p.id}" data-adj-dir="+" style="padding:2px 8px;font-size:.85rem;font-weight:700;flex-shrink:0">+</button>
      </div>
    </div>`;
  }).join('');

  return `<div id="teacher-dashboard" style="position:fixed;left:0;right:0;bottom:0;top:48px;background:var(--white);z-index:400;display:flex;flex-direction:column;overflow:hidden">
    <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:2px solid var(--line);background:var(--faint);flex-shrink:0">
      <span style="font-weight:700;font-size:.9rem">👩‍🏫 Teacher Dashboard <span style="font-weight:400;color:var(--mid);font-size:.78rem">${parts.length} student${parts.length!==1?'s':''}${frozen.size?' · ❄️ '+frozen.size+' frozen':''}${exiled.size?' · 🚫 '+exiled.size+' exiled':''}</span></span>
      <button class="btn btn-ghost btn-sm" id="btn-sched-close" style="padding:4px 10px">✕ Close</button>
    </div>
    <div style="flex:1;overflow-y:auto;padding:10px">
      ${parts.length
        ?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${cards}</div>`
        :`<div style="text-align:center;padding:40px 20px;color:var(--mid)"><div style="font-size:2rem;margin-bottom:8px">👥</div><div style="font-size:.85rem">No students connected yet</div></div>`}
    </div>
  </div>`;
}

/* ══════════════════════════════════════
   PLANNED TEST — HOST UI (TEST BOARD)
══════════════════════════════════════ */

/* Per-file question amounts: each source can carry its own `use` (random pick size; blank/0 = all) */
function tcSrcEff(src){ const n=(src.questions||[]).length; return (src.use>0&&src.use<n)?src.use:n; }
function tcTotals(){
  return { all:tcQSources.reduce((t,x)=>t+(x.questions||[]).length,0), eff:tcQSources.reduce((t,x)=>t+tcSrcEff(x),0) };
}
function tcTotalLineHTML(){
  const t=tcTotals(), n=tcQSources.length;
  return `<span style="font-size:.72rem;font-weight:700;color:#4338ca">${t.eff} total question${t.eff!==1?'s':''} across ${n} source${n!==1?'s':''}</span>`
    +(t.eff<t.all?`<span style="font-size:.7rem;color:var(--mid)">(of ${t.all} available)</span>`:'');
}
function tcPublishLabel(){
  const eff=tcTotals().eff, q=eff?`(${eff} question${eff!==1?'s':''})`:'';
  return tcMode==='test'?`\u{1F4E4} Publish Test ${q}`:tcMode==='preset-edit'?`\u{1F4BE} Save Preset Changes`:`\uFF0B Create Preset ${q}`;
}

function testBoardHTML(){
  if(!testBoardOpen && !tcBrowserOpen) return '';

  // ── Embedded GitHub browser mode ──────────────────────────────────────────
  // Rendered instead of the normal Create/History tabs so the host can pick
  // a source file without ever leaving the Test Board overlay.
  if(tcBrowserOpen) return tcGitHubBrowserHTML();

  // ── Create Test tab ───────────────────────────────────────────────────────
  function createTab(){
    const totalQs = tcQSources.reduce((s,src)=>s+src.questions.length,0);
    const hasSource = totalQs > 0;
    const effQs = tcTotals().eff;
    const canPublish = hasSource && tcTitle.trim();

    // Source list
    const srcList = tcQSources.length
      ? `<div style="display:flex;flex-direction:column;gap:6px;margin-bottom:8px">
          ${tcQSources.map((src,i)=>{
            const nq=src.questions.length;
            return `
            <div style="display:flex;align-items:center;gap:8px;border:1.5px solid #a5b4fc;border-radius:8px;padding:8px 10px;background:#ede9fe">
              <div style="flex:1;min-width:0">
                <div style="font-size:.78rem;font-weight:700;color:#4338ca;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(src.label||src.files?.join(', ')||'Source')}</div>
                <div style="font-size:.68rem;color:var(--mid)">Q${(src.start||0)+1} \u2013 Q${(src.start||0)+(src.count||nq)} \u00b7 ${nq} question${nq!==1?'s':''}</div>
              </div>
              <span style="display:inline-flex;align-items:center;gap:5px;font-size:.7rem;color:#4338ca;font-weight:600;flex-shrink:0">
                use
                <input class="tc-src-use" data-src-idx="${i}" type="number" min="1" max="${nq}" inputmode="numeric" value="${src.use>0&&src.use<nq?src.use:''}" placeholder="all" title="Randomly pick this many questions from this file. Blank = use all ${nq}." style="width:52px;padding:3px 5px;font-size:.75rem;border:1.5px solid #a5b4fc;border-radius:6px;background:#fff;color:#111;text-align:center"/>
              </span>
              <button class="btn btn-ghost btn-sm btn-tc-remove-src" data-src-idx="${i}" style="flex-shrink:0;padding:2px 7px;font-size:.7rem;color:#be123c;border-color:#fecdd3">\u2715</button>
            </div>`;}).join('')}
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:4px">
          <div id="tc-total-line" style="display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px">${tcTotalLineHTML()}</div>
          <button class="btn btn-ghost btn-sm" id="btn-tc-clear-src" style="font-size:.7rem;color:var(--mid);padding:2px 8px">Clear all</button>
        </div>
        ${tcQSources.some(x=>tcSrcEff(x)<x.questions.length)?`<div style="font-size:.7rem;color:#4338ca;margin-bottom:4px">\u{1F3B2} Files with an amount set will have that many random questions picked (not in order)</div>`:''}`
      : '';

    return `<div style="padding:14px;display:flex;flex-direction:column;gap:12px">
      <div>
        <label style="font-size:.75rem;font-weight:600;color:var(--mid);display:block;margin-bottom:4px">TEST TITLE *</label>
        <input class="form-input" id="tc-title" value="${esc(tcTitle)}" placeholder="e.g. Chapter 5 Biology Test" style="font-size:.85rem"/>
      </div>
      <div>
        <label style="font-size:.75rem;font-weight:600;color:var(--mid);display:block;margin-bottom:4px">SUBJECT</label>
        <input class="form-input" id="tc-subject" value="${esc(tcSubject)}" placeholder="e.g. Biology, Physics…" style="font-size:.85rem"/>
      </div>
      <div>
        <label style="font-size:.75rem;font-weight:600;color:var(--mid);display:block;margin-bottom:4px">TIMER</label>
        <div style="display:flex;gap:6px">
          ${['none','total','perQuestion'].map(t=>`<button class="btn btn-sm tc-timer-type" data-timer="${t}" style="flex:1;justify-content:center;font-size:.72rem;${tcTimerType===t?'background:#4338ca;color:#fff;border-color:#4338ca':'background:var(--faint)'}">
            ${t==='none'?'None':t==='total'?'Total':'Per Q'}
          </button>`).join('')}
        </div>
        ${tcTimerType!=='none'?`<div style="display:flex;align-items:center;gap:8px;margin-top:8px">
          <input class="form-input" type="number" id="tc-timer-val" value="${tcTimerValue||''}" min="1" max="9999" placeholder="${tcTimerType==='total'?'Minutes':'Seconds'}" style="font-size:.85rem;max-width:120px"/>
          <span style="font-size:.78rem;color:var(--mid)">${tcTimerType==='total'?'minutes total':'seconds per question'}</span>
        </div>`:''}
      </div>

      ${tcMode==='test'?`<div>
        <label style="font-size:.75rem;font-weight:600;color:var(--mid);display:block;margin-bottom:6px">AVAILABILITY WINDOW <span style="font-weight:400;text-transform:none">(optional)</span></label>
        <div style="display:flex;gap:8px">
          <div style="flex:1">
            <div style="font-size:.7rem;color:var(--mid);margin-bottom:3px">From</div>
            <input class="form-input" type="time" step="60" id="tc-avail-from" value="${esc(tcAvailFrom)}" style="font-size:.8rem"/>
          </div>
          <div style="flex:1">
            <div style="font-size:.7rem;color:var(--mid);margin-bottom:3px">To</div>
            <input class="form-input" type="time" step="60" id="tc-avail-to" value="${esc(tcAvailTo)}" style="font-size:.8rem"/>
          </div>
        </div>
        <div style="font-size:.7rem;color:var(--mid);margin-top:3px">Pick opening and closing time · leave blank to keep test open indefinitely</div>
      </div>`:''}

      <div>
        <label style="font-size:.75rem;font-weight:600;color:var(--mid);display:block;margin-bottom:6px">QUESTION SOURCES</label>
        ${srcList}
        <button class="btn btn-ghost btn-sm" id="btn-tc-load-src" style="width:100%;justify-content:center;padding:9px;border-style:dashed;font-size:.8rem">
          📂 ${hasSource?'Add another source from GitHub →':'Select from GitHub →'}
        </button>
      </div>

      <div>
        <label style="font-size:.75rem;font-weight:600;color:var(--mid);display:block;margin-bottom:6px">TAGS <span style="font-weight:400;text-transform:none">(who can see this ${tcMode==='test'?'test':'preset'})</span></label>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${TAG_LIST.map(t=>{ const on=tcTags.includes(t); return `<button class="btn btn-sm tc-tag-btn" data-tag="${t}" style="font-size:.78rem;font-weight:700;${on?'background:#f59e0b;border-color:#f59e0b;color:#1f1300':'background:var(--faint)'}">🎓 ${t}${on?' ✓':''}</button>`; }).join('')}
        </div>
        <div style="font-size:.7rem;color:var(--mid);margin-top:4px">${tcTags.length?'Visible only to students tagged '+tcTags.join(', ')+'.':'No tag selected — visible to every student.'}</div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border:1.5px solid var(--line);border-radius:8px;background:var(--faint)">
        <div>
          <div style="font-size:.8rem;font-weight:600">🔀 Randomize question order</div>
          <div style="font-size:.7rem;color:var(--mid)">${tcMode==='test'?'Shuffle all questions before publishing':'Shuffle questions fresh every time this preset is published'}</div>
        </div>
        <button id="btn-tc-randomize" style="width:44px;height:26px;border-radius:13px;border:2px solid ${tcRandomize?'#6366f1':'var(--line)'};background:${tcRandomize?'#6366f1':'var(--faint)'};cursor:pointer;position:relative;transition:background .15s,border-color .15s;flex-shrink:0">
          <div style="width:18px;height:18px;border-radius:9px;background:#fff;position:absolute;top:2px;transition:left .15s;left:${tcRandomize?'20px':'2px'};box-shadow:0 1px 3px rgba(0,0,0,.2)"></div>
        </button>
      </div>

      ${tcMsg?`<div class="notice ${tcMsg.startsWith('✓')?'n-good':'n-bad'}" style="font-size:.8rem">${esc(tcMsg)}</div>`:''}
      <button class="btn btn-dark btn-sm" id="btn-tc-publish" style="width:100%;justify-content:center;padding:10px;font-size:.85rem;font-weight:700" ${!canPublish?'disabled':''}>
        ${tcPublishLabel()}
      </button>
      ${tcMode!=='test'?`<button class="btn btn-ghost btn-sm" id="btn-pc-cancel" style="width:100%;justify-content:center;font-size:.78rem">Cancel</button>`:''}
    </div>`;
  }

  // ── Syllabus Test (host): daily window bar + preset list / create-edit form ─
  function windowBarHTML(){
    const win = sylWindow;
    const hasWindow = win && win.fromTime && win.toTime;
    if(sylWindowEditing){
      return `<div style="padding:12px 14px;border-bottom:1.5px solid var(--line);background:var(--faint)">
        <label style="font-size:.72rem;font-weight:700;color:var(--mid);display:block;margin-bottom:6px">DAILY AVAILABILITY WINDOW</label>
        <div style="display:flex;gap:8px;align-items:center">
          <input class="form-input" type="time" id="syl-win-from" value="${esc(sylWindowDraftFrom)}" style="font-size:.85rem;flex:1"/>
          <span style="color:var(--mid);font-size:.8rem">to</span>
          <input class="form-input" type="time" id="syl-win-to" value="${esc(sylWindowDraftTo)}" style="font-size:.85rem;flex:1"/>
        </div>
        <div style="font-size:.7rem;color:var(--mid);margin-top:4px">Applies every day — e.g. 7:00 PM to 12:00 AM.</div>
        ${sylWindowMsg?`<div class="notice ${sylWindowMsg.startsWith('✓')?'n-good':'n-bad'}" style="font-size:.78rem;margin-top:8px">${esc(sylWindowMsg)}</div>`:''}
        <div style="display:flex;gap:8px;margin-top:10px">
          <button class="btn btn-dark btn-sm" id="btn-syl-win-save" style="flex:1;justify-content:center">Save</button>
          <button class="btn btn-ghost btn-sm" id="btn-syl-win-cancel" style="flex:1;justify-content:center">Cancel</button>
        </div>
      </div>`;
    }
    return `<div style="padding:10px 14px;border-bottom:1.5px solid var(--line);background:var(--faint);display:flex;align-items:center;justify-content:space-between;gap:8px">
      <div>
        <div style="font-size:.68rem;font-weight:700;color:var(--mid)">🕒 DAILY WINDOW</div>
        <div style="font-size:.85rem;font-weight:700;margin-top:1px">${hasWindow?`${fmtTime12(win.fromTime)} – ${fmtTime12(win.toTime)}`:'Not set yet'}</div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
        <button class="btn btn-ghost btn-sm" id="btn-notif-open" style="position:relative;padding:6px 10px">
          🔔
          ${notifUnreadCount>0?`<span style="position:absolute;top:-6px;right:-6px;background:#dc2626;color:#fff;min-width:18px;height:18px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:.65rem;font-weight:800;padding:0 4px;box-shadow:0 1px 3px rgba(0,0,0,.3)">${notifUnreadCount>99?'99+':notifUnreadCount}</span>`:''}
        </button>
        ${partBtnHTML}
        <button class="btn btn-ghost btn-sm" id="btn-syl-win-edit">${hasWindow?'✏️ Edit':'+ Set window'}</button>
      </div>
    </div>`;
  }
  // ── Notifications panel (host) — students completing a Syllabus round, or
  //    asking to retake one. Filterable so the two kinds don't just pile up
  //    into one undifferentiated feed. ────────────────────────────────────────
  // Accept / Reject controls for a reattempt-request notification. Once the
  // host decides, the buttons are replaced by a status badge.
  function reattemptActionsHTML(n){
    const res = n.resolution || 'pending';
    if(res==='accepted') return '<div style="margin-top:8px;font-size:.74rem;font-weight:700;color:#15803d">✓ Accepted — student can retake the test</div>';
    if(res==='rejected') return '<div style="margin-top:8px;font-size:.74rem;font-weight:700;color:#b91c1c">✗ Rejected</div>';
    const busy = !!(typeof reattemptBusy!=='undefined' && reattemptBusy[n._id]);
    const err = (typeof reattemptErr!=='undefined' && reattemptErr[n._id]) || '';
    return `<div style="display:flex;gap:8px;margin-top:10px">
        <button class="btn btn-sm notif-reattempt-btn" data-notif-id="${n._id}" data-decision="accept" ${busy?'disabled':''} style="flex:1;justify-content:center;font-size:.76rem;background:#16a34a;border-color:#16a34a;color:#fff;${busy?'opacity:.6;':''}">✓ Accept</button>
        <button class="btn btn-sm notif-reattempt-btn" data-notif-id="${n._id}" data-decision="reject" ${busy?'disabled':''} style="flex:1;justify-content:center;font-size:.76rem;background:#fff;border-color:#fecaca;color:#b91c1c;${busy?'opacity:.6;':''}">✗ Reject</button>
      </div>${err?`<div class="notice n-bad" style="font-size:.72rem;margin-top:6px">${esc(err)}</div>`:''}`;
  }
  function notifPanelHTML(){
    if(!notifOpen) return '';
    const filters = [
      { id:'all', label:'All' },
      { id:'syllabus_attempt', label:'📝 Attempts' },
      { id:'reattempt_request', label:'🔄 Reattempts' },
    ];
    const list = notifications||[];
    return `<div style="position:absolute;inset:0;background:var(--white);z-index:20;display:flex;flex-direction:column">
      <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1.5px solid var(--line);background:var(--faint);flex-shrink:0">
        <span style="font-weight:700;font-size:.88rem">🔔 Notifications</span>
        <div style="display:flex;gap:8px">
          <button class="btn btn-ghost btn-sm" id="btn-notif-mark-all" style="font-size:.72rem">✓ Mark all read</button>
          <button class="btn btn-ghost btn-sm" id="btn-notif-close" style="font-size:.72rem">✕</button>
        </div>
      </div>
      <div style="display:flex;gap:6px;padding:10px 14px;border-bottom:1px solid var(--line);flex-shrink:0;overflow-x:auto">
        ${filters.map(f=>`<button class="btn btn-sm notif-filter-btn" data-filter="${f.id}" style="flex-shrink:0;padding:5px 12px;font-size:.74rem;${notifFilter===f.id?'background:#4338ca;border-color:#4338ca;color:#fff;':'background:var(--faint);color:var(--mid);'}">${f.label}</button>`).join('')}
      </div>
      <div style="flex:1;overflow-y:auto;padding:10px 14px">
        ${notifLoading?'<div style="padding:40px;text-align:center"><div class="spinner"></div></div>'
          :!list.length?`<div style="padding:40px;text-align:center;color:var(--mid)"><div style="font-size:2rem;margin-bottom:8px">📭</div><div style="font-size:.85rem">No notifications${notifFilter!=='all'?' of this type':''} yet.</div></div>`
          :list.map(n=>`
            <div class="notif-row" data-notif-id="${n._id}" style="border:1.5px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:8px;background:${n.read?'var(--white)':'#eef2ff'};position:relative">
              ${!n.read?'<span style="position:absolute;top:12px;right:12px;width:8px;height:8px;border-radius:4px;background:#4338ca"></span>':''}
              <div style="font-size:.68rem;font-weight:700;color:${n.type==='reattempt_request'?'#b45309':'#4338ca'};margin-bottom:3px">${n.type==='reattempt_request'?'🔄 REATTEMPT REQUEST':'📝 SYLLABUS ATTEMPT'}</div>
              <div style="font-size:.82rem;padding-right:16px">${esc(n.message||'')}</div>
              <div style="font-size:.7rem;color:var(--mid);margin-top:4px">${new Date(n.createdAt).toLocaleString('en',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</div>
              ${n.type==='reattempt_request'?reattemptActionsHTML(n):''}
            </div>`).join('')}
      </div>
    </div>`;
  }
  // ── Preset + folder list (host) ─────────────────────────────────────────────
  function sylLockBtnHTML(f){
    const l = !!f.locked;
    return `<button class="btn btn-sm btn-syl-folder-lock" data-folder-id="${f._id}" data-locked="${l?1:0}" title="${l?'Tap to unlock — students can open it again':'Tap to lock — students see it greyed out'}" style="flex-shrink:0;padding:5px 10px;font-size:.74rem;font-weight:700;${l?'background:#fee2e2;border-color:#fecaca;color:#b91c1c':'background:#dcfce7;border-color:#bbf7d0;color:#15803d'}">${l?'🔒 Locked':'🔓 Unlocked'}</button>`;
  }
  function sylPresetCardHTML(p){
    return `
      <div style="border:1.5px solid var(--line);border-radius:10px;padding:10px 12px;background:var(--white)">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
          <div style="flex:1;min-width:0">
            <div style="font-weight:700;font-size:.85rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.title)}</div>
            <div style="font-size:.7rem;color:var(--mid)">${p.subject?esc(p.subject)+' · ':''}${p.questionCount||0} question${p.questionCount!==1?'s':''}${p.publishedCount?` · Published ${p.publishedCount}×`:''} · ${(p.tags||[]).length?'🎓 '+p.tags.join(', '):'👥 everyone'}</div>
          </div>
          <button class="btn btn-dark btn-sm btn-syl-publish" data-preset-id="${p._id}" style="flex-shrink:0;padding:5px 12px;font-size:.76rem">📤 Publish</button>
        </div>
        ${sylManageMode?`<div style="display:flex;gap:8px;margin-top:8px">
          <button class="btn btn-ghost btn-sm btn-syl-edit-preset" data-preset-id="${p._id}" style="flex:1;justify-content:center;font-size:.75rem">✏️ Edit</button>
          <button class="btn btn-ghost btn-sm btn-syl-move-preset" data-preset-id="${p._id}" style="flex:1;justify-content:center;font-size:.75rem">📁 Move</button>
          <button class="btn btn-ghost btn-sm btn-syl-delete-preset" data-preset-id="${p._id}" style="flex:1;justify-content:center;font-size:.75rem;color:#be123c;border-color:#fecdd3">🗑 Delete</button>
        </div>`:''}
      </div>`;
  }
  function sylFolderCardHTML(f){
    const n = f.presetCount||0;
    return `
      <div style="border:1.5px solid ${f.locked?'#fecaca':'#a5b4fc'};border-radius:10px;padding:10px 12px;background:${f.locked?'#fef2f2':'#eef2ff'}">
        <div style="display:flex;align-items:center;gap:8px">
          <div class="syl-host-folder-open" data-folder-id="${f._id}" role="button" tabindex="0" style="flex:1;min-width:0;display:flex;align-items:center;gap:10px;cursor:pointer">
            <span style="font-size:1.4rem;line-height:1">📁</span>
            <div style="min-width:0;flex:1">
              <div style="font-weight:700;font-size:.85rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(f.name)}</div>
              <div style="font-size:.7rem;color:var(--mid)">${n} preset${n!==1?'s':''}</div>
            </div>
            <span style="color:var(--mid);font-size:1.2rem;line-height:1">›</span>
          </div>
          ${sylLockBtnHTML(f)}
        </div>
        ${sylManageMode?`<div style="display:flex;gap:8px;margin-top:8px">
          <button class="btn btn-ghost btn-sm btn-syl-folder-rename" data-folder-id="${f._id}" style="flex:1;justify-content:center;font-size:.75rem">✏️ Rename</button>
          <button class="btn btn-ghost btn-sm btn-syl-folder-delete" data-folder-id="${f._id}" style="flex:1;justify-content:center;font-size:.75rem;color:#be123c;border-color:#fecdd3">🗑 Delete</button>
        </div>`:''}
      </div>`;
  }
  // Bottom sheet: new folder / rename folder / move a preset.
  function sylSheetHTML(){
    if(!sylSheet) return '';
    const shell = inner => `<div style="position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;z-index:700;backdrop-filter:blur(3px)">
      <div style="background:var(--white);border-radius:20px 20px 0 0;width:100%;max-width:480px;padding:18px 20px 24px;animation:slideUp .22s ease;max-height:85vh;overflow-y:auto">
        <div style="width:36px;height:4px;background:var(--line);border-radius:2px;margin:0 auto 14px"></div>
        ${inner}
      </div></div>`;
    const msg = sylSheetMsg?`<div style="font-size:.78rem;color:#dc2626;margin-bottom:10px">${esc(sylSheetMsg)}</div>`:'';

    if(sylSheet.type==='new-folder' || sylSheet.type==='rename-folder'){
      const renaming = sylSheet.type==='rename-folder';
      const movingPreset = !renaming && sylSheet.presetId ? (presets||[]).find(x=>x._id===sylSheet.presetId) : null;
      return shell(`
        <div style="font-weight:700;font-size:1rem;margin-bottom:${movingPreset?'2':'14'}px">${renaming?'✏️ Rename Folder':'📁 New Folder'}</div>
        ${movingPreset?`<div style="font-size:.78rem;color:var(--mid);margin-bottom:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">“${esc(movingPreset.title)}” will be moved into it</div>`:''}
        <input class="form-input" id="syl-sheet-name" maxlength="60" value="${esc(sylSheetName)}" placeholder="e.g. Chapter 5 · Biology" style="font-size:.9rem;margin-bottom:10px"/>
        ${msg}
        <div style="display:flex;flex-direction:column;gap:8px">
          <button class="btn btn-dark btn-lg" id="btn-syl-sheet-save" style="justify-content:center" ${sylSheetBusy?'disabled':''}>${sylSheetBusy?'Saving…':(renaming?'💾 Save':'＋ Create Folder')}</button>
          <button class="btn btn-ghost btn-sm" id="btn-syl-sheet-cancel" style="justify-content:center">Cancel</button>
        </div>`);
    }

    // type === 'move'
    const preset = (presets||[]).find(x=>x._id===sylSheet.presetId) || {};
    const cur = preset.folderId || '';
    const dest = (id,label,icon)=>{
      const here = String(cur)===String(id);
      return `<button class="btn btn-ghost btn-sm btn-syl-move-dest" data-folder-id="${id}" ${here||sylSheetBusy?'disabled':''} style="width:100%;justify-content:flex-start;gap:10px;padding:11px 12px;font-size:.85rem;${here?'background:var(--faint);opacity:.7':''}">
        <span style="font-size:1.1rem">${icon}</span><span style="flex:1;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(label)}</span>${here?'<span style="font-size:.7rem;color:var(--mid)">current</span>':''}
      </button>`;
    };
    return shell(`
      <div style="font-weight:700;font-size:1rem;margin-bottom:2px">📁 Move to folder</div>
      <div style="font-size:.78rem;color:var(--mid);margin-bottom:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(preset.title||'')}</div>
      ${msg}
      <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px">
        ${dest('','No folder (top level)','🗂️')}
        ${sylFoldersHost.map(f=>dest(f._id,f.name+(f.locked?'  🔒':''),'📁')).join('')}
        <button class="btn btn-ghost btn-sm" id="btn-syl-move-newfolder" style="width:100%;justify-content:center;padding:10px;border-style:dashed;font-size:.8rem" ${sylSheetBusy?'disabled':''}>＋ New folder…</button>
      </div>
      <button class="btn btn-ghost btn-sm" id="btn-syl-sheet-cancel" style="width:100%;justify-content:center">Cancel</button>`);
  }
  function presetsListHTML(){
    if(presetsError) return `<div style="padding:40px;text-align:center;color:var(--mid)"><div style="font-size:.85rem;margin-bottom:12px">${esc(presetsError)}</div><button class="btn btn-dark btn-sm" id="btn-syl-retry-presets">Retry</button></div>`;
    if(!presets) return '<div style="padding:40px;text-align:center"><div class="spinner"></div></div>';

    const curFolder = sylHostFolderId ? sylFoldersHost.find(f=>f._id===sylHostFolderId) : null;
    const shown = presets.filter(p=>String(p.folderId||'')===String(curFolder?._id||''));
    const hasAnything = presets.length || sylFoldersHost.length;
    const msg = sylPresetMsg?`<div class="notice ${sylPresetMsg.startsWith('✓')?'n-good':'n-bad'}" style="font-size:.8rem;margin-top:10px">${esc(sylPresetMsg)}</div>`:'';

    // ── Inside a folder ──────────────────────────────────────────────────────
    if(curFolder){
      return `<div style="padding:12px">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
          <button class="btn btn-ghost btn-sm" id="btn-syl-host-folder-back" style="padding:4px 8px;flex-shrink:0">← All</button>
          <div style="flex:1;min-width:0;font-weight:700;font-size:.92rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">📁 ${esc(curFolder.name)}</div>
          ${sylLockBtnHTML(curFolder)}
        </div>
        ${curFolder.locked?`<div class="notice n-bad" style="font-size:.76rem;margin-bottom:10px">🔒 Locked — students still see this folder, but greyed out and closed, until you unlock it.</div>`:''}
        <button class="btn btn-ghost btn-sm" id="btn-syl-create-open" style="width:100%;justify-content:center;padding:9px;border-style:dashed;font-size:.8rem;margin-bottom:10px">＋ Create Preset in this folder</button>
        ${shown.length?`<div style="display:flex;justify-content:flex-end;margin-bottom:8px">
          <button class="btn btn-ghost btn-sm" id="btn-syl-manage-toggle" style="font-size:.75rem">${sylManageMode?'✓ Done':'✏️ Manage presets'}</button>
        </div>`:`<div style="padding:26px 10px;text-align:center;color:var(--mid)"><div style="font-size:2rem;margin-bottom:8px">📂</div><div style="font-size:.85rem">This folder is empty — create a preset here, or use Manage → Move to file one in.</div></div>`}
        <div style="display:flex;flex-direction:column;gap:8px">${shown.map(sylPresetCardHTML).join('')}</div>
        ${msg}
      </div>`;
    }

    // ── Top level ────────────────────────────────────────────────────────────
    return `<div style="padding:12px">
      <div style="display:flex;gap:8px;margin-bottom:10px">
        <button class="btn btn-ghost btn-sm" id="btn-syl-create-open" style="flex:1;justify-content:center;padding:9px;border-style:dashed;font-size:.8rem">＋ Create Preset</button>
        <button class="btn btn-ghost btn-sm" id="btn-syl-new-folder" style="flex:1;justify-content:center;padding:9px;border-style:dashed;font-size:.8rem">📁 New Folder</button>
      </div>
      ${hasAnything?`<div style="display:flex;justify-content:flex-end;margin-bottom:8px">
        <button class="btn btn-ghost btn-sm" id="btn-syl-manage-toggle" style="font-size:.75rem">${sylManageMode?'✓ Done':'✏️ Manage'}</button>
      </div>`:''}
      ${!hasAnything?`<div style="padding:30px 10px;text-align:center;color:var(--mid)"><div style="font-size:2rem;margin-bottom:8px">🗂️</div><div style="font-size:.85rem">No presets yet — create one to get started.</div></div>`:''}
      ${sylFoldersHost.length?`<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:${shown.length?'14':'0'}px">${sylFoldersHost.map(sylFolderCardHTML).join('')}</div>`:''}
      ${shown.length&&sylFoldersHost.length?`<div style="font-size:.68rem;font-weight:700;color:var(--mid);letter-spacing:.04em;margin-bottom:6px">UNFILED PRESETS</div>`:''}
      <div style="display:flex;flex-direction:column;gap:8px">${shown.map(sylPresetCardHTML).join('')}</div>
      ${msg}
    </div>`;
  }
  function syllabusSectionHTML(){
    if(tcMode!=='test'){ // preset-new or preset-edit → reuse the create/edit form
      return `<div>
        <div style="padding:8px 14px 0"><button class="btn btn-ghost btn-sm" id="btn-pc-back-list" style="padding:4px 8px">← Back to presets</button></div>
        ${createTab()}
      </div>`;
    }
    return `<div>${windowBarHTML()}${presetsListHTML()}${sylSheetHTML()}</div>`;
  }

  // ── Chooser: Regular Test / Syllabus Test ───────────────────────────────────
  function chooserHTML(){
    return `<div style="padding:20px 16px;display:flex;gap:14px">
      <button class="btn" id="btn-tb-open-regular" style="flex:1;aspect-ratio:1;flex-direction:column;justify-content:center;align-items:center;gap:6px;background:#9ca3af;color:#fff;border:none;border-radius:14px;font-size:1.05rem;font-weight:700">
        Regular<br/>Test
      </button>
      <button class="btn" id="btn-tb-open-syllabus" style="flex:1;aspect-ratio:1;flex-direction:column;justify-content:center;align-items:center;gap:6px;background:#4338ca;color:#fff;border:none;border-radius:14px;font-size:1.05rem;font-weight:700">
        Syllabus<br/>Test
      </button>
    </div>`;
  }

  // ── History tab ───────────────────────────────────────────────────────────
  function historyTab(){
    if(testAttemptDetail) return attemptDetailView();
    if(testViewId && testViewAttempts) return testLeaderboardView();
    if(testHistoryError) return `<div style="padding:40px;text-align:center;color:var(--mid)"><div style="font-size:2rem;margin-bottom:8px">⚠️</div><div style="font-size:.85rem;margin-bottom:12px">${esc(testHistoryError)}</div><button class="btn btn-dark btn-sm" id="btn-retry-history">Retry</button></div>`;
    if(!testHistory) return '<div style="padding:40px;text-align:center"><div class="spinner"></div></div>';
    if(!testHistory.length) return `<div style="padding:40px;text-align:center;color:var(--mid)"><div style="font-size:2rem;margin-bottom:8px">📋</div><div style="font-size:.85rem">No tests created yet.</div></div>`;
    return `<div style="padding:12px;display:flex;flex-direction:column;gap:8px">` +
      testHistory.map(t=>`<div style="border:1.5px solid var(--line);border-radius:10px;padding:12px;background:var(--white)">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:6px">
          <div>
            <div style="font-weight:700;font-size:.88rem">${esc(t.title)}</div>
            ${t.subject?`<div style="font-size:.72rem;color:var(--mid)">${esc(t.subject)}</div>`:''}
          </div>
          <span style="font-size:.65rem;padding:2px 7px;border-radius:10px;font-weight:600;flex-shrink:0;background:${t.status==='active'?'#dcfce7':'#f3f4f6'};color:${t.status==='active'?'#166534':'var(--mid)'}">
            ${t.status==='active'?'Active':'Closed'}
          </span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">
          <span style="font-size:.7rem;background:#fef3c7;padding:2px 7px;border-radius:12px;color:#92400e;font-weight:600">${(t.tags||[]).length?'🎓 '+t.tags.join(', '):'👥 everyone'}</span>
          ${t.timerType!=='none'?`<span style="font-size:.7rem;background:var(--faint);padding:2px 7px;border-radius:12px;color:var(--mid)">⏱ ${t.timerType==='total'?Math.round((t.timerValue||0)/60)+' min':t.timerValue+'s/Q'}</span>`:''}
          ${t.availFrom?`<span style="font-size:.7rem;background:#eef2ff;padding:2px 7px;border-radius:12px;color:#4338ca">🕒 Opens ${new Date(t.availFrom).toLocaleString('en',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</span>`:''}
          ${t.availTo?`<span style="font-size:.7rem;background:#fef2f2;padding:2px 7px;border-radius:12px;color:#b91c1c">🔒 Closes ${new Date(t.availTo).toLocaleString('en',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</span>`:''}
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="btn btn-dark btn-sm tb-view-btn" data-test-id="${t._id}" style="flex:1;min-width:110px;justify-content:center;font-size:.75rem">📊 View Results</button>
          <button class="btn btn-ghost btn-sm tb-resched-btn" data-test-id="${t._id}" data-from="${t.availFrom||''}" data-to="${t.availTo||''}" style="font-size:.75rem">🕒 Reschedule</button>
          <button class="btn btn-ghost btn-sm tb-toggle-btn" data-test-id="${t._id}" data-status="${t.status}" style="font-size:.75rem">${t.status==='active'?'Close':'Reopen'}</button>
          <button class="btn btn-ghost btn-sm tb-del-btn" data-test-id="${t._id}" style="font-size:.75rem;color:#be123c;border-color:#fecdd3">🗑</button>
        </div>
      </div>`).join('') + '</div>';
  }

  // ── Reschedule modal (edit availFrom/availTo on an already-published test) ─
  function rescheduleOverlayHTML(){
    if(!testRescheduleId) return '';
    const t = testHistory?.find(x=>x._id===testRescheduleId)||{};
    return `<div style="position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;z-index:700;backdrop-filter:blur(3px)">
      <div style="background:var(--white);border-radius:20px 20px 0 0;width:100%;max-width:480px;padding:18px 20px 24px;animation:slideUp .22s ease">
        <div style="width:36px;height:4px;background:var(--line);border-radius:2px;margin:0 auto 14px"></div>
        <div style="font-weight:700;font-size:1rem;margin-bottom:2px">🕒 Reschedule Test</div>
        <div style="font-size:.78rem;color:var(--mid);margin-bottom:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.title||'')}</div>
        <div style="display:flex;gap:8px;margin-bottom:6px">
          <div style="flex:1">
            <div style="font-size:.7rem;color:var(--mid);margin-bottom:3px">Opens</div>
            <input class="form-input" type="time" step="60" id="tr-avail-from" value="${esc(testRescheduleFrom)}" style="font-size:.8rem"/>
          </div>
          <div style="flex:1">
            <div style="font-size:.7rem;color:var(--mid);margin-bottom:3px">Closes</div>
            <input class="form-input" type="time" step="60" id="tr-avail-to" value="${esc(testRescheduleTo)}" style="font-size:.8rem"/>
          </div>
        </div>
        <div style="font-size:.7rem;color:var(--mid);margin-bottom:12px">Leave a field blank to keep the test open on that side indefinitely</div>
        ${testRescheduleMsg?`<div style="font-size:.78rem;color:${testRescheduleMsg.startsWith('✓')?'#16a34a':'#dc2626'};margin-bottom:10px">${esc(testRescheduleMsg)}</div>`:''}
        <div style="display:flex;flex-direction:column;gap:8px">
          <button class="btn btn-good btn-lg" id="btn-tr-save" style="justify-content:center" ${testRescheduleBusy?'disabled':''}>${testRescheduleBusy?'Saving…':'✓ Save New Schedule'}</button>
          <button class="btn btn-ghost btn-sm" id="btn-tr-cancel" style="justify-content:center">Cancel</button>
        </div>
      </div>
    </div>`;
  }

  // ── Test leaderboard (attempts list) ──────────────────────────────────────
  function testLeaderboardView(){
    const test = testHistory?.find(t=>t._id===testViewId)||{};
    const attempts = testViewAttempts||[];
    const rows = attempts.length ? attempts.map((a,i)=>{
      const medals=['🥇','🥈','🥉'];
      const total=(a.correct||0)+(a.incorrect||0)+(a.skipped||0);
      return `<div style="display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid var(--line);cursor:pointer" class="tb-attempt-row" data-attempt-id="${a._id}">
        <div style="min-width:24px;text-align:center;font-size:.82rem">${medals[i]||('#'+(i+1))}</div>
        <div class="j-av" style="width:28px;height:28px;font-size:.68rem;flex-shrink:0">${(a.userName||'?').slice(0,2).toUpperCase()}</div>
        <div style="flex:1;min-width:0">
          <div style="font-weight:600;font-size:.82rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(a.userName||'Anonymous')}</div>
          <div style="font-size:.7rem;color:var(--mid)">${a.correct||0}✓ ${a.incorrect||0}✗ ${a.skipped||0}—</div>
        </div>
        <div style="font-weight:700;font-size:.88rem">${a.score||0}<span style="font-size:.7rem;font-weight:400;color:var(--mid)">/${total}</span></div>
        <span style="color:var(--mid);font-size:.8rem">›</span>
      </div>`;
    }).join('') : '<div style="padding:30px;text-align:center;color:var(--mid);font-size:.83rem">No attempts yet.</div>';

    return `<div style="display:flex;flex-direction:column;height:100%">
      <div style="padding:10px 12px;border-bottom:1.5px solid var(--line);background:var(--faint);display:flex;align-items:center;gap:8px;flex-shrink:0">
        <button class="btn btn-ghost btn-sm" id="btn-tb-back-list" style="padding:4px 8px">← Back</button>
        <div style="flex:1;min-width:0">
          <div style="font-weight:700;font-size:.82rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(test.title||'Test')}</div>
          <div style="font-size:.7rem;color:var(--mid)">${attempts.length} attempt${attempts.length!==1?'s':''}</div>
        </div>
        <button class="btn btn-dark btn-sm" id="btn-tb-lb-export" ${attempts.length?'':'disabled'} style="padding:5px 10px;font-size:.72rem;flex-shrink:0">📸 Screenshot</button>
      </div>
      <div style="flex:1;overflow-y:auto">${rows}</div>
    </div>`;
  }

  // ── Per-student attempt detail ─────────────────────────────────────────────
  function attemptDetailView(){
    const { attempt, questions } = testAttemptDetail;
    const rows = questions.map((q,i)=>{
      const ans = attempt.answers[i];
      const isNull = ans===null||ans===undefined;
      const cor = q.correct;
      let status, color;
      if(isNull){ status='Skipped'; color='#9ca3af'; }
      else if(ans===cor){ status='Correct ✓'; color='#16a34a'; }
      else { status='Wrong ✗'; color='#dc2626'; }
      return `<div style="padding:12px;border-bottom:1px solid var(--line)">
        <div style="font-size:.78rem;font-weight:600;color:${color};margin-bottom:6px">Q${i+1} — ${status}</div>
        <div style="font-size:.82rem;margin-bottom:8px;line-height:1.4">${renderMath(q.text)}</div>
        <div style="display:flex;flex-direction:column;gap:4px">
          ${q.options.map((o,oi)=>{
            let bg='var(--faint)', fw='400', border='var(--line)';
            if(oi===cor){ bg='#dcfce7'; fw='600'; border='#86efac'; }
            if(!isNull&&oi===ans&&ans!==cor){ bg='#fee2e2'; fw='600'; border='#fca5a5'; }
            return `<div style="font-size:.78rem;padding:5px 8px;border-radius:6px;background:${bg};font-weight:${fw};border:1px solid ${border}">${'ABCD'[oi]}) ${renderMath(o)}</div>`;
          }).join('')}
        </div>
        ${!isNull&&ans!==cor?`<div style="margin-top:6px;font-size:.72rem;color:#16a34a">✓ Correct: ${esc(q.options[cor])}</div>`:''}
      </div>`;
    }).join('');

    return `<div style="display:flex;flex-direction:column;height:100%">
      <div style="padding:10px 12px;border-bottom:1.5px solid var(--line);background:var(--faint);display:flex;align-items:center;gap:8px;flex-shrink:0">
        <button class="btn btn-ghost btn-sm" id="btn-tb-back-attempts" style="padding:4px 8px">← Back</button>
        <div style="flex:1;min-width:0">
          <div style="font-weight:700;font-size:.82rem">${esc(attempt.userName||'Student')}</div>
          <div style="font-size:.7rem;color:var(--mid)">${attempt.correct||0}✓ ${attempt.incorrect||0}✗ ${attempt.skipped||0} skipped</div>
        </div>
      </div>
      <div style="flex:1;overflow-y:auto">${rows}</div>
    </div>`;
  }

  // ── 👥 Tag participation panel — who of the chosen tag took a test today ──
  function fmtAttemptLine(a){
    return `${esc(a.testTitle)} · ${a.completed?`${a.score}/${a.total}`:'in progress'}`;
  }
  function partPanelHTML(){
    if(!partOpen) return '';
    const sec = partSection();
    const secLabel = sec==='syllabus' ? 'Syllabus' : 'Regular';
    const head = (title, backBtn) => `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;border-bottom:1.5px solid var(--line);background:var(--faint);flex-shrink:0">
        <div style="display:flex;align-items:center;gap:8px;min-width:0">${backBtn||''}<span style="font-weight:700;font-size:.88rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${title}</span></div>
        <div style="display:flex;gap:6px;flex-shrink:0">
          ${backBtn?'':'<button class="btn btn-ghost btn-sm" id="btn-part-refresh" style="font-size:.72rem">↻</button>'}
          <button class="btn btn-ghost btn-sm" id="btn-part-close" style="font-size:.72rem">✕ Close</button>
        </div>
      </div>`;
    // ── one student's overall history ──
    if(partStudent){
      const h = partHistory;
      const done = (h||[]).filter(a=>a.completed);
      const avg = done.length ? Math.round(done.reduce((s,a)=>s+(a.total?a.score/a.total*100:0),0)/done.length) : null;
      const days = new Set((h||[]).map(a=>new Date(a.at).toDateString())).size;
      const rows = h===null ? '<div style="padding:40px;text-align:center"><div class="spinner"></div></div>'
        : !h.length ? '<div style="padding:40px;text-align:center;color:var(--mid);font-size:.85rem">No test participation yet.</div>'
        : h.map(a=>`<div style="border:1.5px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:8px;background:var(--white)">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">
              <div style="min-width:0">
                <div style="font-weight:700;font-size:.82rem">${esc(a.testTitle)}</div>
                <div style="font-size:.68rem;color:var(--mid);margin-top:2px">${new Date(a.at).toLocaleString('en',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
                  · <span style="font-weight:700;color:${a.type==='syllabus'?'#4338ca':'#0f766e'}">${a.type==='syllabus'?'Syllabus':'Regular'}</span>${a.archived?' · retaken':''}</div>
              </div>
              <div style="text-align:right;flex-shrink:0">
                ${a.completed?`<div style="font-weight:700;font-size:.9rem">${a.score}<span style="font-size:.7rem;font-weight:400;color:var(--mid)">/${a.total}</span></div>
                <div style="font-size:.66rem;color:var(--mid)">${a.correct}✓ ${a.incorrect}✗ ${a.skipped} skip</div>`
                :'<span style="font-size:.68rem;font-weight:700;color:#b45309;background:#fef3c7;padding:2px 7px;border-radius:10px">in progress</span>'}
              </div>
            </div>
          </div>`).join('');
      return `<div style="position:absolute;inset:0;background:var(--white);z-index:30;display:flex;flex-direction:column">
        ${head('👤 '+esc(partStudent.name),'<button class="btn btn-ghost btn-sm" id="btn-part-back" style="padding:4px 8px">←</button>')}
        ${h&&h.length?`<div style="display:flex;gap:8px;padding:10px 14px;border-bottom:1px solid var(--line);flex-shrink:0">
          <div style="flex:1;text-align:center;background:var(--faint);border-radius:8px;padding:6px"><div style="font-weight:800">${h.length}</div><div style="font-size:.66rem;color:var(--mid)">attempts</div></div>
          <div style="flex:1;text-align:center;background:var(--faint);border-radius:8px;padding:6px"><div style="font-weight:800">${days}</div><div style="font-size:.66rem;color:var(--mid)">active days</div></div>
          <div style="flex:1;text-align:center;background:var(--faint);border-radius:8px;padding:6px"><div style="font-weight:800">${avg===null?'–':avg+'%'}</div><div style="font-size:.66rem;color:var(--mid)">avg score</div></div>
        </div>`:''}
        <div style="flex:1;overflow-y:auto;padding:10px 14px">${rows}</div>
      </div>`;
    }
    // ── tag window: participated today / didn't ──
    const d = partData;
    const studentRow = (s, p) => `<div class="part-row" data-sid="${s.id}" data-sname="${esc(s.name)}" style="display:flex;align-items:center;justify-content:space-between;gap:8px;border:1.5px solid var(--line);border-radius:10px;padding:9px 12px;margin-bottom:6px;cursor:pointer;background:var(--white)">
        <div style="min-width:0;flex:1">
          <div style="font-weight:700;font-size:.82rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(s.name)}${s.username?` <span style="font-weight:400;color:var(--mid);font-size:.7rem">@${esc(s.username)}</span>`:''}</div>
          ${p?`<div style="font-size:.7rem;color:var(--mid);margin-top:2px">${s.attempts.map(fmtAttemptLine).join('<br>')}</div>`:''}
        </div>
        <span style="color:var(--mid);font-size:.8rem">›</span>
      </div>`;
    const body = partLoading ? '<div style="padding:40px;text-align:center"><div class="spinner"></div></div>'
      : partErr ? `<div style="padding:30px;text-align:center;color:#b91c1c;font-size:.85rem">${esc(partErr)}</div>`
      : !d ? ''
      : `<div style="font-size:.74rem;font-weight:700;color:#15803d;margin-bottom:6px">✅ PARTICIPATED · LAST 18 HOURS (${d.participated.length})</div>
        ${d.participated.length?d.participated.map(s=>studentRow(s,true)).join(''):'<div style="font-size:.78rem;color:var(--mid);padding:4px 0 10px">Nobody yet.</div>'}
        <div style="font-size:.74rem;font-weight:700;color:#b91c1c;margin:12px 0 6px">⏳ DIDN'T PARTICIPATE (${d.notParticipated.length})</div>
        ${d.notParticipated.length?d.notParticipated.map(s=>studentRow(s,false)).join(''):'<div style="font-size:.78rem;color:var(--mid);padding:4px 0">Everyone participated 🎉</div>'}`;
    return `<div style="position:absolute;inset:0;background:var(--white);z-index:30;display:flex;flex-direction:column">
      ${head('👥 '+secLabel+' participation')}
      <div style="display:flex;gap:6px;padding:10px 14px;border-bottom:1px solid var(--line);flex-shrink:0;overflow-x:auto;align-items:center">
        ${TAG_LIST.map(t=>`<button class="btn btn-sm part-tag-btn" data-tag="${t}" style="flex-shrink:0;padding:5px 12px;font-size:.76rem;font-weight:700;${partTag===t?'background:#f59e0b;border-color:#f59e0b;color:#1f1300':'background:var(--faint);color:var(--mid)'}">🎓 ${t}</button>`).join('')}
        <span style="font-size:.7rem;color:var(--mid);margin-left:auto;flex-shrink:0">Tap a student for history</span>
      </div>
      <div style="flex:1;overflow-y:auto;padding:10px 14px">${body}</div>
    </div>`;
  }
  const partBtnHTML = `<button class="btn btn-ghost btn-sm" id="btn-part-open" title="Tag participation" style="padding:6px 10px">👥</button>`;

  return `<div id="test-board-overlay" style="position:fixed;inset:0;background:var(--white);z-index:500;display:flex;flex-direction:column;overflow:hidden">
    <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:2px solid var(--line);background:var(--faint);flex-shrink:0">
      <span style="font-weight:700;font-size:.95rem;display:flex;align-items:center;gap:8px">
        📋 Test Board${tbSection==='regular'?' — Regular':tbSection==='syllabus'?' — Syllabus':''}
      </span>
      <div style="display:flex;align-items:center;gap:8px">
        ${tbSection==='regular'?partBtnHTML:''}
        <button class="btn btn-ghost btn-sm" id="btn-test-board-close">✕ Close</button>
      </div>
    </div>
    ${tbSection==='regular'?`<div style="display:flex;border-bottom:1.5px solid var(--line);flex-shrink:0">
      <button class="btn" id="btn-tb-tab-create" style="flex:1;border:none;border-radius:0;padding:10px;font-size:.82rem;font-weight:600;border-bottom:3px solid ${testBoardTab==='create'?'#6366f1':'transparent'};color:${testBoardTab==='create'?'#4338ca':'var(--mid)'}">✏️ Create Test</button>
      <button class="btn" id="btn-tb-tab-history" style="flex:1;border:none;border-radius:0;padding:10px;font-size:.82rem;font-weight:600;border-bottom:3px solid ${testBoardTab==='history'?'#6366f1':'transparent'};color:${testBoardTab==='history'?'#4338ca':'var(--mid)'}">📚 History</button>
    </div>`:''}
    <div style="flex:1;overflow-y:auto;position:relative;${tbSection==='regular'&&testBoardTab==='history'&&(testViewId||testAttemptDetail)?'overflow:hidden;display:flex;flex-direction:column':''}">
      ${tbSection==='chooser' ? chooserHTML()
        : tbSection==='syllabus' ? syllabusSectionHTML()
        : (testBoardTab==='create' ? createTab() : historyTab())}
      ${tbSection==='regular' ? rescheduleOverlayHTML() : ''}
      ${tbSection==='syllabus' ? notifPanelHTML() : ''}
    </div>
    ${partPanelHTML()}
  </div>`;
}

/* ══════════════════════════════════════
   EMBEDDED GITHUB BROWSER (TEST BOARD)
   Self-contained — never closes the Test Board overlay or calls render()
   from the home-page context.
══════════════════════════════════════ */
function tcGitHubBrowserHTML(){
  const inSubj = tcBrowserSubj !== null;

  function bodyHTML(){
    if(tcBrowserAdding){
      return `<div style="padding:56px 20px;display:flex;flex-direction:column;align-items:center;gap:12px;color:var(--mid)">
        <div class="spinner"></div>
        <span style="font-size:.84rem">Adding ${tcBrowserSelCount()} file${tcBrowserSelCount()!==1?'s':''}…</span>
      </div>`;
    }
    if(tcBrowserLoading){
      return `<div style="padding:56px 20px;display:flex;flex-direction:column;align-items:center;gap:12px;color:var(--mid)">
        <div class="spinner"></div>
        <span style="font-size:.84rem">Loading subjects…</span>
      </div>`;
    }
    if(tcBrowserErr){
      return `<div style="padding:40px 20px;display:flex;flex-direction:column;align-items:center;gap:10px;color:var(--mid);text-align:center">
        <div style="font-size:2rem">⚠️</div>
        <span style="font-size:.83rem">${esc(tcBrowserErr)}</span>
        <button class="btn btn-dark btn-sm" id="btn-tc-browser-retry" style="margin-top:4px">Try again</button>
      </div>`;
    }
    if(!inSubj){
      if(!subjects.length){
        return `<div style="padding:48px 20px;display:flex;flex-direction:column;align-items:center;gap:8px;color:var(--mid)">
          <div style="font-size:2rem">📁</div>
          <span style="font-size:.83rem">No subject folders found.</span>
        </div>`;
      }
      return `<div class="folder-grid" style="padding:12px">`
        + subjects.map(s=>`
          <div class="folder-card${tcBrowserSelCountIn(s.name)?' has-sel':''}" data-tc-subj="${esc(s.name)}" tabindex="0" role="button" aria-label="${esc(s.name)}">
            ${tcBrowserSelCountIn(s.name)?`<span class="fc-badge">${tcBrowserSelCountIn(s.name)}</span>`:''}
            <div class="fc-icon">📁</div>
            <div class="fc-name">${esc(s.name)}</div>
          </div>`).join('')
        + `</div>`;
    }
    if(tcBrowserFiles === null){
      return `<div style="padding:56px 20px;display:flex;flex-direction:column;align-items:center;gap:12px;color:var(--mid)">
        <div class="spinner"></div>
        <span style="font-size:.84rem">Loading files…</span>
      </div>`;
    }
    if(!tcBrowserFiles.length){
      return `<div style="padding:40px 20px;display:flex;flex-direction:column;align-items:center;gap:8px;color:var(--mid)">
        <div style="font-size:2rem">📄</div>
        <span style="font-size:.83rem">No .txt files in this folder.</span>
      </div>`;
    }
    return `<div style="padding:10px;display:flex;flex-direction:column;gap:6px">`
      + tcBrowserFiles.map(f=>{
          const checked=!!tcBrowserSel[f.path];
          const nm=f.name.replace(/\.txt$/i,'');
          return `<label class="tc-file-row${checked?' tc-checked':''}"
             style="display:flex;align-items:center;gap:12px;padding:13px 14px;border:1.5px solid ${checked?'#6366f1':'var(--line)'};border-radius:10px;background:${checked?'#ede9fe':'var(--white)'};cursor:pointer;user-select:none">
          <input type="checkbox" class="tc-file-chk" data-tc-file="${esc(f.path)}" data-tc-fname="${esc(f.name)}" ${checked?'checked':''}
                 style="width:20px;height:20px;flex-shrink:0;accent-color:#4338ca;cursor:pointer;margin:0"/>
          <span style="flex:1;font-size:.88rem;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(nm)}</span>
        </label>`;
        }).join('')
      + `</div>`;
  }

  const breadcrumb = inSubj
    ? `<div style="display:flex;align-items:center;gap:8px;padding:7px 14px;border-bottom:1px solid var(--line);background:var(--faint);flex-shrink:0;font-size:.78rem;color:var(--mid)">
        <button class="btn btn-ghost btn-sm" id="btn-tc-browser-back" style="padding:3px 8px;font-size:.75rem">← Back</button>
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">📁 ${esc(tcBrowserSubj)}</span>
      </div>`
    : '';

  return `<div id="test-board-overlay" style="position:fixed;inset:0;background:var(--white);z-index:500;display:flex;flex-direction:column;overflow:hidden">
    <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:2px solid var(--line);background:var(--faint);flex-shrink:0">
      <div style="display:flex;align-items:center;gap:8px">
        ${!inSubj
          ? `<button class="btn btn-ghost btn-sm" id="btn-tc-browser-back" style="padding:3px 8px;font-size:.75rem">← Back</button>`
          : ''}
        <span style="font-weight:700;font-size:.95rem;white-space:nowrap">📂 Select from GitHub</span>
      </div>
      <div style="display:flex;align-items:center;gap:6px;flex-shrink:0">
        <button class="btn btn-ghost btn-sm" id="btn-tc-browser-close" ${tcBrowserAdding?'disabled':''}>Cancel</button>
        <button class="btn btn-dark btn-sm" id="btn-tc-browser-add" ${(!tcBrowserSelCount()||tcBrowserAdding)?'disabled':''}>Add${tcBrowserSelCount()?` (${tcBrowserSelCount()})`:''}</button>
      </div>
    </div>
    ${breadcrumb}
    <div style="flex:1;overflow-y:auto">${bodyHTML()}</div>
  </div>`;
}

function standingsOverlayHTML(){
  if(!showStandingsOverlay) return '';
  const snaps  = S.sessionSnapshots || [];
  const gcores = S.gameScores || [];       // [{id,name,total}] cumulative
  const parts  = S.participants || [];
  const medals = ['🥇','🥈','🥉'];

  // Build a master list of all known students (union of all sessions + current)
  const nameMap = {};
  snaps.forEach(sn => sn.scores.forEach(s => { nameMap[s.id] = s.name; }));
  parts.forEach(p => { nameMap[p.id] = p.name; });
  gcores.forEach(g => { nameMap[g.id] = g.name; });

  // For cumulative total use gameScores (already banked past sessions)
  // Add current live session scores on top
  const liveScoreMap = {};
  parts.forEach(p => { liveScoreMap[p.id] = p.score || 0; });

  const totalMap = {};
  gcores.forEach(g => { totalMap[g.id] = (g.total || 0); });
  // Add current session live scores (not yet banked)
  parts.forEach(p => { totalMap[p.id] = (totalMap[p.id]||0) + (p.score||0); });

  // Sort students by grand total descending
  const allIds = Object.keys(nameMap);
  allIds.sort((a,b)=>(totalMap[b]||0)-(totalMap[a]||0));

  const numSessions = snaps.length;
  const currentSessionNum = numSessions + 1;
  const hasCurrentSession = parts.length > 0;

  if(allIds.length === 0){
    return `<div class="standings-overlay">
      <div class="standings-overlay-head">
        <span style="font-weight:700;font-size:.95rem">📊 Current Standings</span>
        <button class="btn btn-ghost btn-sm" id="btn-standings-close">✕ Close</button>
      </div>
      <div style="padding:40px;text-align:center;color:var(--mid)">No data yet</div>
    </div>`;
  }

  // Header row: Name | S1 | S2 | … | Current | Total
  let thCells = `<th>Student</th>`;
  snaps.forEach((sn,i) => { thCells += `<th>${i+1}</th>`; });
  if(hasCurrentSession){ thCells += `<th>${currentSessionNum}</th>`; }
  thCells += `<th class="total-col">∑</th>`;

  // Data rows
  const rows = allIds.map((id,i) => {
    const name = nameMap[id] || '—';
    let tds = `<td><span style="min-width:20px;display:inline-block;text-align:center;font-size:.72rem;color:var(--mid)">${medals[i]||'#'+(i+1)}</span> ${esc(name)}</td>`;
    snaps.forEach(sn => {
      const entry = sn.scores.find(s=>s.id===id);
      const pts = entry ? entry.score : null;
      tds += pts===null
        ? `<td class="zero">—</td>`
        : `<td>${pts}</td>`;
    });
    if(hasCurrentSession){
      const pts = liveScoreMap[id];
      tds += pts===undefined
        ? `<td class="zero">—</td>`
        : `<td>${pts}</td>`;
    }
    const grand = totalMap[id] || 0;
    tds += `<td class="total-col">${grand}</td>`;
    return `<tr>${tds}</tr>`;
  }).join('');

  // Session separator legend below table
  const sessionCount = numSessions + (hasCurrentSession?1:0);

  return `<div class="standings-overlay">
    <div class="standings-overlay-head">
      <div>
        <span style="font-weight:700;font-size:.95rem">📊 Current Standings</span>
        <span style="margin-left:10px;font-size:.75rem;color:var(--mid)">${allIds.length} students · ${sessionCount} session${sessionCount!==1?'s':''}</span>
      </div>
      <button class="btn btn-ghost btn-sm" id="btn-standings-close">✕ Close</button>
    </div>
    <div class="standings-overlay-body">
      <table class="standings-tbl">
        <thead><tr>${thCells}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </div>`;
}


function manageOverlayHTML(){
  if(!folderManageSubject) return '';
  // Set manageFolder to match overlay subject so existing editor logic works
  const fName=folderManageSubject;

  // File list
  const fileRows=manageFolderFiles.length
    ?manageFolderFiles.map(f=>`
      <div class="mfile-row${manageFile===f.name?' editing':''}">
        <span style="flex:1;font-size:.8rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:${manageFile===f.name?'var(--accent)':'var(--ink)'};font-weight:${manageFile===f.name?'600':'400'}">${esc(f.name)}</span>
        <button class="btn btn-ghost btn-sm" style="padding:2px 9px;font-size:.7rem;flex-shrink:0;${manageFile===f.name?'background:#e0edff;border-color:var(--accent);color:var(--accent)':''}" data-file-edit="${esc(f.name)}">${manageFile===f.name?'✎ Editing':'Edit'}</button>
        <button class="btn btn-sm" style="padding:2px 7px;flex-shrink:0;background:#fff1f2;border-color:#fecdd3;color:#be123c;font-size:.68rem" data-file-del="${esc(f.name)}" title="Delete">✕</button>
      </div>`).join('')
    :(manageFolderFiles.length===0&&manageFile===null
      ?`<div style="padding:12px;text-align:center;color:var(--mid);font-size:.78rem;background:var(--faint);border-radius:7px">No .txt files yet — create one below</div>`
      :'');

  // Inline editor (when a file is open)
  const editorBlock=manageEditMode?`
    <div style="border:1.5px solid var(--ink);border-radius:9px;overflow:hidden;display:flex;flex-direction:column;">
      <div style="display:flex;align-items:center;gap:6px;padding:7px 10px;background:var(--ink);color:#fff;flex-shrink:0">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        <span style="font-size:.75rem;font-weight:600;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
          ${esc(fName)} / ${manageEditMode==='new'
            ?`<input id="new-file-name-editor" placeholder="chapter1.txt" maxlength="60"
                style="background:rgba(255,255,255,.18);border:none;border-bottom:1px solid rgba(255,255,255,.5);color:#fff;font-size:.75rem;font-weight:600;padding:1px 5px;outline:none;width:120px;border-radius:3px"
                value="${esc(manageNewFileName)}"/>`
            :`<span style="opacity:.85">${esc(manageFile||'')}</span>`}
        </span>
        <button id="btn-editor-fullscreen" style="background:none;border:1px solid rgba(255,255,255,.3);color:#fff;padding:2px 7px;border-radius:4px;cursor:pointer;font-size:.68rem" title="${editorFullscreen?'Exit fullscreen':'Fullscreen'}">
          ${editorFullscreen
            ?`<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>`
            :`<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`}
        </button>
        <button id="btn-close-editor" style="background:none;border:1px solid rgba(255,255,255,.3);color:#fff;padding:2px 7px;border-radius:4px;cursor:pointer;font-size:.68rem">✕</button>
      </div>
      <div style="padding:3px 10px;background:#fafaf9;border-bottom:1px solid var(--line);font-size:.63rem;color:var(--mid);flex-shrink:0">
        <strong style="color:var(--ink)">Format:</strong> Question · <code style="background:#eee;padding:0 3px;border-radius:2px">(A)opt, (B)opt, (C)opt, (D)opt</code>
      </div>
      <textarea id="q-editor" style="width:100%;font-family:monospace;font-size:.76rem;resize:none;padding:10px 12px;border:none;outline:none;display:block;min-height:160px;box-sizing:border-box"
        placeholder="What is photosynthesis?&#10;(A)Making food from sunlight, (B)Breathing, (C)Digestion, (D)Transpiration">${esc(editingContent)}</textarea>
      <div style="display:flex;gap:6px;padding:6px 10px;background:#fafaf9;border-top:1px solid var(--line);align-items:center;flex-shrink:0">
        <button class="btn btn-good btn-sm" style="gap:4px;font-size:.75rem" id="btn-save-editor">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17,21 17,13 7,13 7,21"/></svg>Save to GitHub
        </button>
        <label class="btn btn-white btn-sm" style="cursor:pointer;gap:4px;font-size:.75rem">
          ↑ Upload .txt<input type="file" id="file-upload-inp" accept=".txt" style="display:none"/>
        </label>
      </div>
    </div>`:
    // Fullscreen editor (separate overlay)
    (editorFullscreen?`<div id="editor-fs-overlay" style="position:fixed;inset:0;z-index:900;background:#fff;display:flex;flex-direction:column;">
      <div style="display:flex;align-items:center;gap:6px;padding:7px 10px;background:var(--ink);color:#fff;flex-shrink:0">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        <span style="font-size:.75rem;font-weight:600;flex:1">${esc(fName)} / ${esc(manageFile||'')}</span>
        <button id="btn-editor-fullscreen" style="background:none;border:1px solid rgba(255,255,255,.3);color:#fff;padding:2px 7px;border-radius:4px;cursor:pointer;font-size:.68rem">⤡ Exit</button>
        <button id="btn-close-editor" style="background:none;border:1px solid rgba(255,255,255,.3);color:#fff;padding:2px 7px;border-radius:4px;cursor:pointer;font-size:.68rem">✕</button>
      </div>
      <textarea id="q-editor" style="flex:1;width:100%;font-family:monospace;font-size:.8rem;resize:none;padding:12px 14px;border:none;outline:none;display:block;box-sizing:border-box">${esc(editingContent)}</textarea>
      <div style="display:flex;gap:6px;padding:8px 10px;background:#fafaf9;border-top:1px solid var(--line);align-items:center;flex-shrink:0">
        <button class="btn btn-good btn-sm" id="btn-save-editor">Save to GitHub</button>
      </div>
    </div>`:'');

  return `<div class="manage-overlay-backdrop" id="manage-overlay-backdrop">
    <div class="manage-overlay-panel">
      <div class="manage-overlay-head">
        <span style="font-size:1.2rem">📁</span>
        <div style="flex:1;min-width:0">
          <div style="font-size:.9rem;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(fName)}</div>
          <div style="font-size:.68rem;color:var(--mid)">${manageFolderFiles.length} file${manageFolderFiles.length!==1?'s':''}</div>
        </div>
        <button class="btn btn-ghost btn-sm" id="btn-manage-close" style="font-size:.75rem;flex-shrink:0">✕ Close</button>
      </div>
      <div class="manage-overlay-body">
        ${fileRows}
        ${editorBlock}
        ${!manageEditMode?`
        <div style="display:flex;gap:5px;margin-top:2px">
          <input class="form-input" id="new-file-name" placeholder="chapter.txt" maxlength="60" style="flex:1;font-size:.76rem;padding:5px 8px"/>
          <button class="btn btn-dark btn-sm" id="btn-create-file" style="font-size:.73rem;white-space:nowrap">+ New</button>
          <label class="btn btn-white btn-sm" style="cursor:pointer;font-size:.73rem;white-space:nowrap">
            ↑ Upload<input type="file" id="file-upload-inp" accept=".txt" style="display:none"/>
          </label>
        </div>`:''}
        <div id="upload-msg" style="font-size:.75rem">${uploadMsg}</div>
      </div>
      <div style="padding:8px 14px 22px;border-top:1px solid var(--line);flex-shrink:0">
        <button class="btn btn-sm btn-full" style="background:#fff1f2;color:#be123c;border-color:#fecdd3;font-size:.73rem;justify-content:center" id="btn-delete-folder">✕ Delete folder &amp; all files</button>
      </div>
    </div>
    ${editorFullscreen?editorBlock:''}
  </div>`;
}

function hostSettingsOverlayHTML(){
  if(!hostSettingsOpen) return '';
  return `<div class="host-settings-overlay" id="host-settings-overlay" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts and settings">
    <div class="host-settings-panel">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px">
        <div>
          <div style="font-weight:700;font-size:1rem">⌨️ Keyboard Shortcuts</div>
          <div class="muted small mt1">Navigate the host panel without a mouse</div>
        </div>
        <button class="btn btn-ghost btn-sm" id="btn-settings-close" style="flex-shrink:0">✕ Close</button>
      </div>

      <div class="shortcut-section">Quiz Controls</div>
      <div class="shortcut-row">
        <div class="shortcut-keys"><kbd class="kbd">←</kbd><kbd class="kbd">→</kbd></div>
        <div class="shortcut-desc">Previous / next question</div>
      </div>
      <div class="shortcut-row">
        <div class="shortcut-keys"><kbd class="kbd">P</kbd></div>
        <div class="shortcut-desc">Push current question to students</div>
      </div>
      <div class="shortcut-row">
        <div class="shortcut-keys"><kbd class="kbd">R</kbd></div>
        <div class="shortcut-desc">Reveal the correct answer</div>
      </div>
      <div class="shortcut-row">
        <div class="shortcut-keys"><kbd class="kbd">N</kbd></div>
        <div class="shortcut-desc">Advance to next question (after reveal)</div>
      </div>
      <div class="shortcut-row">
        <div class="shortcut-keys"><kbd class="kbd">1</kbd>–<kbd class="kbd">4</kbd></div>
        <div class="shortcut-desc">Set answer key to option A – D</div>
      </div>

      <div class="shortcut-section">Tab Navigation</div>
      <div class="shortcut-row">
        <div class="shortcut-keys"><kbd class="kbd">Tab</kbd></div>
        <div class="shortcut-desc">Move focus to next control</div>
      </div>
      <div class="shortcut-row">
        <div class="shortcut-keys"><kbd class="kbd">⇧ Shift</kbd><kbd class="kbd">Tab</kbd></div>
        <div class="shortcut-desc">Move focus to previous control</div>
      </div>
      <div class="shortcut-row">
        <div class="shortcut-keys"><kbd class="kbd">Enter</kbd></div>
        <div class="shortcut-desc">Activate focused button or item</div>
      </div>
      <div class="shortcut-row">
        <div class="shortcut-keys"><kbd class="kbd">Space</kbd></div>
        <div class="shortcut-desc">Toggle checkbox or activate button</div>
      </div>
      <div class="shortcut-row">
        <div class="shortcut-keys"><kbd class="kbd">Esc</kbd></div>
        <div class="shortcut-desc">Close overlays and panels</div>
      </div>

      <div class="shortcut-section">Generate Tab — Subject Picker</div>
      <div class="shortcut-row">
        <div class="shortcut-keys"><kbd class="kbd">Tab</kbd></div>
        <div class="shortcut-desc">Focus each subject folder</div>
      </div>
      <div class="shortcut-row">
        <div class="shortcut-keys"><kbd class="kbd">Enter</kbd> / <kbd class="kbd">Space</kbd></div>
        <div class="shortcut-desc">Expand or collapse subject folder</div>
      </div>
      <div class="shortcut-row">
        <div class="shortcut-keys"><kbd class="kbd">↑</kbd> / <kbd class="kbd">↓</kbd></div>
        <div class="shortcut-desc">Move between subject folders</div>
      </div>

      <div class="shortcut-section">Answer Key Grid</div>
      <div class="shortcut-row">
        <div class="shortcut-keys"><kbd class="kbd">Tab</kbd></div>
        <div class="shortcut-desc">Focus each answer option</div>
      </div>
      <div class="shortcut-row">
        <div class="shortcut-keys"><kbd class="kbd">←</kbd><kbd class="kbd">→</kbd><kbd class="kbd">↑</kbd><kbd class="kbd">↓</kbd></div>
        <div class="shortcut-desc">Move between options A–D</div>
      </div>
      <div class="shortcut-row">
        <div class="shortcut-keys"><kbd class="kbd">Enter</kbd> / <kbd class="kbd">Space</kbd></div>
        <div class="shortcut-desc">Select this option as the answer key</div>
      </div>
    </div>
  </div>`;
}

/* ══════════════════════════════════════
   REPORTS OVERLAY (host)
══════════════════════════════════════ */
// Open ChatGPT / Claude in a new tab pre-filled with the question + options,
// mirroring the "Ask GPT / Ask Claude" buttons on the self-test screen.
function openAiSearch(kind, q){
  if(!q){ showToast('No question available.','bad'); return; }
  const opts=['A','B','C','D'].map((l,i)=>`${l}) ${(q.options||[])[i]||''}`).join(', ');
  const prompt=`${q.text||''}\n\nOptions: ${opts}\n\nWhat is the correct answer and why?`;
  const url = kind==='gpt'
    ? 'https://chatgpt.com/?q='+encodeURIComponent(prompt)
    : 'https://claude.ai/new?q='+encodeURIComponent(prompt);
  window.open(url,'_blank','noopener');
}

function reportsOverlayHTML(){
  if(!reportsOverlayOpen) return '';
  const reports=receivedReports;
  const hd=`<div class="standings-overlay-head">
    <div style="display:flex;align-items:center;gap:10px">
      <span style="font-weight:700;font-size:.95rem">&#128297; Reported Questions</span>
      <span style="font-size:.75rem;color:var(--mid)">${reports.length} report${reports.length!==1?'s':''}</span>
    </div>
    <button class="btn btn-ghost btn-sm" id="btn-reports-close">&#x2715; Close</button>
  </div>`;
  if(!reports.length){
    return `<div class="standings-overlay" id="reports-overlay">${hd}
      <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:48px 20px;text-align:center;color:var(--mid)">
        <div style="font-size:2.4rem;margin-bottom:12px">&#128461;</div>
        <div style="font-size:.88rem;font-weight:500;margin-bottom:6px">No reports yet</div>
        <div style="font-size:.78rem">Students can flag questions using the &#128681; button after a reveal.</div>
      </div></div>`;
  }
  const cards=reports.map(r=>{
    const isX=expandedReportRid===r.rid, isEd=editingReportRid===r.rid;
    const q=r.question, uc=q&&q.subject&&q.subject.toLowerCase().includes('urdu');
    const s=Math.floor((Date.now()-r.ts)/1000);
    const ago=s<60?s+'s ago':s<3600?Math.floor(s/60)+'m ago':Math.floor(s/3600)+'h ago';
    const headH=`<div class="report-card-head" data-r-expand="${r.rid}">
      <div style="flex:1;min-width:0">
        <div style="font-size:.82rem;font-weight:500;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;${uc?'direction:rtl;font-family:Noto Nastaliq Urdu,serif;font-size:.86rem':''}">
          ${renderMath(q?q.text.length>90?q.text.slice(0,88)+'\u2026':q.text:'?')}
        </div>
        <div style="display:flex;align-items:center;gap:7px;margin-top:3px;flex-wrap:wrap">
          <span style="font-size:.7rem;color:var(--mid)">&#128681; ${esc(r.reporterName)}</span>
          <span style="font-size:.7rem;color:var(--mid)">&middot; ${ago}</span>
          ${r.count>1?`<span style="background:#fee2e2;color:#be123c;font-size:.63rem;font-weight:700;padding:1px 6px;border-radius:10px">${r.count}&times; flagged</span>`:''}
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;padding-left:4px">
        <span style="font-size:.75rem;color:var(--mid);display:inline-block;transition:transform .2s;${isX?'transform:rotate(180deg)':''}">&#9662;</span>
        <button class="btn btn-ghost btn-sm" data-r-dismiss="${r.rid}" style="font-size:.66rem;padding:2px 7px">&#x2715;</button>
      </div>
    </div>`;
    let bodyH='';
    if(isX){
      if(isEd){
        const d=editReportDraft;
        bodyH=`<div class="report-expand-body" style="padding:13px 14px">
          <div style="margin-bottom:10px">
            <div style="font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--mid);margin-bottom:5px">Question text</div>
            <textarea id="r-edit-qtext" style="width:100%;padding:8px 10px;border:1.5px solid var(--ink);border-radius:var(--r);font-family:${uc?'Noto Nastaliq Urdu,serif':'var(--sans)'};font-size:.83rem;line-height:${uc?'2.2':'1.45'};resize:vertical;outline:none;min-height:54px;box-sizing:border-box;${uc?'direction:rtl;text-align:right;':''}">${esc(d.text||'')}</textarea>
          </div>
          ${(!d.subject||!d.chapter)?`<div style="margin-bottom:10px;padding:9px 10px;background:#fffbeb;border:1px solid #fde68a;border-radius:var(--r)">
            <div style="font-size:.7rem;color:#92400e;margin-bottom:7px">⚠️ This report predates source tracking — enter where this question lives on GitHub to enable Save &amp; Fix.</div>
            <div style="display:flex;gap:6px">
              <input id="r-edit-subject" class="form-input" placeholder="Subject folder (e.g. 10th Urdu)" value="${esc(d.subject||'')}" style="flex:1;font-size:.78rem;padding:6px 8px"/>
              <input id="r-edit-chapter" class="form-input" placeholder="File name (no .txt)" value="${esc(d.chapter||'')}" style="flex:1;font-size:.78rem;padding:6px 8px"/>
            </div>
          </div>`:''}
          <div style="margin-bottom:10px">
            <div style="font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--mid);margin-bottom:6px">Options</div>
            <div style="display:flex;flex-direction:column;gap:5px">
              ${(d.options||[]).map((o,i)=>`<div style="display:flex;align-items:center;gap:7px">
                <div style="width:24px;height:24px;border-radius:5px;background:${d.correct===i?'var(--ink)':'var(--faint)'};color:${d.correct===i?'#fff':'var(--mid)'};border:1.5px solid ${d.correct===i?'var(--ink)':'var(--line)'};display:flex;align-items:center;justify-content:center;font-size:.68rem;font-weight:700;flex-shrink:0">${'ABCD'[i]}</div>
                <input class="form-input" data-r-opt="${i}" value="${esc(o)}" style="flex:1;padding:5px 9px;font-size:.82rem;${uc?'direction:rtl;text-align:right;font-family:Noto Nastaliq Urdu,serif;':''}"/></div>`).join('')}
            </div>
          </div>
          <div style="margin-bottom:13px">
            <div style="font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--mid);margin-bottom:6px">Correct answer <span style="font-weight:400;text-transform:none;letter-spacing:0">(click to select)</span></div>
            <div class="key-grid" style="min-height:unset;gap:6px">
              ${(d.options||[]).map((o,i)=>`<div class="key-card${d.correct===i?' selected':''}" data-r-key="${i}" tabindex="0" role="button" aria-label="Option ${'ABCD'[i]}"><div class="kl">${'ABCD'[i]}</div><div class="kt${uc?' urdu':''}" style="font-size:.76rem">${renderMath(o||'')}</div></div>`).join('')}
            </div>
          </div>
          <div style="display:flex;gap:7px;align-items:center">
            <button class="btn btn-dark" id="btn-save-report-edit" style="flex:1;font-size:.8rem;gap:5px;padding:9px 12px">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17,21 17,13 7,13 7,21"/></svg>Save &amp; Fix
            </button>
            <button class="btn btn-ghost" id="btn-cancel-report-edit" style="font-size:.8rem;padding:9px 14px">Cancel</button>
          </div>
          <div id="report-edit-msg" style="font-size:.75rem;margin-top:7px;min-height:1.1em"></div>
        </div>`;
      } else {
        const optR=(q&&q.options||[]).map((o,i)=>{
          const isCr=i===r.correct, isRp=r.reportedAnswer!==null&&i===r.reportedAnswer;
          let cls='r-opt-normal'; let badge='';
          if(isCr){cls='r-opt-correct';badge=`<span style="font-size:.62rem;font-weight:600;color:#16a34a;flex-shrink:0">&#10003; marked correct</span>`;}
          if(isRp&&!isCr){cls='r-opt-reported';badge=`<span style="font-size:.62rem;font-weight:600;color:#d97706;flex-shrink:0">&#9888; student picked</span>`;}
          if(isRp&&isCr){badge=`<span style="font-size:.62rem;font-weight:600;color:#16a34a;flex-shrink:0">&#10003; correct (student also chose)</span>`;}
          return `<div class="r-opt-row ${cls}">
            <div style="width:22px;height:22px;border-radius:4px;background:${isCr?'var(--good)':isRp?'#f59e0b':'var(--line)'};color:${isCr||isRp?'#fff':'var(--mid)'};display:flex;align-items:center;justify-content:center;font-size:.67rem;font-weight:700;flex-shrink:0">${'ABCD'[i]}</div>
            <span class="${uc?'urdu':''}" style="flex:1;font-size:.82rem">${renderMath(o)}</span>
            ${badge}
          </div>`;
        }).join('');
        bodyH=`<div class="report-expand-body" style="padding:12px 14px">
          <div style="margin-bottom:10px">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:5px">
              <div style="font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--mid)">Question${q&&q.subject?' &middot; '+esc(q.subject):''}${q&&q.chapter?' / '+esc(q.chapter):''}</div>
              <div style="display:flex;gap:5px;flex-shrink:0">
                <button class="btn btn-sm" data-r-ask-gpt="${r.rid}" title="Ask ChatGPT about this question" style="display:flex;align-items:center;gap:4px;padding:3px 8px;background:#f0f0f0;border:1px solid #d0d0d0;border-radius:6px;font-size:.7rem;font-weight:600;color:#111">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>GPT
                </button>
                <button class="btn btn-sm" data-r-ask-claude="${r.rid}" title="Ask Claude about this question" style="display:flex;align-items:center;gap:4px;padding:3px 8px;background:#f0f0f0;border:1px solid #d0d0d0;border-radius:6px;font-size:.7rem;font-weight:600;color:#111">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>Claude
                </button>
              </div>
            </div>
            <div class="${uc?'urdu':''}" style="font-size:.85rem;line-height:${uc?'2.2':'1.5'};padding:9px 11px;background:var(--faint);border:1px solid var(--line);border-radius:6px">${renderMath(q&&q.text||'')}</div>
          </div>
          ${r.note?`<div style="margin-bottom:10px">
            <div style="font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--mid);margin-bottom:5px">&#128172; Reporter's note</div>
            <div style="font-size:.8rem;line-height:1.5;padding:9px 11px;background:#fffbeb;border:1px solid #fde68a;border-radius:6px;color:#78350f">${esc(r.note)}</div>
          </div>`:''}
          <div style="margin-bottom:10px">${optR}</div>
          <div style="display:flex;gap:7px;flex-wrap:wrap">
            <button class="btn btn-dark btn-sm" data-r-edit="${r.rid}" style="gap:5px;font-size:.78rem">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>Edit
            </button>
            <button class="btn btn-ghost btn-sm" data-r-dismiss="${r.rid}" style="font-size:.78rem">&#x2715; Dismiss</button>
            <button class="btn btn-sm" data-r-delete="${r.rid}" style="font-size:.78rem;background:#fff1f2;color:#be123c;border-color:#fecdd3;gap:5px">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>Delete Q
            </button>
          </div>
        </div>`;
      }
    }
    return `<div class="report-card" data-rid="${r.rid}">${headH}${bodyH}</div>`;
  }).join('');

  return `<div class="standings-overlay" id="reports-overlay">
    ${hd}
    <div class="standings-overlay-body" style="padding:12px">${cards}</div>
  </div>`;
}

/* ══════════════════════════════════════
   HOST KEYBOARD SHORTCUTS (global handler — added/removed by attach)
══════════════════════════════════════ */
function hostKeyDown(e){
  if(!hostAuthed||role!=='host') return;
  // Close settings with Escape
  if(hostSettingsOpen&&e.key==='Escape'){ hostSettingsOpen=false; render(); return; }
  if(reportsOverlayOpen&&e.key==='Escape'){ reportsOverlayOpen=false; editingReportRid=null; editReportDraft={}; render(); return; }
  if(folderManageSubject&&e.key==='Escape'){ folderManageSubject=null; manageFolder=null; manageEditMode=null; manageFile=null; manageFolderFiles=[]; editingContent=''; editingSha=null; uploadMsg=''; editorFullscreen=false; render(); return; }
  if(folderOverlaySubject&&e.key==='Escape'){ folderOverlaySubject=null; folderOverlayDraft={}; render(); return; }
  // Close halt/sched overlays with Escape
  if((showingHaltMenu||sidebarSchedOpen)&&e.key==='Escape'){
    showingHaltMenu=false; sidebarSchedOpen=false; render(); return;
  }
  // Don't fire shortcuts when typing in an input/textarea/select
  const tag=document.activeElement?.tagName;
  if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT') return;
  // Don't fire when inside an overlay other than the main panel
  if(hostSettingsOpen||showingHaltMenu||sidebarSchedOpen) return;
  switch(e.key){
    case 'ArrowLeft':
      e.preventDefault();
      document.getElementById('btn-q-prev')?.click(); break;
    case 'ArrowRight':
      e.preventDefault();
      document.getElementById('btn-q-next')?.click(); break;
    case 'p': case 'P':
      e.preventDefault();
      document.getElementById('btn-push')?.click(); break;
    case 'r': case 'R':
      e.preventDefault();
      document.getElementById('btn-reveal')?.click(); break;
    case 'n': case 'N':
      e.preventDefault();
      document.getElementById('btn-next')?.click(); break;
    case '1': case '2': case '3': case '4':{
      e.preventDefault();
      const idx=parseInt(e.key)-1;
      const cards=[...document.querySelectorAll('.key-card[data-key]')];
      if(cards[idx]) cards[idx].click();
      break;
    }
  }
}

function hostHTML(){
  if(S.status==='ended') return hostEndedHTML();

  const parts=S.participants||[];
  const sorted=sortParticipants(parts);
  const isLive=S.status==='question'||S.status==='revealed';
  const isRevealed=S.status==='revealed';
  const answered=S.totalAnswered||0;
  const medals=['🥇','🥈','🥉'];

  // ── 1. LIVE SCORE NAV ──────────────────────────────────────────────────
  const snaps = S.sessionSnapshots || [];
  const currentSessionLabel = snaps.length > 0 ? `S${snaps.length + 1}` : 'S1';
  const pushedSoFar = S.pushedCount || 0;
  const totalLoaded = questions.length || 0;
  const standingsLabel = parts.length
    ? `${currentSessionLabel} · ${parts.length} joined`
    : '';
  const pushedLabel = totalLoaded > 0
    ? `Q${pushedSoFar}/${totalLoaded}`
    : pushedSoFar > 0 ? `Q${pushedSoFar}` : '';
  const liveNav=`
    <div class="host-live-nav">
      <button class="btn btn-ghost btn-sm" id="btn-host-home" style="flex-shrink:0;padding:4px 10px;font-size:.75rem;gap:4px">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15,18 9,12 15,6"/></svg>Host Menu
      </button>
      <div style="flex:1;min-width:0;display:flex;align-items:center;justify-content:center">
          ${standingsLabel}
        </button>
      </div>
      <button class="btn btn-ghost btn-sm" id="btn-sched-nav" style="flex-shrink:0;padding:4px 8px;gap:4px;font-size:.75rem">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>Dashboard
      </button>
      <div style="position:relative;flex-shrink:0">
        <button class="btn btn-ghost btn-sm" id="btn-reports-open" title="Received question reports" style="padding:4px 8px;font-size:.75rem;gap:4px">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
        </button>
        <span id="reports-badge" class="reports-badge" style="display:${receivedReports.length?'flex':'none'};align-items:center;justify-content:center">${receivedReports.length||0}</span>
      </div>
    </div>`;

  // SVG icons — refined set
  const iconNew=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>`;
  const iconPlay=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="10,8 16,12 10,16" fill="currentColor" stroke="none"/></svg>`;
  const iconStop=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
  const iconReset=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="1,4 1,10 7,10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>`;

  // Session status banner — shows clearly whether students can join
  const sessionBanner=!isLive?(S.sessionOpen
    ?`<div style="display:flex;align-items:center;gap:8px;padding:7px 12px;background:#e8f5ee;border-bottom:1px solid #b7dfc7;font-size:.8rem;flex-shrink:0">
        <span class="dot-live"></span>
        <span style="color:#166534;font-weight:600">Session open — students can join now</span>
        <span style="color:#166534;opacity:.7;margin-left:auto">${parts.length} joined</span>
      </div>`
    :`<div style="display:flex;align-items:center;gap:8px;padding:7px 12px;background:var(--faint);border-bottom:1px solid var(--line);font-size:.8rem;flex-shrink:0">
        <span style="width:8px;height:8px;border-radius:50%;background:var(--mid);flex-shrink:0;display:inline-block"></span>
        <span style="color:var(--mid)">Session closed — press <strong>Start</strong> to let students join</span>
      </div>`)
    :'';

  const ctrlBar=`
    <div class="host-ctrl-bar">
      <button class="btn btn-sm" style="flex:1;justify-content:center;background:#eff6ff;color:#1d4ed8;border-color:#bfdbfe;gap:5px" id="btn-reload">${iconNew} New</button>
      ${!S.sessionOpen
        ?`<button class="btn btn-sm" style="flex:1;justify-content:center;background:#f0fdf4;color:#15803d;border-color:#bbf7d0;gap:5px;font-weight:600" id="btn-open-session">${iconPlay} Start</button>`
        :`<button class="btn btn-sm" style="flex:1;justify-content:center;background:#dcfce7;color:#15803d;border-color:#86efac;gap:5px;opacity:.6;cursor:default" disabled>${iconPlay} Open ✓</button>`}
      <button class="btn btn-sm" style="flex:1;justify-content:center;background:#fff1f2;color:#be123c;border-color:#fecdd3;gap:5px" id="btn-halt">${iconStop} Halt</button>
      <button class="btn btn-sm" style="flex:1;justify-content:center;background:#f5f3ff;color:#6d28d9;border-color:#ddd6fe;gap:5px" onclick="openEditorPicker(event)">✏️ Editor</button>
    </div>
    ${sessionBanner}`;

  // ── 3. STUDENTS PANEL ────────────────────────────────────────────────
  function initials(n){return n.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();}

  // Compute fastest-finger: the correct answerer with the lowest answerTime this question
  let fastestPid = null;
  if(isRevealed && S.correct !== null && S.correct !== undefined){
    let bestTime = Infinity;
    Object.entries(S.answerTimes||{}).forEach(([pid,t])=>{
      if(S.answers?.[pid]===S.correct && t!=null && parseFloat(t)<bestTime){
        bestTime=parseFloat(t); fastestPid=pid;
      }
    });
  }

  // 🔥 Streak map for all participants
  const streakMap = getStreakMap();

  const studentRows=sorted.length
    ?sorted.map((p,i)=>{
        const ans=S.answers?.[p.id];
        const ansStr=ans!==undefined&&ans!==null?'ABCD'[ans]:'—';
        const ansTime = S.answerTimes?.[p.id] ?? null;
        const cumTime = S.cumulativeTimes?.[p.id] ?? null;
        const isCorrect=ans!==undefined&&ans!==null&&ans===S.correct;
        const isWrong=ans!==undefined&&ans!==null&&ans!==S.correct;
        const isFastest = isRevealed && p.id===fastestPid;
        const pStreak = streakMap[p.id] || 0;
        const hasThumb = S.thumbsUp && S.thumbsUp.includes(p.id);
        const isExiledHost = (S.exiledPids||[]).includes(p.id);
        const rowExileBg = isExiledHost ? ';background:rgba(254,226,226,0.55)' : '';
        return `<div style="display:flex;align-items:center;gap:8px;padding:7px 10px;border-bottom:1px solid var(--line);font-size:.83rem${isFastest?';background:#fffbeb':''}${rowExileBg}">
          <div style="min-width:22px;text-align:center;font-size:.72rem;color:var(--mid)">${medals[i]||('#'+(i+1))}</div>
          <div class="j-av" style="flex-shrink:0${isFastest?';background:#f59e0b;color:#fff':isExiledHost?';background:#fca5a5;color:#7f1d1d':''}">${isExiledHost?'🚫':initials(p.name)}</div>
          <div style="flex:1;overflow:hidden;min-width:0">
            <div style="white-space:nowrap;text-overflow:ellipsis;overflow:hidden">${esc(p.name)}${isExiledHost?' <span style="font-size:.65rem;color:#991b1b;background:#fee2e2;padding:1px 4px;border-radius:6px">exiled</span>':''}</div>
            <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:1px">
              ${isFastest?'<span class="ff-badge">⚡ Fastest</span>':''}
              ${streakBadgeHTML(pStreak)}
            </div>
          </div>
          <div style="font-size:.72rem;font-weight:700;min-width:26px;text-align:center;padding:2px 5px;border-radius:4px;${isCorrect?'background:#dcfce7;color:#16a34a':isWrong?'background:#fee2e2;color:#be123c':ans!==undefined&&ans!==null?'background:var(--faint);color:var(--mid)':'color:var(--mid)'}">${ansStr}</div>
          <div style="min-width:20px;text-align:center;font-size:.9rem" title="${hasThumb?p.name+' gave thumbs up':''}">${hasThumb?'👍🏻':''}</div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;min-width:52px;gap:1px">
            ${ansTime!=null?`<span style="font-size:.7rem;color:var(--mid)">${parseFloat(ansTime).toFixed(2)}s</span>`:'<span style="min-height:14px"></span>'}
            ${cumTime!=null?`<span style="font-size:.62rem;color:#a0a0ac" title="Cumulative">Σ${parseFloat(cumTime).toFixed(1)}s</span>`:''}
          </div>
          <div style="font-weight:600;min-width:44px;text-align:right">${p.score||0} <span style="font-size:.68rem;color:var(--mid)">pts</span></div>
        </div>`;
      }).join('')
    :`<div style="padding:20px;text-align:center;color:var(--mid);font-size:.83rem">Waiting for students to join…</div>`;

  const studentsPanel=`
    <div class="host-students-panel">
      <div class="host-students-head">
        <h3 style="margin:0">Students${parts.length?' ('+parts.length+')':''}</h3>
        ${pushedLabel?`<span style="font-size:.72rem;font-weight:700;color:var(--accent);background:#eff6ff;border:1px solid #bfdbfe;padding:2px 8px;border-radius:20px">${pushedLabel}</span>`:''}
        ${isLive
          ?`<span class="small muted">${answered}/${parts.length} answered</span>`
          :S.sessionOpen
            ?`<span class="tag tag-green"><span class="dot-live"></span> Open</span>`
            :`<span class="small muted">Session not started</span>`}
      </div>
      <div class="host-students-inner">${studentRows}</div>
    </div>`;

  // ── 4. BOTTOM CONTROLS ───────────────────────────────────────────────

  // No questions loaded → show upload/generate panel
  if(!questions.length){
    const totalSelectedFiles=subjects.reduce((n,s)=>n+s.files.filter(f=>f.selected).length,0);
    // Chapter overlay HTML (rendered on top of everything when a folder is tapped)
    const chapterOverlayHTML=(()=>{
      if(!folderOverlaySubject) return '';
      const subj=subjects.find(s=>s.name===folderOverlaySubject);
      if(!subj) return '';
      const draft=folderOverlayDraft;
      const selCount=Object.values(draft).filter(d=>d.selected).length;
      const rows=subj.filesLoaded
        ?(subj.files.length
          ?subj.files.map(f=>{
              const d=draft[f.name]||{selected:false,count:0};
              return `<div class="chapter-row${d.selected?' sel':''}" data-ch-toggle="${esc(f.name)}">
                <div class="ch-check">${d.selected?'<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20,6 9,17 4,12"/></svg>':''}</div>
                <span class="ch-name">${esc(f.name.replace(/\.txt$/i,''))}</span>
                ${d.selected?`<input class="ch-count" type="number" min="0" max="999" value="${d.count||''}" placeholder="all" data-ch-cnt="${esc(f.name)}" title="0 or blank = all questions" onclick="event.stopPropagation()"/>`:
                  '<span style="width:44px"></span>'}
              </div>`;
            }).join('')
          :'<p class="muted" style="padding:20px;text-align:center;font-size:.84rem">No .txt files in this folder.</p>')
        :'<div style="padding:32px;text-align:center"><div class="spinner" style="margin:0 auto 10px"></div><p class="muted small">Loading chapters…</p></div>';
      return `<div class="chapter-overlay-backdrop" id="ch-overlay-backdrop">
        <div class="chapter-overlay-panel">
          <div class="chapter-overlay-head">
            <div class="chapter-overlay-title">
              <span style="font-size:1.3rem">📁</span>
              <span>${esc(folderOverlaySubject)}</span>

            </div>
            <div style="display:flex;gap:6px;flex-shrink:0">
              <button class="btn btn-ghost btn-sm" id="btn-ch-clear" style="font-size:.72rem;color:var(--mid)">✕ Clear</button>
              <button class="btn btn-ghost btn-sm" id="btn-ch-cancel" style="font-size:.76rem">Cancel</button>
              <button class="btn btn-accent btn-sm" id="btn-ch-save" style="font-size:.76rem;font-weight:600">Save ✓</button>
            </div>
          </div>
          <div class="chapter-overlay-body">${rows}</div>
        </div>
      </div>`;
    })();

    const generatePanel=`
      ${chapterOverlayHTML}
      ${subjects.length?`
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px">
          <button class="btn btn-ghost btn-sm" id="btn-browse" style="padding:4px 9px;font-size:.72rem">${repoLoading?'⏳ Loading':'↻ Refresh'}</button>
          <button class="btn btn-accent btn-sm" id="btn-gen" title="Generate quiz" style="padding:4px 10px;font-size:.72rem;gap:4px" ${subjects.some(s=>s.files.some(f=>f.selected))?'':'disabled'}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>Quiz</button>
          <div style="display:flex;align-items:center;gap:5px;margin-left:auto">
            <button id="btn-toggle-random" title="${hostRandomize?'Randomise ON — click to turn off':'Randomise OFF — click to turn on'}"
              style="padding:3px 8px;font-size:.7rem;font-weight:600;border-radius:var(--r);border:1.5px solid ${hostRandomize?'var(--accent)':'var(--line)'};background:${hostRandomize?'#eff6ff':'var(--faint)'};color:${hostRandomize?'var(--accent)':'var(--mid)'};cursor:pointer;display:flex;align-items:center;gap:4px;white-space:nowrap;transition:all .15s">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/></svg>
              ${hostRandomize?'Rand: ON':'Rand: OFF'}
            </button>
            <span style="font-size:.72rem;color:var(--mid)">⏱</span>
            <input type="number" min="0" max="300" value="${hostTimerSeconds}" id="timer-sec-input" class="q-count-input" style="width:46px;font-size:.75rem;padding:3px 6px"/>
            <span style="font-size:.72rem;color:var(--mid)">s</span>
          </div>
        </div>

        <div class="folder-grid">
          ${subjects.map(s=>{
            const selCount=s.files.filter(f=>f.selected).length;
            return `<div class="folder-card${selCount?' has-sel':''}" data-folder-name="${esc(s.name)}" style="position:relative" tabindex="0" role="button" aria-label="${esc(s.name)}">
              ${selCount?`<div class="fc-badge">${selCount}</div>`:''}
              <div class="fc-icon">${selCount?'📂':'📁'}</div>
              <div class="fc-name">${esc(s.name)}</div>
            </div>`;
          }).join('')}
          <div class="folder-card-add${showNewFolderCard?' active':''}" id="btn-new-folder-card" tabindex="0" role="button" aria-label="Create new folder">
            ${showNewFolderCard
              ?`<input id="new-folder-name" placeholder="Folder name" maxlength="40" autofocus
                  style="width:100%;font-size:.68rem;padding:3px 5px;border:1px solid var(--accent);border-radius:5px;outline:none;text-align:center"
                  onclick="event.stopPropagation()"/>`
              :`<div style="font-size:1.1rem;color:var(--mid)">＋</div>
                <div style="font-size:.62rem;font-weight:600;color:var(--mid)">New folder</div>`}
          </div>
        </div>
        ${showNewFolderCard?`<div style="display:flex;gap:5px;margin-top:-4px;margin-bottom:6px">
          <button class="btn btn-accent btn-sm" id="btn-create-folder" style="flex:1;font-size:.74rem">Create</button>
          <button class="btn btn-ghost btn-sm" id="btn-cancel-new-folder" style="font-size:.74rem">Cancel</button>
        </div>`:''}
        <div id="gen-msg"></div>
      `:`
        <div id="repo-msg"></div>
        <button class="btn btn-dark btn-sm" id="btn-browse" style="margin-top:6px;width:100%">${repoLoading?'⏳ Loading…':'Load subjects from GitHub →'}</button>
      `}`;

    return `<div class="host-full" style="position:relative">
      ${liveNav}
      ${ctrlBar}
      ${studentsPanel}
      <div class="host-bottom">
        <div class="host-bottom-scroll" style="padding-top:5px">${generatePanel}</div>
      </div>
      ${manageOverlayHTML()}
      ${schedOverlayHTML()}
      ${haltBombOverlayHTML()}
      ${haltMenuOverlayHTML()}
      ${backupRestoreOverlayHTML()}
      ${standingsOverlayHTML()}
      ${reportsOverlayHTML()}
      ${hostSettingsOverlayHTML()}
      ${kickConfirmModalHTML()}
    ${dismissBombOverlayHTML()}
    </div>`;
  }

  // Questions loaded — build controller
  const q=selIdx>=0?questions[selIdx]:(isLive?S.question:null);

  // Question navigation bar
  const qNav=`<div style="display:flex;align-items:center;gap:6px;flex-shrink:0">
    ${selIdx>0?`<button class="btn btn-ghost btn-sm" style="padding:3px 10px" id="btn-q-prev">‹</button>`:'<span style="width:32px"></span>'}
    <span class="muted small" style="flex:1;text-align:center">Q${selIdx>=0?selIdx+1:'?'}/${questions.length}${q&&q.subject?' · '+esc(q.subject):''}</span>
    ${selIdx<questions.length-1?`<button class="btn btn-ghost btn-sm" style="padding:3px 10px" id="btn-q-next">›</button>`:'<span style="width:32px"></span>'}
  </div>`;

  // Timer row — shows input when idle, live countdown when question is live
  const timerTotal=S.timerSeconds||hostTimerSeconds;
  const timerLeft=timerTotal&&S.questionPushedAt&&isLive
    ?Math.max(0,timerTotal-((Date.now()+clockOffset)-S.questionPushedAt)/1000)
    :null;
  const timerRow=`
    <div class="timer-input-row" style="flex-shrink:0">
      <span style="flex:1;font-size:.8rem;color:var(--mid)">⏱ Timer per question</span>
      ${isLive&&timerLeft!==null
        ?`<div style="display:flex;align-items:center;gap:8px">
            <div style="width:80px;height:6px;background:var(--line);border-radius:3px;overflow:hidden">
              <div id="host-timer-bar" style="height:100%;background:${timerLeft<timerTotal*0.25?'var(--bad)':'var(--accent)'};border-radius:3px;width:${timerTotal?((timerLeft/timerTotal)*100).toFixed(1):0}%;transition:width .5s linear"></div>
            </div>
            <span id="host-timer-digits" style="font-size:.85rem;font-weight:700;color:${timerLeft<timerTotal*0.25?'var(--bad)':'var(--ink)'};min-width:28px;text-align:right">${Math.min(timerTotal,Math.ceil(timerLeft))}s</span>
          </div>`
        :`<button id="btn-select-question" title="Select question text to search" style="display:flex;align-items:center;gap:4px;padding:3px 8px;background:var(--faint);border:1px solid var(--line);border-radius:6px;font-size:.72rem;font-weight:600;color:var(--mid);cursor:pointer;flex-shrink:0">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            Select Q
          </button>
          <input type="number" min="0" max="300" value="${hostTimerSeconds}" id="timer-sec-live" class="q-count-input" style="width:60px"/>
          <span class="muted small">sec</span>`}
    </div>`;

  // Question text
  const qInfo=q?`<p data-q-text class="${''+urduCls(q)}" style="font-size:.83rem;line-height:${urduCls(q)?'2.2':'1.4'};flex-shrink:0;color:var(--ink)">${renderMath(q.text.length>130?q.text.slice(0,128)+'…':q.text)}</p>`
    :`<p class="muted small" style="flex-shrink:0">Select a question above or use ‹ › to navigate.</p>`;

  // Live response bars (shown when live instead of key)
  let liveBars='';
  if(isLive&&q){
    const counts=S.answerCounts||[], total=Math.max(1,counts.reduce((a,b)=>a+b,0));
    liveBars=q.options.map((o,i)=>{
      const cnt=counts[i]||0,pct=(cnt/total*100).toFixed(0);
      return `<div class="bar-row">
        <div class="bar-meta"><span class="${''+urduCls(q)}">${'ABCD'[i]}) ${renderMath(o)}${S.correct===i?' ✓':''}</span><span>${cnt}</span></div>
        <div class="bar-track"><div class="bar-fill${S.correct===i?' correct':''}" style="width:${pct}%"></div></div>
      </div>`;
    }).join('');
  }

  // Answer key (shown when not live)
  const keyGrid=(!isLive&&q)?`
    <div class="key-grid" style="flex-shrink:0">
      ${q.options.map((o,i)=>`
        <div class="key-card${answerKey===i?' selected':''}" data-key="${i}" tabindex="0" role="button" aria-pressed="${answerKey===i}" aria-label="Option ${'ABCD'[i]}">
          <div class="kl">${'ABCD'[i]}</div><div class="kt${urduCls(q)}">${renderMath(o)}</div>
        </div>`).join('')}
    </div>`:'';

  // Mic/music state
  const micOn=!!hbStream;

  // SVG action icons — refined
  const iconSend=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22,2 15,22 11,13 2,9" fill="currentColor" stroke="none"/></svg>`;
  const iconEye=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
  const iconNext=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12,5 19,12 12,19"/></svg>`;
  const iconMicOn=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`;
  const iconMicOff=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="1" y1="1" x2="23" y2="23"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"/><path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`;

  // Action buttons — no margin-top:auto (space goes below, not above)
  const actionBtns=`
    <div style="display:flex;gap:6px;flex-shrink:0;padding-top:8px;border-top:1px solid var(--line);margin-top:4px">
      <button class="btn btn-lg" style="flex:1;font-size:.78rem;padding:10px 4px;gap:5px;background:#1e293b;color:#fff;border-color:#1e293b;justify-content:center" id="btn-push"
        ${(!q||answerKey<0||pushing||isLive)?'disabled':''}>${iconSend}${pushing?'Sending…':'Push'}</button>
      <button class="btn btn-lg" style="flex:1;font-size:.78rem;padding:10px 4px;gap:5px;background:#f59e0b;color:#fff;border-color:#f59e0b;justify-content:center" id="btn-reveal"
        ${(!isLive||isRevealed)?'disabled':''}>${iconEye} Reveal</button>
      <button class="btn btn-lg" style="flex:1;font-size:.78rem;padding:10px 4px;gap:5px;background:#0ea5e9;color:#fff;border-color:#0ea5e9;justify-content:center" id="btn-next"
        ${!isRevealed?'disabled':''}>${iconNext} Next</button>
      <button class="btn btn-lg" style="padding:10px 12px;flex-shrink:0;justify-content:center;${micOn?'background:#fee2e2;color:#be123c;border-color:#fecaca':'background:var(--faint);color:var(--mid);border-color:var(--line)'}"
        id="${micOn?'btn-mic-stop':'btn-mic-start'}" title="${micOn?'Stop mic':'Start mic'}">${micOn?iconMicOff:iconMicOn}</button>
    </div>`;

  return `<div class="host-full" style="position:relative">
    ${liveNav}
    ${ctrlBar}
    ${studentsPanel}
    <div class="host-bottom">
      ${qNav}
      ${timerRow}
      ${qInfo}
      <div style="flex:1;overflow-y:auto;min-height:0">
        ${isLive
          ?`<div>${liveBars}</div>`
          :keyGrid}
      </div>
      ${actionBtns}
    </div>
    ${schedOverlayHTML()}
    ${haltBombOverlayHTML()}
    ${haltMenuOverlayHTML()}
    ${backupRestoreOverlayHTML()}
    ${standingsOverlayHTML()}
    ${reportsOverlayHTML()}
    ${hostSettingsOverlayHTML()}
    ${kickConfirmModalHTML()}
  </div>`;
}

/* ══════════════════════════════════════
   HOST ENDED
══════════════════════════════════════ */
function hostEndedHTML(){
  const history=S.history||[], parts=S.participants||[];
  const exiledSet=new Set(S.exiledPids||[]);
  const publicParts=[...parts].filter(p=>!exiledSet.has(p.id)).sort((a,b)=>(b.score||0)-(a.score||0));
  const exiledParts=[...parts].filter(p=>exiledSet.has(p.id)).sort((a,b)=>(b.score||0)-(a.score||0));
  const sorted = hostEndedTab==='exiled' ? exiledParts : publicParts;
  const partMap={}; parts.forEach(p=>partMap[p.id]=p);
  const totalQs=history.length;
  const totalLabel=String(totalQs||S.pushedCount||0);

  function buildTable(rows){
    if(!rows.length||!history.length) return '<div class="notice n-neutral">No data recorded.</div>';
    return `<div class="itbl-wrap"><table class="itbl">
      <thead><tr><th>Student</th>${history.map((_,i)=>`<th>Q${i+1}</th>`).join('')}<th>Score</th></tr></thead>
      <tbody>${rows.map(p=>`<tr data-pid="${p.id}"><td><strong>${esc(p.name)}</strong></td>
        ${history.map(h=>{const ans=h.answers[p.id]??null;if(ans===null)return'<td class="c-nil">—</td>';return`<td class="${ans===h.correct?'c-ok':'c-bad'}">${'ABCD'[ans]}${ans===h.correct?' ✓':' ✗'}</td>`;}).join('')}
        <td><strong>${p.score||0}</strong><span style="font-size:.7rem;color:var(--mid)">/${totalLabel}</span></td></tr>`).join('')}
      </tbody></table></div>`;
  }

  const table=buildTable(sorted);
  let detail='';
  if(inspectPid&&partMap[inspectPid]){
    const p=partMap[inspectPid];
    detail=`<div class="detail-wrap"><div class="detail-head"><span><strong>${esc(p.name)}</strong> — ${p.score||0}/${totalLabel}</span><button class="btn btn-ghost btn-sm" id="btn-close-inspect">Close</button></div>
      ${history.map((h,i)=>{const ans=h.answers[p.id]??null;return`<div class="detail-row"><div class="detail-q">Q${i+1}: ${renderMath(h.question.text)}</div>
        <div class="ans-chips">${h.question.options.map((o,oi)=>{let cls='ac-none';if(oi===h.correct)cls='ac-good';if(ans===oi&&oi!==h.correct)cls='ac-bad';const mark=oi===ans?(oi===h.correct?' ✓':' ✗'):'';
          return`<span class="ans-chip ${cls}" style="${oi===ans||oi===h.correct?'font-weight:600':''}">${'ABCD'[oi]}) ${renderMath(o)}${mark}</span>`;}).join('')}${ans===null?'<span class="ans-chip ac-none">No answer</span>':''}
        </div></div>`;}).join('')}
    </div>`;
  }

  const toggleBtns=`<div style="display:flex;gap:6px;margin-bottom:14px">
    <button class="btn btn-sm" id="btn-ended-tab-public" style="flex:1;justify-content:center;font-size:.8rem;${hostEndedTab==='public'?'background:#1d1d22;color:#fff;border-color:#1d1d22':''
}">🏆 Public (${publicParts.length})</button>
    <button class="btn btn-sm" id="btn-ended-tab-exiled" style="flex:1;justify-content:center;font-size:.8rem;${hostEndedTab==='exiled'?'background:#dc2626;color:#fff;border-color:#dc2626':'color:#991b1b;border-color:#fca5a5'
}">🚫 Exiled (${exiledParts.length})</button>
  </div>`;

  return `<div style="position:relative;padding:16px;width:100%;box-sizing:border-box">
    <div class="results-header">
      <h2>Results</h2>
      <div class="results-btns">
        <button class="btn btn-good btn-sm" id="btn-continue-session">▶ Continue</button>
        <button class="btn btn-warn btn-sm" id="btn-halt">⏹ Halt &amp; Dismiss</button>
        <button class="btn btn-ghost btn-sm" id="btn-reset">↺ Reset</button>
      </div>
    </div>
    <div class="notice n-neutral mb3" style="font-size:.79rem">
      <strong>Continue</strong> — return to waiting room &nbsp;·&nbsp; <strong>Halt</strong> — send students home
    </div>
    <p class="muted small mb2">Tap any row to inspect answers.</p>
    ${toggleBtns}${table}${detail}
    ${haltBombOverlayHTML()}
    ${haltMenuOverlayHTML()}
    ${backupRestoreOverlayHTML()}
    ${kickConfirmModalHTML()}
    ${dismissBombOverlayHTML()}
  </div>`;
}

/* ══════════════════════════════════════
   PROFILE PAGE
══════════════════════════════════════ */
function buildRankCardHTML(){
  if(!currentUser) return '';
  const myId = String(currentUser.id || '');
  const myEntry    = allTimeLB ? allTimeLB.find(e => String(e.userId) === myId) : null;
  const myRankAll  = allTimeLB ? allTimeLB.findIndex(e => String(e.userId) === myId) + 1 : 0;
  const totalPlayers = allTimeLB ? allTimeLB.length : 0;
  const totalPts   = myEntry ? (myEntry.totalScore || 0) : 0;
  const medal = _pico('medal',20);
  if(allTimeLB===null)
    return `<div class="pv-rank" id="profile-rank-card"><div class="pv-rank-num" style="color:var(--mid)">…</div><div class="pv-rank-info"><div class="pv-rank-t">All-Time Rank</div><div class="pv-rank-s">Loading leaderboard…</div></div></div>`;
  if(myEntry)
    return `<div class="pv-rank" id="profile-rank-card"><div class="pv-rank-num">#${myRankAll}</div><div class="pv-rank-info"><div class="pv-rank-t">All-Time Rank</div><div class="pv-rank-s">of ${totalPlayers} players · ${totalPts} questions attempted</div></div><span class="pv-rank-ico">${medal}</span></div>`;
  return `<div class="pv-rank" id="profile-rank-card"><div class="pv-rank-num" style="color:var(--mid)">—</div><div class="pv-rank-info"><div class="pv-rank-t">All-Time Rank</div><div class="pv-rank-s">Not yet ranked on the leaderboard</div></div></div>`;
}
/* ── async profile data loader ─────────────────────────────────────────── */
async function loadProfileData(){
  const el=document.getElementById('profile-data-body');
  if(!el) return;
  try{
    const history=await loadHistory();
    if(profileTab==='overview') el.innerHTML=buildOverviewHTML(history);
    else if(profileTab==='history') el.innerHTML=buildHistoryHTML(history);
    requestAnimationFrame(setupProfileCharts);
  }catch(err){
    if(el) el.innerHTML=`<div class="no-data-notice"><span>⚠️</span><b style="color:var(--ink)">Failed to load</b><br><span style="font-size:.75rem;font-family:monospace">${err.message}</span></div>`;
  }
}

function buildOverviewHTML(history){
  if(!history.length)
    return '<div class="no-data-notice"><span>📊</span>No sessions yet. Complete a quiz to see your stats here!</div>';
  const totalCorrect=history.reduce((s,e)=>s+(e.correct||0),0);
  const totalQs=history.reduce((s,e)=>s+(e.total||0),0);
  const accuracy=totalQs?Math.round(totalCorrect/totalQs*100):0;
  const bestScore=Math.max(...history.map(e=>e.score||0));
  const allFastMs=history.map(e=>e.fastestMs).filter(v=>v!=null&&v>0);
  const fastestMs=allFastMs.length?Math.min(...allFastMs):null;
  const fastLabel=fastestMs!=null?(fastestMs<1000?(fastestMs+'ms'):(fastestMs/1000).toFixed(1)+'s'):'—';

  // ── Stat cards (2×2) ──
  const statCards=[
    ['calendar','Sessions',history.length],
    ['target','Accuracy',accuracy+'%'],
    ['trophy','Best Score',bestScore],
    ['zap','Fastest Correct',fastLabel]
  ];
  const statsHTML='<div class="pv-stats">'+statCards.map(([ic,lbl,val])=>
    '<div class="pv-stat"><span class="pv-stat-ico">'+_pico(ic,16)+'</span><div class="pv-stat-num">'+val+'</div><div class="pv-stat-lbl">'+lbl+'</div></div>'
  ).join('')+'</div>';

  // ── Score history bar chart ──
  const last15=[...history].reverse().slice(-15);
  const scores=last15.map(e=>e.score||0);
  const maxScore=Math.max(...scores,1);
  const step=profileNiceStep(maxScore);
  const gridMax=Math.ceil(maxScore/step)*step;
  const W=300,H=120,PL=26,PB=18,PT=10,PR=4;
  const cW=W-PL-PR,cH=H-PT-PB;
  const n=last15.length,bG=cW/n,bW=Math.max(bG*0.5,6);
  const mIdx=scores.indexOf(Math.max(...scores));
  let svgGrid='',svgBars='';
  for(let v=0;v<=gridMax;v+=step){
    const y=PT+cH-(v/gridMax)*cH;
    svgGrid+='<line x1="'+PL+'" x2="'+(W-PR)+'" y1="'+y+'" y2="'+y+'" style="stroke:var(--line)" stroke-width="1"/>'
      +'<text x="'+(PL-4)+'" y="'+(y+3)+'" text-anchor="end" font-size="8" style="fill:var(--mid)">'+v+'</text>';
  }
  last15.forEach((e,i)=>{
    const x=PL+i*bG+bG/2,h=scores[i]>0?(scores[i]/gridMax)*cH:2,y=PT+cH-h;
    const d=new Date(e.date);
    const lbl=d.toLocaleDateString('en',{weekday:'short',month:'short',day:'numeric'});
    const fill=i===mIdx?'style="fill:var(--good)"':'style="fill:var(--mid);opacity:.35"';
    svgBars+='<rect class="bar-rect" x="'+(x-bW/2)+'" y="'+y+'" width="'+bW+'" height="'+h+'" rx="2" '+fill+' data-score="'+scores[i]+'" data-label="'+lbl+'" style="cursor:pointer"/>';
  });
  // (a rect can't carry two style attrs — merge cursor into the fill style)
  svgBars=svgBars.replace(/style="([^"]*)" data-score="([^"]*)" data-label="([^"]*)" style="cursor:pointer"/g,'style="$1;cursor:pointer" data-score="$2" data-label="$3"');
  const barChartHTML='<div class="pv-card"><div class="pv-card-head"><span class="pv-card-title">Score History</span><span class="pv-card-sub">Last '+n+' sessions</span></div>'
    +'<div class="chart-wrap" id="score-chart-wrap"><div class="chart-tooltip" id="score-tooltip"></div>'
    +'<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto;display:block;overflow:visible">'+svgGrid+svgBars+'</svg></div></div>';

  // ── Accuracy trend ──
  const accs=last15.map(e=>e.total?Math.round(e.correct/e.total*100):null);
  const validAccs=accs.filter(v=>v!==null);
  const avgAcc=validAccs.length?Math.round(validAccs.reduce((a,b)=>a+b,0)/validAccs.length):0;
  const pbAcc=Math.max(...validAccs,0);
  const pbAccIdx=accs.indexOf(pbAcc);
  const AW=300,AH=130,AL=26,AB=18,AT=14,AR=4;
  const achW=AW-AL-AR,achH=AH-AT-AB;
  const pts2=accs.map((v,i)=>v!==null?{x:AL+i*(achW/(n-1||1)),y:AT+achH-(v/100)*achH}:null);
  const validPts=pts2.filter(p=>p!==null);
  let linePath='';
  validPts.forEach((p,i)=>{ linePath+=(i?' L':'M')+p.x+','+p.y; });
  const fillPath=validPts.length>1?(linePath+' L'+validPts[validPts.length-1].x+','+(AT+achH)+' L'+validPts[0].x+','+(AT+achH)+' Z'):'';
  let accGrid='';
  [0,25,50,75,100].forEach(v=>{
    const y=AT+achH-(v/100)*achH;
    accGrid+='<line x1="'+AL+'" x2="'+(AW-AR)+'" y1="'+y+'" y2="'+y+'" style="stroke:var(--line)" stroke-width="1" stroke-dasharray="'+(v===0?'none':'3,3')+'"/>'
      +'<text x="'+(AL-4)+'" y="'+(y+3)+'" text-anchor="end" font-size="8" style="fill:var(--mid)">'+v+'</text>';
  });
  const avgY=AT+achH-(avgAcc/100)*achH;
  let dots='';
  accs.forEach((v,i)=>{
    if(v===null) return;
    const p=pts2[i],isPB=i===pbAccIdx,isLast=i===n-1,big=isPB||isLast;
    const d=new Date(last15[i].date);
    const lbl=v+'%  '+d.toLocaleDateString('en',{weekday:'short',month:'short',day:'numeric'});
    dots+='<circle class="acc-dot" cx="'+p.x+'" cy="'+p.y+'" r="'+(big?4:2.5)+'" style="fill:'+(isPB?'var(--good)':'var(--ink)')+';stroke:'+(big?'var(--white)':'none')+';stroke-width:1.5;cursor:pointer" data-label="'+lbl+'"/>';
  });
  const accChartHTML='<div class="pv-card"><div class="pv-card-head"><span class="pv-card-title">Accuracy Trend</span><span class="pv-card-sub">PB '+pbAcc+'% · Avg '+avgAcc+'%</span></div>'
    +'<div class="chart-wrap" id="acc-chart-wrap"><div class="chart-tooltip" id="acc-tooltip"></div>'
    +'<svg viewBox="0 0 '+AW+' '+AH+'" style="width:100%;height:auto;display:block;overflow:visible">'
    +'<defs><linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" style="stop-color:var(--good)" stop-opacity=".3"/><stop offset="100%" style="stop-color:var(--good)" stop-opacity="0"/></linearGradient></defs>'
    +accGrid
    +'<line x1="'+AL+'" x2="'+(AW-AR)+'" y1="'+avgY+'" y2="'+avgY+'" style="stroke:var(--mid)" stroke-width="1" stroke-dasharray="4,3"/>'
    +(fillPath?'<path d="'+fillPath+'" fill="url(#accGrad)"/>':'')
    +(validPts.length>1?'<path d="'+linePath+'" fill="none" style="stroke:var(--good)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>':'')
    +dots+'</svg></div></div>';

  // ── Activity heatmap (15 weeks, real session counts) ──
  const now=new Date(); now.setHours(23,59,59,999);
  const hmStart=new Date(now); hmStart.setDate(hmStart.getDate()-104); hmStart.setHours(0,0,0,0);
  const dayCounts={};
  history.forEach(e=>{ const k=new Date(e.date).toDateString(); dayCounts[k]=(dayCounts[k]||0)+1; });
  const OPS=[0,.25,.45,.7,1];
  let cols='';
  for(let w=0;w<15;w++){
    let cells='';
    for(let day=0;day<7;day++){
      const dt=new Date(hmStart); dt.setDate(dt.getDate()+w*7+day);
      if(dt>now){ cells+='<div class="pv-hcell" style="opacity:.25"></div>'; continue; }
      const cnt=dayCounts[dt.toDateString()]||0;
      const v=cnt===0?0:cnt===1?1:cnt===2?2:cnt<=4?3:4;
      const lbl=dt.toLocaleDateString('en',{month:'short',day:'numeric'})+(cnt?': '+cnt+' session'+(cnt>1?'s':''):'');
      cells+=v===0?'<div class="pv-hcell" title="'+lbl+'"></div>':'<div class="pv-hcell on" style="opacity:'+OPS[v]+'" title="'+lbl+'"></div>';
    }
    cols+='<div class="pv-hcol">'+cells+'</div>';
  }
  const hmHTML='<div class="pv-card"><div class="pv-card-title" style="margin-bottom:12px">Activity</div>'
    +'<div class="pv-heat" id="pv-heat">'+cols+'</div>'
    +'<div class="pv-hleg"><span>Less</span><i class="pv-hcell"></i>'
    +[1,2,3,4].map(v=>'<i class="pv-hcell on" style="opacity:'+OPS[v]+'"></i>').join('')+'<span>More</span></div></div>';

  // ── Breakdown ──
  const avgScore=Math.round(history.reduce((s,e)=>s+(e.score||0),0)/history.length);
  const bestRanks=history.map(e=>e.rank).filter(r=>r>0);
  const bestRank=bestRanks.length?Math.min(...bestRanks):null;
  const since=new Date(history[history.length-1].date).toLocaleDateString('en',{month:'short',day:'numeric',year:'numeric'});
  const rows=[
    ['Avg score per session',avgScore+' pts'],
    ['Personal best accuracy',pbAcc+'%',true],
    bestRank?['Best rank achieved','#'+bestRank]:null,
    ['Total questions seen',totalQs],
    ['Total correct answers',totalCorrect],
    ['Playing since',since]
  ].filter(Boolean);
  const breakdownHTML='<div class="pv-card"><div class="pv-card-title" style="margin-bottom:12px">Breakdown</div>'
    +rows.map(([l,v,good])=>'<div class="pv-row"><span class="pv-row-l">'+l+'</span><span class="pv-row-v'+(good?' good':'')+'">'+v+'</span></div>').join('')+'</div>';

  return statsHTML+barChartHTML+accChartHTML+hmHTML+breakdownHTML+buildRankCardHTML();
}

function buildHistoryHTML(history){
  if(!history.length)
    return '<div class="no-data-notice"><span>📋</span>No sessions recorded yet.</div>';
  const maxScore=Math.max(...history.map(e=>e.score||0));
  const thisYear=new Date().getFullYear();
  const rows=history.map(e=>{
    const d=new Date(e.date);
    const acc=e.total?Math.round(e.correct/e.total*100):null;
    const cls=acc===null?'mid':acc>=70?'good':acc>=45?'mid':'bad';
    const isPB=(e.score||0)===maxScore&&maxScore>0;
    const rankStr=e.rank&&e.participants?('#'+e.rank+' of '+e.participants):e.rank?('#'+e.rank):'';
    const dateStr=d.toLocaleDateString('en',d.getFullYear()===thisYear?{month:'short',day:'numeric'}:{month:'short',day:'numeric',year:'numeric'});
    const timeStr=d.toLocaleTimeString('en',{hour:'numeric',minute:'2-digit'});
    return '<div class="pv-hrow">'
      +'<div class="pv-hdate"><span class="pv-hd1">'+dateStr+'</span><span class="pv-hd2">'+timeStr+'</span></div>'
      +'<div class="pv-hscore"><span>'+(e.score||0)+'</span><span class="pv-hpts">pts</span>'+(isPB?'<span class="pv-hpb">PB</span>':'')+'</div>'
      +'<div class="pv-hrank">'+rankStr+'</div>'
      +'<div class="pv-hacc '+cls+'">'+(acc!==null?acc+'%':'—')+'</div>'
      +'</div>';
  }).join('');
  return '<div class="pv-hcount">'+history.length+' session'+(history.length>1?'s':'')+' recorded</div><div class="pv-hlist">'+rows+'</div>';
}

function profileNiceStep(max){
  const raw=max/5;
  const mag=Math.pow(10,Math.floor(Math.log10(raw||1)));
  const norm=raw/mag;
  const nice=norm<=1?1:norm<=2?2:norm<=5?5:10;
  return Math.max(1,nice*mag);
}
function profileCatmullToCubic(pts){
  if(pts.length<2) return '';
  let d=`M${pts[0].x},${pts[0].y}`;
  for(let i=0;i<pts.length-1;i++){
    const p0=pts[Math.max(i-1,0)], p1=pts[i], p2=pts[i+1], p3=pts[Math.min(i+2,pts.length-1)];
    const cp1x=p1.x+(p2.x-p0.x)/6, cp1y=p1.y+(p2.y-p0.y)/6;
    const cp2x=p2.x-(p3.x-p1.x)/6, cp2y=p2.y-(p3.y-p1.y)/6;
    d+=` C${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
  }
  return d;
}
/* ── Profile identity / password UI state ───────────────────────────────── */
// Limited, curated palette — deliberately not a full color wheel.
const PROFILE_COLORS=['#A3E635','#38BDF8','#F472B6','#FB923C','#C084FC','#F87171','#2DD4BF','#FACC15'];
let identityDirty=false, passwordDirty=false;
let _profileFromChat=false;  // profile was opened from the chat screen
let _pfBase=null;        // last saved/submitted {name, uname, color} — the form is "dirty" when it differs
let _pfColor=null;       // color currently picked in the form

const _PI={ // inline icons (lucide paths)
  clock:'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  user:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  chart:'<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m19 9-5 5-4-4-3 3"/>',
  list:'<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
  lock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  right:'<path d="m9 18 6-6-6-6"/>',
  left:'<path d="m15 18-6-6 6-6"/>',
  calendar:'<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
  target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  trophy:'<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  zap:'<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  medal:'<path d="M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15"/><path d="M11 12 5.12 2.2"/><path d="m13 12 5.88-9.8"/><path d="M8 7h8"/><circle cx="12" cy="17" r="5"/><path d="M12 18v-2h-.5"/>',
  out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>'
};
function _pico(n,s){ s=s||18; return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${_PI[n]}</svg>`; }

const PROFILE_CATEGORIES=[
  {id:'profile', icon:'user',  label:'Profile',  desc:'Display name, username & color'},
  {id:'overview',icon:'chart', label:'Overview', desc:'Stats, charts & activity'},
  {id:'history', icon:'list',  label:'History',  desc:'Past session results'},
  {id:'usage',   icon:'clock', label:'App usage',desc:'Time spent in the app'},
  {id:'account', icon:'lock',  label:'Account',  desc:'Password & sign out'}
];

/* Avatar color — kept on this device, per account */
function _avatarKey(u){ return 'sc-avatar-color:'+String((u&&(u.id||u._id||u.username||u.email))||'me'); }
function getAvatarColor(u){ try{ const c=localStorage.getItem(_avatarKey(u)); return PROFILE_COLORS.includes(c)?c:null; }catch(e){ return null; } }
function saveAvatarColor(u,c){ try{ if(c) localStorage.setItem(_avatarKey(u),c); else localStorage.removeItem(_avatarKey(u)); }catch(e){} }
function applyAvatarColor(el,c){
  if(!el) return;
  if(c){ el.style.background=c; el.style.color='#0e0e12'; }
  else { el.style.background=''; el.style.color=''; }
}

function profileSwatchesHTML(){
  return PROFILE_COLORS.map(c=>`<button type="button" class="pf-sw${c===_pfColor?' on':''}" data-pfcolor="${c}" title="${c}" aria-label="Pick color ${c}" style="background:${c};--sw:${c}"></button>`).join('');
}

function profileCategoryHTML(u){
  if(profileTab==='profile'){
    const isStudent=u.role!=='host';
    const hasUsername=!!u.username;
    const note=isStudent?`<div class="notice n-accent" style="font-size:.77rem;margin-bottom:14px">ℹ️ Name and username changes require host approval before taking effect.</div>`:'';
    const initials=u.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
    return `
    <div class="psec">
      <div class="pf-top">
        <div class="ph-avatar pf-avatar" id="pf-avatar">${esc(initials)}</div>
        <div class="pf-colors">
          <div class="pf-label">Profile color</div>
          <div class="pf-swatches" id="pf-swatches">${profileSwatchesHTML()}</div>
        </div>
      </div>
      ${note}
      <div class="form-row"><label>Display name</label><input class="form-input" id="p-disp-in" maxlength="32" value="${esc(u.name)}" placeholder="Your quiz nickname"/></div>
      <div class="form-row" style="margin-bottom:0"><label>Username</label><div style="position:relative"><input class="form-input" id="p-uname-in" maxlength="30" value="${esc(u.username||'')}" placeholder="your_username" autocapitalize="none" spellcheck="false" style="padding-right:36px"/><span id="p-un-status" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);font-size:.85rem;line-height:1;pointer-events:none"></span></div></div>
      <small id="p-un-hint" style="font-size:.72rem;margin-top:5px;display:block;color:var(--mid)">${hasUsername?'Used for login. Once set it cannot be removed, only changed.':'You haven\'t set one yet — add one to log in without email. It cannot be removed later.'} Letters, numbers, underscores · 3–30 characters.</small>
      <p class="muted" style="font-size:.72rem;margin-top:8px">Display name is shown during quizzes. Profile color is saved on this device.</p>
    </div>
    <div class="form-msg" id="p-prof-msg"></div>
    <div class="pf-savebar hidden" id="pf-savebar">
      <span class="pf-unsaved"><i></i>Unsaved changes</span>
      <div class="pf-save-actions">
        <button class="btn btn-ghost btn-sm" id="btn-pf-discard" type="button">Discard</button>
        <button class="btn btn-dark btn-sm" id="btn-pf-save" type="button">Submit${isStudent?' for approval':''}</button>
      </div>
    </div>`;
  }
  if(profileTab==='account'){
    return `
    <div class="psec">
      <h3>🔑 Change Password</h3>
      <div class="form-row"><label>Current password</label><input class="form-input" type="password" id="p-pw-cur" placeholder="Current password"/></div>
      <div class="form-row"><label>New password</label><input class="form-input" type="password" id="p-pw-new" placeholder="Min 6 characters"/></div>
      <div class="form-row" style="margin-bottom:0"><label>Confirm new</label><input class="form-input" type="password" id="p-pw-new2" placeholder="Repeat new password"/></div>
    </div>
    <div class="form-msg" id="p-pw-msg"></div>
    <div class="pf-savebar hidden" id="pw-savebar">
      <span class="pf-unsaved"><i></i>Unsaved changes</span>
      <div class="pf-save-actions">
        <button class="btn btn-ghost btn-sm" id="btn-pw-discard" type="button">Discard</button>
        <button class="btn btn-dark btn-sm" id="btn-save-pw" type="button">Update password</button>
      </div>
    </div>
    <button class="pcat pcat-danger" id="btn-account-signout" type="button">
      <span class="pcat-ico">${_pico('out')}</span>
      <span class="pcat-txt"><span class="pcat-t">Sign out</span></span>
    </button>`;
  }
  if(profileTab==='usage') return '<div id="usage-me"></div>';
  // overview / history — filled in async by loadProfileData()
  return `<div id="profile-data-body">
      <div style="text-align:center;padding:48px 16px;color:var(--mid)">
        <div style="font-size:1.5rem;margin-bottom:10px;opacity:.4">⏳</div>
        <div style="font-size:.83rem">Loading…</div>
      </div>
    </div>`;
}

function profilePageHTML(){
  const u=currentUser;
  const initials=u.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
  const col=getAvatarColor(u);
  const avStyle=col?` style="background:${col};color:#0e0e12"`:'';
  // Static header — always the last *saved* identity; editing lives in the Profile category
  const hero=`<div class="profile-hero">
      <div class="ph-avatar"${avStyle}>${esc(initials)}</div>
      <div class="ph-info">
        <div class="ph-name">${esc(u.name)}</div>
        <div class="ph-email">${u.email?esc(u.email):''}${u.username?`<span style="color:var(--mid);margin-left:${u.email?'6px':'0'}">· @${esc(u.username)}</span>`:''}</div>
      </div>
    </div>`;

  let body;
  if(profileTab==='menu'||!PROFILE_CATEGORIES.some(c=>c.id===profileTab)){
    body=`<div class="pcat-list">${PROFILE_CATEGORIES.map(c=>`
      <button class="pcat" type="button" data-pcat="${c.id}">
        <span class="pcat-ico">${_pico(c.icon)}</span>
        <span class="pcat-txt"><span class="pcat-t">${c.label}</span><span class="pcat-d">${c.desc}</span></span>
        <span class="pcat-chev">${_pico('right',16)}</span>
      </button>`).join('')}</div>`;
  } else {
    body=`<button class="pcat-back" id="btn-pcat-back" type="button">${_pico('left',14)}<span>Categories</span></button>
    ${profileCategoryHTML(u)}`;
  }
  return `<div class="profile-page">${hero}${body}</div>`;
}

/* ── Profile page behaviour ─────────────────────────────────────────────── */
function profileConfirmDiscard(){
  if((identityDirty||passwordDirty)&&!confirm('You have unsaved changes. Discard them?')) return false;
  identityDirty=false; passwordDirty=false; return true;
}
function profileOpenCategory(cat){
  profileTab=cat; identityDirty=false; passwordDirty=false; _pfBase=null; _pfColor=null;
  render(); window.scrollTo(0,0);
  if(cat==='overview'&&!allTimeLB) fetchLeaderboard('all');
}
function profileCloseCategory(){
  if(!profileConfirmDiscard()) return;
  profileTab='menu'; _pfBase=null; _pfColor=null;
  render(); window.scrollTo(0,0);
}
function profileCheckDirty(){
  const u=currentUser; if(!u||!_pfBase) return;
  const name=(document.getElementById('p-disp-in')?.value||'').trim();
  const uname=(document.getElementById('p-uname-in')?.value||'').trim();
  identityDirty=(name!==_pfBase.name)||(uname!==_pfBase.uname)||(_pfColor!==_pfBase.color);
  document.getElementById('pf-savebar')?.classList.toggle('hidden',!identityDirty);
}
function profilePwCheckDirty(){
  const any=['p-pw-cur','p-pw-new','p-pw-new2'].some(id=>document.getElementById(id)?.value);
  passwordDirty=any;
  document.getElementById('pw-savebar')?.classList.toggle('hidden',!any);
}
async function submitProfileChanges(){
  const u=currentUser; if(!u||!_pfBase) return;
  const msg=document.getElementById('p-prof-msg'); if(!msg) return;
  const btn=document.getElementById('btn-pf-save');
  const name=(document.getElementById('p-disp-in')?.value||'').trim();
  const uname=(document.getElementById('p-uname-in')?.value||'').trim();
  const nameChanged=name!==_pfBase.name, unameChanged=uname!==_pfBase.uname, colorChanged=_pfColor!==_pfBase.color;
  if(nameChanged&&!name){ msg.className='form-msg err'; msg.textContent='Display name required'; return; }
  if(unameChanged){
    if(!uname){ msg.className='form-msg err'; msg.textContent='Username can\'t be removed once set'; return; }
    if(!/^[a-zA-Z0-9_]{3,30}$/.test(uname)){ msg.className='form-msg err'; msg.textContent='Username: 3–30 chars, letters/numbers/underscores only'; return; }
    if(document.getElementById('p-un-status')?.textContent==='🚫'){ msg.className='form-msg err'; msg.textContent='That username is already taken'; return; }
  }
  if(btn) btn.disabled=true;
  const pendingMsgs=[]; let saved=false;
  try{
    if(nameChanged){
      const d=await apiPost('/api/update-name',{displayName:name},true);
      if(d.pending) pendingMsgs.push(d.message); else { saveAuth(d.token,d.user); saved=true; }
    }
    if(unameChanged){
      const d=await apiPost('/api/update-username',{username:uname},true);
      if(d.pending) pendingMsgs.push(d.message); else { saveAuth(d.token,d.user); saved=true; }
    }
    if(colorChanged){ saveAvatarColor(currentUser,_pfColor); saved=true; }
  }catch(e){
    msg.className='form-msg err'; msg.textContent=e.message;
    if(btn) btn.disabled=false; return;
  }
  _pfBase={name,uname,color:_pfColor};
  identityDirty=false;
  document.getElementById('pf-savebar')?.classList.add('hidden');
  if(btn) btn.disabled=false;
  msg.className='form-msg ok';
  msg.textContent=pendingMsgs.length?('⏳ '+pendingMsgs.join(' ')):'✓ Saved!';
  if(saved&&!pendingMsgs.length) setTimeout(()=>{ if(showingProfile&&profileTab==='profile') render(); },700);
  else if(colorChanged) applyAvatarColor(document.getElementById('p-avatar'),getAvatarColor(currentUser));
}
async function submitPasswordChange(){
  const cur=document.getElementById('p-pw-cur')?.value;
  const nw=document.getElementById('p-pw-new')?.value;
  const nw2=document.getElementById('p-pw-new2')?.value;
  const msg=document.getElementById('p-pw-msg'); if(!msg) return;
  if(!cur||!nw||!nw2){ msg.className='form-msg err'; msg.textContent='Fill in all three fields'; return; }
  if(nw!==nw2){ msg.className='form-msg err'; msg.textContent='New passwords do not match'; return; }
  try{
    await apiPost('/api/change-password',{currentPassword:cur,newPassword:nw},true);
    msg.className='form-msg ok'; msg.textContent='✓ Password updated!';
    ['p-pw-cur','p-pw-new','p-pw-new2'].forEach(id=>{ const el=document.getElementById(id); if(el) el.value=''; });
    passwordDirty=false; document.getElementById('pw-savebar')?.classList.add('hidden');
  }catch(e){ msg.className='form-msg err'; msg.textContent=e.message; }
}
function setupProfileForms(){
  if(!showingProfile) return;
  document.querySelectorAll('[data-pcat]').forEach(el=>el.addEventListener('click',()=>profileOpenCategory(el.dataset.pcat)));
  on('btn-pcat-back',profileCloseCategory);
  if(profileTab==='usage') loadMyUsage();
  const u=currentUser;
  if(profileTab==='profile'&&u){
    if(!_pfBase){ _pfColor=getAvatarColor(u); _pfBase={name:u.name,uname:u.username||'',color:_pfColor}; }
    applyAvatarColor(document.getElementById('pf-avatar'),_pfColor);
    document.getElementById('pf-swatches')?.addEventListener('click',e=>{
      const b=e.target.closest('[data-pfcolor]'); if(!b) return;
      // tapping the active swatch again goes back to the default color
      _pfColor=(_pfColor===b.dataset.pfcolor)?null:b.dataset.pfcolor;
      document.getElementById('pf-swatches').innerHTML=profileSwatchesHTML();
      applyAvatarColor(document.getElementById('pf-avatar'),_pfColor);
      profileCheckDirty();
    });
    document.getElementById('p-disp-in')?.addEventListener('input',profileCheckDirty);
    document.getElementById('p-uname-in')?.addEventListener('input',profileCheckDirty);
    on('btn-pf-save',submitProfileChanges);
    on('btn-pf-discard',()=>{ identityDirty=false; _pfBase=null; _pfColor=null; render(); });
    profileCheckDirty();
  }
  if(profileTab==='account'){
    ['p-pw-cur','p-pw-new','p-pw-new2'].forEach(id=>document.getElementById(id)?.addEventListener('input',profilePwCheckDirty));
    on('btn-save-pw',submitPasswordChange);
    on('btn-pw-discard',()=>{ passwordDirty=false; render(); });
    on('btn-account-signout',()=>{ if(confirm('Sign out of this account?')) doLogout(); });
  }
}

/* ══════════════════════════════════════
   PROFILE CHART INTERACTIONS
══════════════════════════════════════ */
let _chartListenerAC = null;
function setupProfileCharts(){
  // Kill any previous tooltip listeners before re-attaching
  if(_chartListenerAC) _chartListenerAC.abort();
  _chartListenerAC = new AbortController();
  const sig = _chartListenerAC.signal;

  function attachTooltip(wrapId, tooltipId, selector, getContent){
    const wrap=document.getElementById(wrapId);
    const tip=document.getElementById(tooltipId);
    if(!wrap||!tip) return;
    let dismissTimer=null;
    const show=(el)=>{
      clearTimeout(dismissTimer);
      const content=getContent(el);
      if(!content) return;
      tip.textContent=content;
      const wrapRect=wrap.getBoundingClientRect();
      const elRect=el.getBoundingClientRect();
      const cx=elRect.left+elRect.width/2-wrapRect.left;
      tip.style.left=Math.max(5,Math.min(95,(cx/wrapRect.width)*100))+'%';
      tip.style.opacity='1';
    };
    const hide=()=>{ tip.style.opacity='0'; };
    wrap.querySelectorAll(selector).forEach(el=>{
      el.addEventListener('mouseenter',()=>show(el),{signal:sig});
      el.addEventListener('mouseleave',hide,{signal:sig});
      el.addEventListener('touchstart',e=>{ e.preventDefault(); show(el); clearTimeout(dismissTimer); dismissTimer=setTimeout(hide,1400); },{passive:false,signal:sig});
    });
  }

  attachTooltip('score-chart-wrap','score-tooltip','.bar-rect',el=>`${el.dataset.score} pts · ${el.dataset.label}`);
  attachTooltip('acc-chart-wrap','acc-tooltip','.acc-dot',el=>el.dataset.label);
}

function attach(){
  if(typeof chatMount==='function') chatMount();   // re-seat the persistent #chatbox into the home screen
  // Click sounds on interactive elements
  document.querySelectorAll('.btn,.key-card,.auth-tab,.home-tab').forEach(el=>
    el.addEventListener('click',playClick,{capture:true,once:true})
  );

  // Auth
  on('tab-login',  ()=>{ authTab='login';  render(); });
  on('tab-register',()=>{ authTab='register'; render(); });
  on('btn-login',   doLogin);
  on('btn-register',doRegister);
  document.getElementById('auth-pw')?.addEventListener('keydown',e=>{ if(e.key==='Enter'){ if(authTab==='login') doLogin(); else doRegister(); }});
  document.getElementById('auth-username')?.addEventListener('keydown',e=>{ if(e.key==='Enter'){ document.getElementById('auth-pw')?.focus(); }});
  // Live username availability check (register tab only)
  if(authTab==='register'){
    _unLastChecked=''; // reset cache on each render
    document.getElementById('auth-username')?.addEventListener('input',e=>{
      liveCheckUsername(e.target.value.trim());
    });
  }

  // Profile dropdown — one-time setup handled in setupOutsideClick() above
  setupOutsideClick();
  on('btn-logout', doLogout);
  on('btn-profile',()=>{ _profileFromChat=!!showingChat; showingChat=false; showingProfile=true; profileTab='menu'; identityDirty=false; passwordDirty=false; _pfBase=null; _pfColor=null; setProfileMenu(false); navPush(); render(); window.scrollTo(0,0); });
  on('btn-profile-back',()=>{ showingProfile=false; render(); });
  on('btn-usage-live',()=>{ showingProfile=true; profileTab='usage'; identityDirty=false; passwordDirty=false; navPush(); render(); window.scrollTo(0,0); });
  document.querySelectorAll('.ptab[data-itab]').forEach(el=>el.addEventListener('click',()=>{
    inspectTab=el.dataset.itab;
    inspectCache=null;
    render();
  }));
  if(showingProfile){
    requestAnimationFrame(setupProfileCharts);
    setupProfileForms();
  }

  on('btn-dismissed-home', doDismissHome);
  on('btn-lb-refresh',()=>{
    // Refresh only the currently visible tab; reset its cache and re-fetch
    const p = homeLbTab;
    if(p==='today')  todayLB=null;
    else if(p==='week') weekLB=null;
    else allTimeLB=null;
    lbFetched[p]=null; lbErrors[p]=null;
    render();
    fetchLeaderboard(p);
  });

  // Home leaderboard tabs — switch tab; fetch lazily only if not yet cached
  document.querySelectorAll('[data-hlb]').forEach(el=>{
    el.addEventListener('click',()=>{
      const p = el.dataset.hlb;
      homeLbTab = p;
      render(); // switch tab immediately (shows cached data or spinner)
      // Fetch only if this tab has never been loaded
      const cached = p==='today' ? todayLB : p==='week' ? weekLB : allTimeLB;
      if(cached === null && lbFetched[p] !== false) fetchLeaderboard(p);
    });
  });

  // Host home button (inside full-window host nav)
  on('btn-host-home', doBack);
  on('btn-pw-back', doBack);
  // Question prev/next inside host controller
  on('btn-q-prev',()=>{ if(selIdx>0){selIdx--;answerKey=questions[selIdx].correct??-1;render();} });
  on('btn-q-next',()=>{ if(selIdx<questions.length-1){selIdx++;answerKey=questions[selIdx].correct??-1;render();} });

  // Nav back button — delegates to shared doBack()
  on('btn-nav-back', doBack);

  // Profile settings
  // Username live availability check in profile settings
  document.getElementById('p-uname-in')?.addEventListener('input', async (e)=>{
    const val=e.target.value.trim();
    const status=document.getElementById('p-un-status');
    const hint=document.getElementById('p-un-hint');
    if(!status)return;
    if(!val||val.length<3){status.textContent='';return;}
    if(!/^[a-zA-Z0-9_]+$/.test(val)){status.textContent='🚫';if(hint)hint.textContent='Letters, numbers, underscores only';return;}
    // If same as current username, no need to check
    if(currentUser?.username&&val.toLowerCase()===currentUser.username.toLowerCase()){status.textContent='✅';if(hint)hint.textContent='This is your current username';return;}
    try{
      const r=await fetch('/api/check-username?username='+encodeURIComponent(val));
      const j=await r.json();
      status.textContent=j.available?'✅':'🚫';
      if(hint)hint.textContent=j.available?'Username is available':'Username is already taken';
    }catch(_){status.textContent='';}
  });

  // Teacher Dashboard event handlers
  // Mic toggle: host enables or mutes a student's mic directly from dashboard
  document.querySelectorAll('.td-mic-toggle').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const pid=btn.dataset.tdPid;
      if(!pid) return;
      const isSpeaking=(typeof hlPid!=='undefined' && hlPid===pid);
      if(isSpeaking){
        // Mute: send host_disable_mic with pid — server resolves to cid
        send({type:'host_disable_mic',pid});
        hlCleanup();  // clears hlPid/hlCid/hlName
        removeActiveSpeakerBanner();
        render();
      } else {
        // Enable: send host_enable_mic with pid — server resolves to cid and relays speak_allowed
        const pName=(S.participants||[]).find(p=>p.id===pid)?.name||'Student';
        hlName=pName;
        hlPid=pid;
        // hlCid will be set when rtc_speaker_offer arrives at host
        send({type:'host_enable_mic',pid});
        showActiveSpeakerBanner(pName); // draggable banner so host can track speaker
        render();
      }
    });
  });
  // Score adjustment +/- buttons
  document.querySelectorAll('.td-adj-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const pid=btn.dataset.adjPid;
      const dir=btn.dataset.adjDir;
      const inp=document.querySelector('.td-adj-val[data-adj-pid="'+pid+'"]');
      const amt=Math.max(1,Math.min(99,parseInt(inp?.value)||1));
      send({type:'adjust_score',pid,delta:dir==='+'?amt:-amt});
    });
  });
  // Freeze / Unfreeze score toggle
  document.querySelectorAll('.td-freeze-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const pid=btn.dataset.freezePid;
      const frozen=btn.dataset.frozen==='1';
      send({type: frozen?'unfreeze_participant':'freeze_participant', pid});
    });
  });
  // Exile / Unexile toggle
  document.querySelectorAll('.td-exile-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const pid=btn.dataset.exilePid;
      const exiled=btn.dataset.exiled==='1';
      send({type: exiled?'unexile_participant':'exile_participant', pid});
    });
  });

  // Landing tabs
  on('ht-home',()=>{ homeSection='home'; render(); });
  on('ht-lb',()=>{
    const wasAlreadyOnLb = homeSection==='leaderboard';
    homeSection='leaderboard';
    if(!wasAlreadyOnLb) homeLbTab='today';
    render();
    // Fetch only tabs that haven't been loaded yet — preserve cached data
    ['today','week','all'].forEach(p=>{
      const cached=p==='today'?todayLB:p==='week'?weekLB:allTimeLB;
      if(cached===null&&lbFetched[p]!==false) fetchLeaderboard(p);
    });
  });

  // Control Panel — box button toggle
  window.openInspect = openInspect;
  window.cpToggle = function(key){
    const panels = ['join','update','notice','users'];
    const btns   = ['join','update','notice','users'];
    panels.forEach(k=>{
      const panel = document.getElementById('cppanel-'+k);
      const btn   = document.getElementById('cpbtn-'+k);
      if(k===key){
        const isOpen = panel && panel.classList.contains('open');
        if(panel) panel.classList.toggle('open',!isOpen);
        if(btn)   btn.classList.toggle('active',!isOpen);
      } else {
        if(panel) panel.classList.remove('open');
        if(btn)   btn.classList.remove('active');
      }
    });
    // New layout: one stage whose height animates to the open panel (panels cross-fade inside it)
    const stage=document.getElementById('cpStage');
    if(stage && document.documentElement.classList.contains('bottom-layout')){
      const openPanel=panels.map(k=>document.getElementById('cppanel-'+k)).find(p=>p&&p.classList.contains('open'));
      stage.classList.toggle('open',!!openPanel);
      stage.style.height=openPanel?openPanel.offsetHeight+'px':'';
    }
  };

  // Control Panel — admin request actions
  on('btn-cp-refresh', ()=>fetchAdminRequests());
  document.querySelectorAll('[data-jr-approve]').forEach(el=>{
    el.addEventListener('click',()=>approveJoinReq(el.dataset.jrApprove));
  });
  document.querySelectorAll('[data-jr-reject]').forEach(el=>{
    el.addEventListener('click',()=>rejectJoinReq(el.dataset.jrReject));
  });
  document.querySelectorAll('[data-ur-approve]').forEach(el=>{
    el.addEventListener('click',()=>approveUpdateReq(el.dataset.urApprove));
  });
  document.querySelectorAll('[data-ur-reject]').forEach(el=>{
    el.addEventListener('click',()=>rejectUpdateReq(el.dataset.urReject));
  });
  bindUsersList();
  // Registered Users panel — delete
  document.querySelectorAll('[data-user-delete]').forEach(el=>{
    el.addEventListener('click',()=>deleteUser(el.dataset.userDelete, el.dataset.userName));
  });
  on('btn-notice-post', async ()=>{
    const txt=document.getElementById('notice-input')?.value||'';
    await postNotice(txt);
  });

  // Landing nav — role-based
  on('go-host', ()=>{ role='host'; hostAuthed=false; navPush(); render(); });
  on('go-selfquiz', ()=>{ location.href='/selfquiz'; });
  on('go-chat', openChat);

  // ── Test Board (host) — home screen now opens straight into Regular or
  //    Syllabus; the old chooser step is gone. ────────────────────────────────
  // Remember the most recently used availability times and pre-fill them every time
  function loadLastAvail(){
    try{ const v=JSON.parse(localStorage.getItem('tc_last_avail')||'{}'); return { from:v.from||'', to:v.to||'' }; }
    catch(e){ return { from:'', to:'' }; }
  }
  function saveLastAvail(from,to){
    try{ localStorage.setItem('tc_last_avail', JSON.stringify({ from:from||'', to:to||'' })); }catch(e){}
  }
  function openTestBoardBase(){
    testBoardOpen=true; testBoardTab='create';
    testHistory=null; testHistoryError=null; testViewId=null; testViewAttempts=null; testAttemptDetail=null;
    tcMode='test'; tcTitle=''; tcSubject=''; tcTimerType='none'; tcTimerValue=0;
    tcQSources=[]; tcQLimit=0; tcRandomize=false; tcTags=['10th']; partOpen=false; partStudent=null; ({from:tcAvailFrom, to:tcAvailTo}=loadLastAvail()); tcMsg='';
  }
  on('btn-tb-home-regular', ()=>{
    openTestBoardBase(); tbSection='regular'; render(); fetchTestHistory();
  });
  on('btn-tb-home-syllabus', ()=>{
    openTestBoardBase(); tbSection='syllabus';
    presets=null; presetsError=null; sylManageMode=false; sylWindowEditing=false;
    sylHostFolderId=null; sylSheet=null; sylSheetName=''; sylSheetMsg=''; sylSheetBusy=false; sylPresetMsg='';
    render();
    fetchPresets(); fetchSylWindow(); fetchNotifCount();
  });
  on('btn-test-board-close', ()=>{ testBoardOpen=false; partOpen=false; partStudent=null; testRescheduleId=null; testRescheduleMsg=''; notifOpen=false; sylSheet=null; render(); });
  on('btn-tb-tab-create', ()=>{ testBoardTab='create'; render(); });
  on('btn-tb-tab-history', ()=>{ testBoardTab='history'; render(); fetchTestHistory(); });
  on('btn-retry-history', ()=>{ fetchTestHistory(); });

  // ── Syllabus window (host) ──────────────────────────────────────────────────
  on('btn-syl-win-edit', ()=>{
    sylWindowDraftFrom = sylWindow?.fromTime || '19:00';
    sylWindowDraftTo   = sylWindow?.toTime   || '00:00';
    sylWindowMsg=''; sylWindowEditing=true; render();
  });
  on('btn-syl-win-cancel', ()=>{ sylWindowEditing=false; sylWindowMsg=''; render(); });
  on('btn-syl-win-save', async ()=>{
    const from = document.getElementById('syl-win-from')?.value || sylWindowDraftFrom;
    const to   = document.getElementById('syl-win-to')?.value   || sylWindowDraftTo;
    if(!from || !to){ sylWindowMsg='Both times are required'; render(); return; }
    sylWindowMsg='Saving…'; render();
    try{
      await apiPost('/api/syllabus-window?localTime='+localHHMM(), { fromTime: from, toTime: to }, true);
      sylWindowEditing=false; sylWindowMsg='';
      await fetchSylWindow();
    }catch(e){ sylWindowMsg=e.message||'Failed to save'; render(); }
  });

  // ── Notifications (host) ─────────────────────────────────────────────────────
  on('btn-notif-open', ()=>{ notifOpen=true; render(); fetchNotifications(); });
  // ── 👥 tag participation (Regular header + Syllabus bar) ──
  on('btn-part-open', ()=>{ partOpen=true; partStudent=null; partHistory=null; partData=null; fetchParticipation(); });
  on('btn-part-close', ()=>{ partOpen=false; partStudent=null; render(); });
  on('btn-part-refresh', ()=>fetchParticipation());
  on('btn-part-back', ()=>{ partStudent=null; partHistory=null; render(); });
  document.querySelectorAll('.part-tag-btn').forEach(b=>b.addEventListener('click',()=>{
    partTag=b.dataset.tag; try{ localStorage.setItem('qz_part_tag',partTag); }catch(e){}
    fetchParticipation();
  }));
  document.querySelectorAll('.part-row').forEach(row=>row.addEventListener('click',()=>{
    partStudent={ id:row.dataset.sid, name:row.dataset.sname }; fetchPartStudentHistory();
  }));
  on('btn-notif-close', ()=>{ notifOpen=false; render(); });
  on('btn-notif-mark-all', async ()=>{
    try{
      const q = notifFilter!=='all' ? '?type='+notifFilter : '';
      await apiPost('/api/notifications/read-all'+q, {}, true);
      await fetchNotifications();
    }catch(e){ showToast(e.message||'Failed to mark as read','bad'); }
  });
  document.querySelectorAll('.notif-filter-btn').forEach(b=>b.addEventListener('click', ()=>{
    notifFilter=b.dataset.filter; render(); fetchNotifications();
  }));
  document.querySelectorAll('.notif-reattempt-btn').forEach(btn=>btn.addEventListener('click', async e=>{
    e.stopPropagation();
    if(btn.disabled) return;
    const id=btn.dataset.notifId, decision=btn.dataset.decision;
    reattemptBusy[id]=true; delete reattemptErr[id]; render();
    try{
      await apiPost('/api/notifications/'+id+'/'+decision+'-reattempt', {}, true);
      showToast(decision==='accept'?'Reattempt accepted — student can retake the test':'Reattempt request rejected', decision==='accept'?'good':'neutral');
    }catch(err){
      reattemptErr[id]=err.message||'Failed to update request';
    }
    delete reattemptBusy[id];
    await fetchNotifications();
  }));
  document.querySelectorAll('.notif-row').forEach(row=>row.addEventListener('click', async ()=>{
    const id=row.dataset.notifId;
    const n=(notifications||[]).find(x=>x._id===id);
    if(!n || n.read) return;
    n.read=true; notifUnreadCount=Math.max(0,notifUnreadCount-1); render();
    try{ await apiPost('/api/notifications/'+id+'/read', {}, true); }catch(e){ /* best-effort */ }
  }));

  // ── Presets (host) ──────────────────────────────────────────────────────────
  on('btn-syl-retry-presets', ()=>{ fetchPresets(); });
  on('btn-syl-manage-toggle', ()=>{ sylManageMode=!sylManageMode; render(); });
  on('btn-syl-create-open', ()=>{
    tcMode='preset-new'; sylEditingPresetId=null;
    tcTitle=''; tcSubject=''; tcTimerType='none'; tcTimerValue=0;
    tcQSources=[]; tcQLimit=0; tcRandomize=false; tcTags=['10th']; tcMsg='';
    render();
  });
  on('btn-pc-back-list', ()=>{ tcMode='test'; sylEditingPresetId=null; tcMsg=''; render(); });
  on('btn-pc-cancel', ()=>{ tcMode='test'; sylEditingPresetId=null; tcMsg=''; render(); });

  document.querySelectorAll('.btn-syl-publish').forEach(b=>b.addEventListener('click', async ()=>{
    const id=b.dataset.presetId;
    sylPresetMsg='Publishing…'; render();
    try{
      await apiPost('/api/presets/'+id+'/publish', {}, true);
      sylPresetMsg='✓ Published — live now for the daily window.';
      await fetchPresets();
    }catch(e){ sylPresetMsg=e.message||'Failed to publish'; render(); }
  }));
  document.querySelectorAll('.btn-syl-delete-preset').forEach(b=>b.addEventListener('click', async ()=>{
    if(!confirm('Delete this preset? Already-published tests from it are unaffected.')) return;
    const id=b.dataset.presetId;
    try{
      await apiDel('/api/presets/'+id);
      await fetchPresets();
    }catch(e){ sylPresetMsg=e.message||'Failed to delete'; render(); }
  }));
  document.querySelectorAll('.btn-syl-edit-preset').forEach(b=>b.addEventListener('click', async ()=>{
    const id=b.dataset.presetId;
    try{
      const r=await fetch('/api/presets/'+id,{headers:{Authorization:'Bearer '+authToken}});
      const d=await r.json();
      if(!r.ok) throw new Error(d.error||'Failed to load preset');
      const full=d.preset;
      tcMode='preset-edit'; sylEditingPresetId=id;
      tcTitle=full.title||''; tcSubject=full.subject||'';
      tcTimerType=full.timerType||'none'; tcTimerValue=full.timerValue||0;
      tcRandomize=!!full.randomize; tcTags=Array.isArray(full.tags)?full.tags.slice():[]; tcMsg='';
      // Preset editing keeps whatever question sources are already baked in —
      // re-picking from GitHub replaces them, same as regular test creation.
      tcQSources = full.questions?.length ? [{
        repo: full.sourceRepo||'', files: full.sourceFiles||[], start: full.sourceStart||0,
        count: full.questions.length, questions: full.questions, label: full.sourceFiles?.join(', ')||'Existing questions',
      }] : [];
      render();
    }catch(e){ sylPresetMsg=e.message||'Failed to load preset for editing'; render(); }
  }));

  // ── Folders (host): open / back / lock / rename / delete / move ─────────────
  const focusSheetInput = ()=>setTimeout(()=>{ const el=document.getElementById('syl-sheet-name'); if(el){ el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 60);
  const closeSylSheet = ()=>{ sylSheet=null; sylSheetName=''; sylSheetMsg=''; sylSheetBusy=false; };

  const openHostFolder = id=>{ sylHostFolderId=id; sylPresetMsg=''; sylManageMode=false; render(); };
  document.querySelectorAll('.syl-host-folder-open').forEach(el=>{
    el.addEventListener('click', ()=>openHostFolder(el.dataset.folderId));
    el.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openHostFolder(el.dataset.folderId); } });
  });
  on('btn-syl-host-folder-back', ()=>{ sylHostFolderId=null; sylPresetMsg=''; sylManageMode=false; render(); });

  // Lock / unlock — takes effect for students immediately (server-enforced).
  document.querySelectorAll('.btn-syl-folder-lock').forEach(b=>b.addEventListener('click', async ()=>{
    if(b.disabled) return;
    const id=b.dataset.folderId, lock=b.dataset.locked!=='1';
    b.disabled=true; b.style.opacity='.6';
    try{
      await apiPut('/api/folders/'+id, { locked: lock }, true);
      sylPresetMsg = lock ? '✓ Folder locked — students see it greyed out and can\'t open it.'
                          : '✓ Folder unlocked — students can open it again.';
      await fetchPresets();
    }catch(e){ sylPresetMsg=e.message||'Failed to update folder'; render(); }
  }));

  on('btn-syl-new-folder', ()=>{ sylSheet={ type:'new-folder' }; sylSheetName=''; sylSheetMsg=''; sylSheetBusy=false; render(); focusSheetInput(); });
  document.querySelectorAll('.btn-syl-folder-rename').forEach(b=>b.addEventListener('click', ()=>{
    const f=sylFoldersHost.find(x=>x._id===b.dataset.folderId); if(!f) return;
    sylSheet={ type:'rename-folder', folderId:f._id }; sylSheetName=f.name; sylSheetMsg=''; sylSheetBusy=false; render(); focusSheetInput();
  }));
  document.querySelectorAll('.btn-syl-folder-delete').forEach(b=>b.addEventListener('click', async ()=>{
    const f=sylFoldersHost.find(x=>x._id===b.dataset.folderId); if(!f) return;
    const n=f.presetCount||0;
    if(!confirm(`Delete the folder "${f.name}"?\n\n${n?`Its ${n} preset${n!==1?'s':''} will NOT be deleted — ${n!==1?'they':'it'} will move back to the top level, and any tests already published from ${n!==1?'them':'it'} will show there for students.`:'It is empty.'}`)) return;
    try{
      await apiDel('/api/folders/'+f._id);
      if(sylHostFolderId===f._id) sylHostFolderId=null;
      sylPresetMsg='✓ Folder deleted.';
      await fetchPresets();
    }catch(e){ sylPresetMsg=e.message||'Failed to delete folder'; render(); }
  }));

  document.querySelectorAll('.btn-syl-move-preset').forEach(b=>b.addEventListener('click', ()=>{
    sylSheet={ type:'move', presetId:b.dataset.presetId }; sylSheetMsg=''; sylSheetBusy=false; render();
  }));
  document.querySelectorAll('.btn-syl-move-dest').forEach(b=>b.addEventListener('click', async ()=>{
    if(b.disabled || !sylSheet?.presetId) return;
    const folderId=b.dataset.folderId||null;
    const destName = folderId ? (sylFoldersHost.find(f=>f._id===folderId)?.name||'folder') : 'the top level';
    sylSheetBusy=true; sylSheetMsg=''; render();
    try{
      await apiPut('/api/presets/'+sylSheet.presetId+'/move', { folderId }, true);
      sylPresetMsg='✓ Moved to '+(folderId?`“${destName}”`:destName)+'.';
      closeSylSheet();
      await fetchPresets();
    }catch(e){ sylSheetBusy=false; sylSheetMsg=e.message||'Failed to move preset'; render(); }
  }));
  // "＋ New folder…" from inside the Move sheet: create it, then move the preset in.
  on('btn-syl-move-newfolder', ()=>{
    sylSheet={ type:'new-folder', presetId:sylSheet?.presetId }; sylSheetName=''; sylSheetMsg=''; sylSheetBusy=false; render(); focusSheetInput();
  });

  on('btn-syl-sheet-cancel', ()=>{ closeSylSheet(); render(); });
  document.getElementById('syl-sheet-name')?.addEventListener('input', e=>{ sylSheetName=e.target.value; });
  document.getElementById('syl-sheet-name')?.addEventListener('keydown', e=>{
    if(e.key==='Enter'){ e.preventDefault(); document.getElementById('btn-syl-sheet-save')?.click(); }
  });
  on('btn-syl-sheet-save', async ()=>{
    if(!sylSheet || sylSheetBusy) return;
    const name=(document.getElementById('syl-sheet-name')?.value ?? sylSheetName).trim();
    sylSheetName=name;
    if(!name){ sylSheetMsg='Enter a folder name'; render(); focusSheetInput(); return; }
    sylSheetBusy=true; sylSheetMsg=''; render();
    try{
      if(sylSheet.type==='rename-folder'){
        await apiPut('/api/folders/'+sylSheet.folderId, { name }, true);
        sylPresetMsg='✓ Folder renamed.';
      } else {
        const d=await apiPost('/api/folders', { name }, true);
        if(sylSheet.presetId){
          try{
            await apiPut('/api/presets/'+sylSheet.presetId+'/move', { folderId:d.folder._id }, true);
            sylPresetMsg=`✓ Folder “${name}” created and preset moved into it.`;
          }catch(moveErr){
            // Folder exists now — don't leave the sheet open to retry (that would hit "already exists").
            sylPresetMsg=`Folder “${name}” was created, but the preset couldn't be moved: ${moveErr.message||'try Move again'}`;
          }
        } else sylPresetMsg=`✓ Folder “${name}” created.`;
      }
      closeSylSheet();
      await fetchPresets();
    }catch(e){ sylSheetBusy=false; sylSheetMsg=e.message||'Failed to save folder'; render(); focusSheetInput(); }
  });

  // Create Test form inputs — use 'input' so state syncs while typing (fixes publish always-disabled bug)
  document.getElementById('tc-title')?.addEventListener('input', e=>{ tcTitle=e.target.value; /* no render() — avoids destroying the input mid-type */ });
  document.getElementById('tc-title')?.addEventListener('blur',  ()=>render());
  document.getElementById('tc-subject')?.addEventListener('input', e=>{ tcSubject=e.target.value; });
  document.querySelectorAll('.tc-timer-type').forEach(b=>b.addEventListener('click',()=>{
    // Preserve whatever value was typed before the re-render wipes the input
    const liveVal = parseInt(document.getElementById('tc-timer-val')?.value);
    if(!isNaN(liveVal)) tcTimerValue = liveVal;
    tcTimerType=b.dataset.timer;
    if(tcTimerType==='none') tcTimerValue=0;
    render();
  }));
  const tcValEl=document.getElementById('tc-timer-val');
  if(tcValEl) tcValEl.addEventListener('input',()=>{ tcTimerValue=parseInt(tcValEl.value)||0; });

  on('btn-tc-load-src', ()=>{
    tcBrowserResetSelection();
    tcBrowserOpen=true; tcBrowserSubj=null; tcBrowserFiles=null; tcBrowserLoading=false; tcBrowserErr='';
    render();
    tcBrowserInit();
  });
  on('btn-tc-clear-src', ()=>{ tcQSources=[]; tcQLimit=0; tcMsg=''; render(); });
  // Remove individual source by index
  document.querySelectorAll('.btn-tc-remove-src').forEach(b=>b.addEventListener('click',()=>{
    const i=parseInt(b.dataset.srcIdx);
    if(!isNaN(i)){ tcQSources.splice(i,1); render(); }
  }));
  // Randomize toggle
  on('btn-tc-randomize', ()=>{ tcRandomize=!tcRandomize; render(); });
  document.querySelectorAll('.tc-tag-btn').forEach(b=>b.addEventListener('click',()=>{
    const t=b.dataset.tag; tcTags = tcTags.includes(t) ? tcTags.filter(x=>x!==t) : [...tcTags,t]; render();
  }));
  // Availability pickers
  document.getElementById('tc-avail-from')?.addEventListener('change',e=>{ tcAvailFrom=e.target.value; });
  document.getElementById('tc-avail-to')?.addEventListener('change',e=>{ tcAvailTo=e.target.value; });

  // ── Embedded GitHub browser (inside Test Board overlay) ───────────────────
  // Back button: if drilled into a subject go up to subject list; otherwise
  // return to Test Board Create tab.
  // Going up a level keeps the checked files; leaving the browser entirely clears them.
  on('btn-tc-browser-back', ()=>{
    if(tcBrowserSubj){
      tcBrowserSubj=null; tcBrowserFiles=null; tcBrowserErr=''; render();
    } else {
      tcBrowserCancel();
    }
  });
  // Close X: dismiss the whole browser and go back to Test Board Create tab.
  // Cancel (top right): unchecks everything and returns to the Test Board.
  on('btn-tc-browser-close', tcBrowserCancel);
  // Add (top right): adds every checked file, across all folders.
  on('btn-tc-browser-add', tcBrowserAddSelected);
  // Retry after an error.
  on('btn-tc-browser-retry', ()=>{
    tcBrowserErr='';
    if(tcBrowserSubj) tcBrowserDrillSubject(tcBrowserSubj);
    else tcBrowserInit();
  });
  // Subject folder cards.
  document.querySelectorAll('[data-tc-subj]').forEach(el=>{
    el.addEventListener('click', ()=> tcBrowserDrillSubject(el.dataset.tcSubj));
    el.addEventListener('keydown', e=>{
      if(e.key==='Enter'||e.key===' '){ e.preventDefault(); tcBrowserDrillSubject(el.dataset.tcSubj); }
    });
  });
  // File checkboxes — update in place (no full re-render, so scroll position stays).
  document.querySelectorAll('.tc-file-chk').forEach(el=>{
    el.addEventListener('change',()=>{
      tcBrowserToggleFile(el.dataset.tcFile, el.dataset.tcFname, tcBrowserSubj, el.checked);
      const row=el.closest('.tc-file-row');
      if(row){
        row.classList.toggle('tc-checked',el.checked);
        row.style.borderColor=el.checked?'#6366f1':'var(--line)';
        row.style.background=el.checked?'#ede9fe':'var(--white)';
      }
      const addBtn=document.getElementById('btn-tc-browser-add'), n=tcBrowserSelCount();
      if(addBtn){ addBtn.disabled=!n; addBtn.textContent=n?`Add (${n})`:'Add'; }
    });
  });
  // Per-file question amount  saved as you type, applied when publishing / saving.
  // Blank = use every question in that file. The footer only shows the running total.
  document.querySelectorAll('.tc-src-use').forEach(inp=>{
    const i=parseInt(inp.dataset.srcIdx);
    inp.addEventListener('input',()=>{
      const src=tcQSources[i]; if(!src) return;
      const v=parseInt(inp.value);
      src.use=(v>0)?Math.min(v,src.questions.length):0;
      const line=document.getElementById('tc-total-line'); if(line) line.innerHTML=tcTotalLineHTML();
      const pb=document.getElementById('btn-tc-publish'); if(pb) pb.textContent=tcPublishLabel();
    });
    inp.addEventListener('change',()=>{ render(); });
  });
  on('btn-tc-publish', async ()=>{
    const titleVal=(document.getElementById('tc-title')?.value||tcTitle).trim();
    const subjectVal=(document.getElementById('tc-subject')?.value||tcSubject).trim();
    if(!titleVal){ tcMsg='Title is required'; render(); return; }
    if(!tcQSources.length){ tcMsg='No questions selected'; render(); return; }
    // Merge all sources in order. Regular tests bake in a one-time shuffle
    // now; presets keep the original order and store randomize:true instead,
    // so the server re-shuffles fresh on every future Publish.
    // Each file contributes either all of its questions or its own random pick of `use` questions
    let allQs = tcQSources.flatMap(src=> tcSrcEff(src)<src.questions.length ? tcRandomPick(src.questions, tcSrcEff(src)) : src.questions);
    if(tcMode==='test' && tcRandomize) allQs = allQs.slice().sort(()=>Math.random()-.5);
    if(!allQs.length){ tcMsg='No questions found in selected sources'; render(); return; }
    const timerEl = document.getElementById('tc-timer-val');
    const timerVal = tcTimerType==='total'
      ? (parseInt(timerEl?.value)||tcTimerValue)*60
      : (parseInt(timerEl?.value)||tcTimerValue);
    const commonFields = {
      title:titleVal, subject:subjectVal,
      timerType:tcTimerType, timerValue:timerVal,
      questions:allQs, randomize:tcRandomize, tags:tcTags.slice(),
      sourceRepo:tcQSources[0]?.repo||'',
      sourceFiles:tcQSources.flatMap(s=>s.files||[]),
      sourceStart:tcQSources[0]?.start||0,
      sourceCount:allQs.length,
    };
    if(tcMode==='test'){
      tcMsg='Publishing…'; render();
      try{
        // Time-only inputs (HH:MM) → resolve to today's date in the BROWSER's
        // timezone, then send real UTC ISO strings. 'To' rolls to the next day
        // when it is not later than 'From' (e.g. 22:00 → 01:00).
        const [availFromIso, availToIso] = timesToIso(tcAvailFrom, tcAvailTo);
        saveLastAvail(tcAvailFrom, tcAvailTo);
        await apiPost('/api/tests',{
          ...commonFields,
          availFrom:availFromIso,
          availTo:availToIso,
        },true);
        tcMsg='✓ Test published!';
        tcTitle=''; tcSubject=''; tcTimerType='none'; tcTimerValue=0;
        tcQSources=[]; tcQLimit=0; tcRandomize=false; tcTags=['10th']; ({from:tcAvailFrom, to:tcAvailTo}=loadLastAvail());
        await fetchTestHistory();
        testBoardTab='history';
      }catch(e){ tcMsg=e.message||'Failed to publish'; }
      render();
      return;
    }
    // ── Preset create / edit ──────────────────────────────────────────────────
    tcMsg = tcMode==='preset-edit' ? 'Saving…' : 'Creating…'; render();
    try{
      if(tcMode==='preset-edit'){
        await apiPut('/api/presets/'+sylEditingPresetId, commonFields, true);
        sylPresetMsg='✓ Preset updated.';
      } else {
        // Created while inside a folder → filed straight into it.
        await apiPost('/api/presets', { ...commonFields, folderId: sylHostFolderId||null }, true);
        sylPresetMsg='✓ Preset created.';
      }
      tcMode='test'; sylEditingPresetId=null;
      tcTitle=''; tcSubject=''; tcTimerType='none'; tcTimerValue=0;
      tcQSources=[]; tcQLimit=0; tcRandomize=false; tcTags=['10th']; tcMsg='';
      await fetchPresets();
    }catch(e){ tcMsg=e.message||'Failed to save preset'; render(); }
  });

  // History actions
  document.querySelectorAll('.tb-view-btn').forEach(b=>b.addEventListener('click',async()=>{
    testViewId=b.dataset.testId; testViewAttempts=null; testAttemptDetail=null;
    render();
    try{
      const r=await fetch('/api/tests/'+testViewId+'/attempts',{headers:{Authorization:'Bearer '+authToken}});
      testViewAttempts=(await r.json()).attempts||[];
    }catch(e){ testViewAttempts=[]; }
    render();
  }));
  // Reschedule: open modal pre-filled with the test's current window
  function timesToIso(fromHM, toHM){
    const at=(hm,addDays)=>{
      const [h,m]=hm.split(':').map(Number);
      const d=new Date(); d.setHours(h,m,0,0);
      if(addDays) d.setDate(d.getDate()+addDays);
      return d;
    };
    const f=fromHM?at(fromHM,0):null;
    let t=toHM?at(toHM,0):null;
    if(t){
      const ref=f||new Date();
      if(t<=ref) t=at(toHM,1);
    }
    return [f?f.toISOString():null, t?t.toISOString():null];
  }
  function toDatetimeLocal(iso){
    if(!iso) return '';
    const d=new Date(iso);
    if(isNaN(d.getTime())) return '';
    const pad=n=>String(n).padStart(2,'0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  document.querySelectorAll('.tb-resched-btn').forEach(b=>b.addEventListener('click',()=>{
    testRescheduleId=b.dataset.testId;
    testRescheduleFrom=toDatetimeLocal(b.dataset.from);
    testRescheduleTo=toDatetimeLocal(b.dataset.to);
    testRescheduleMsg='';
    testRescheduleBusy=false;
    render();
  }));
  document.getElementById('tr-avail-from')?.addEventListener('change',e=>{ testRescheduleFrom=e.target.value; });
  document.getElementById('tr-avail-to')?.addEventListener('change',e=>{ testRescheduleTo=e.target.value; });
  on('btn-tr-cancel', ()=>{ testRescheduleId=null; testRescheduleMsg=''; render(); });
  on('btn-tr-save', async()=>{
    const fromVal = document.getElementById('tr-avail-from')?.value ?? testRescheduleFrom;
    const toVal   = document.getElementById('tr-avail-to')?.value   ?? testRescheduleTo;
    testRescheduleBusy=true; testRescheduleMsg=''; render();
    try{
      const r=await fetch('/api/tests/'+testRescheduleId+'/schedule',{
        method:'PUT',
        headers:{'Content-Type':'application/json','Authorization':'Bearer '+authToken},
        body:JSON.stringify({ availFrom:timesToIso(fromVal,toVal)[0], availTo:timesToIso(fromVal,toVal)[1] })
      });
      const d=await r.json();
      if(!r.ok) throw new Error(d.error||'Failed to reschedule');
      testRescheduleBusy=false;
      testRescheduleId=null;
      saveLastAvail(fromVal, toVal);
      await fetchTestHistory();
      showToast('✓ Test rescheduled','good');
    }catch(e){
      testRescheduleBusy=false;
      testRescheduleMsg=e.message||'Failed to reschedule';
    }
    render();
  });

  document.querySelectorAll('.tb-toggle-btn').forEach(b=>b.addEventListener('click',async()=>{
    const newStatus=b.dataset.status==='active'?'closed':'active';
    try{
      await fetch('/api/tests/'+b.dataset.testId+'/status',{method:'PUT',headers:{'Content-Type':'application/json','Authorization':'Bearer '+authToken},body:JSON.stringify({status:newStatus})});
      await fetchTestHistory();
    }catch(e){}
    render();
  }));
  document.querySelectorAll('.tb-del-btn').forEach(b=>b.addEventListener('click',async()=>{
    if(!confirm('Delete this test and all its attempts?')) return;
    try{
      await fetch('/api/tests/'+b.dataset.testId,{method:'DELETE',headers:{Authorization:'Bearer '+authToken}});
      await fetchTestHistory();
    }catch(e){}
    render();
  }));
  // Screenshot: same printable-HTML-in-new-tab approach as the live quiz's
  // final leaderboard export (btn-host-lb-export), applied to a planned
  // test's attempts (its "aftermath") instead of the live session's scores.
  on('btn-tb-lb-export', ()=>{
    const test = testHistory?.find(t=>t._id===testViewId)||{};
    const attempts = testViewAttempts||[];
    if(!attempts.length){ showToast('No results to export.','bad'); return; }
    const dateStr = new Date().toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
    const medals = ['🥇','🥈','🥉'];
    const rows = attempts.map((a,i)=>{
      const total=(a.correct||0)+(a.incorrect||0)+(a.skipped||0);
      const pct = total>0 ? ((a.score||0)/total*100).toFixed(1)+'%' : '';
      return `<tr class="${i<3?'top'+i:''}">
        <td class="rank">${medals[i]||('#'+(i+1))}</td>
        <td class="name">${esc(a.userName||'Anonymous')}</td>
        <td class="score">${a.score||0}<span class="total">/${total||'?'}</span></td>
        <td class="pct">${pct}</td>
      </tr>`;
    }).join('');
    const html=`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/>
<title>SCC ${esc(test.title||'Test')} — Results</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Segoe UI',Arial,sans-serif;background:#fff;color:#111;padding:32px 24px;max-width:680px;margin:0 auto}
  h1{font-size:1.7rem;font-weight:800;margin-bottom:4px;text-align:center}
  .meta{text-align:center;font-size:.85rem;color:#666;margin-bottom:28px}
  table{width:100%;border-collapse:collapse;margin-top:8px}
  th{background:#111;color:#fff;padding:10px 14px;text-align:left;font-size:.8rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em}
  td{padding:9px 14px;border-bottom:1px solid #e5e5e5;font-size:.9rem;vertical-align:middle}
  tr.top0 td{background:#fffbeb;font-weight:700}
  tr.top1 td{background:#f8f8f8;font-weight:600}
  tr.top2 td{background:#f9f5ff;font-weight:600}
  td.rank{font-size:1.1rem;width:52px}
  td.score{font-weight:700;white-space:nowrap}
  span.total{font-weight:400;font-size:.75rem;color:#888;margin-left:2px}
  td.pct{color:#555;font-size:.8rem}
  @media print{body{padding:12px}button{display:none!important}}
</style></head><body>
<h1>📋 ${esc(test.title||'Test')} <span style="font-size:1rem;font-weight:600;color:#666">— Results</span></h1>
<div class="meta">Shadab Coaching Centre &nbsp;·&nbsp; ${dateStr} &nbsp;·&nbsp; ${attempts.length} student${attempts.length!==1?'s':''}${test.subject?` &nbsp;·&nbsp; ${esc(test.subject)}`:''}</div>
<table>
  <thead><tr><th>Rank</th><th>Student</th><th>Score</th><th>%</th></tr></thead>
  <tbody>${rows}</tbody>
</table>
<div style="margin-top:24px;text-align:center"><button onclick="window.print()" style="padding:10px 28px;background:#111;color:#fff;border:none;border-radius:8px;font-size:.9rem;font-weight:700;cursor:pointer">🖨️ Print / Save as PDF</button></div>
</body></html>`;
    const win=window.open('','_blank');
    if(win){ win.document.write(html); win.document.close(); setTimeout(()=>win.print(),400); }
    else showToast('Pop-up blocked — please allow pop-ups and try again.','bad');
  });

  on('btn-tb-back-list', ()=>{ testViewId=null; testViewAttempts=null; testAttemptDetail=null; render(); });
  on('btn-tb-back-attempts', ()=>{ testAttemptDetail=null; render(); });

  document.querySelectorAll('.tb-attempt-row').forEach(row=>row.addEventListener('click',async()=>{
    testAttemptDetail=null; render();
    try{
      const r=await fetch('/api/tests/'+testViewId+'/attempts/'+row.dataset.attemptId,{headers:{Authorization:'Bearer '+authToken}});
      testAttemptDetail=await r.json();
    }catch(e){ showToast('Failed to load','bad'); }
    render();
  }));

  // ── Available Tests (student) — home screen opens straight into Regular or
  //    Syllabus now; the old chooser step is gone. ───────────────────────────
  on('btn-at-home-regular', ()=>{
    availTestsOpen=true; atSection='regular'; availTestsTab='available'; availTests=null; myAttempts=null; render();
    fetchAvailTests(); fetchMyAttempts();
  });
  on('btn-at-home-syllabus', ()=>{
    availTestsOpen=true; atSection='syllabus'; sylStudentTab='available'; sylTests=null; sylLoadError=false; sylFolders=[]; sylOpenFolderId=null; myAttempts=null; render();
    fetchMyAttempts();
    fetchSylWindow().then(()=>{ if(sylWindow?.isOpen) fetchSylTests(); });
  });
  on('btn-avail-tests-close', ()=>{ availTestsOpen=false; sylOpenFolderId=null; atTest=null; atAttemptId=null; atAnswers=[]; if(atTimerHandle){clearInterval(atTimerHandle);atTimerHandle=null;} if(availCountdownHandle){clearInterval(availCountdownHandle);availCountdownHandle=null;} render(); });

  // Student per-test leaderboard has been removed — students now go straight
  // to their own results in the Attempted tab, no leaderboard button/overlay.
  on('btn-at-tab-available', ()=>{ availTestsTab='available'; render(); });
  on('btn-at-tab-attempted', ()=>{ availTestsTab='attempted'; render(); });
  on('btn-syl-tab-available', ()=>{
    sylStudentTab='available'; render();
    if(sylWindow?.isOpen && !sylTests) fetchSylTests();
  });
  on('btn-syl-tab-attempted', ()=>{ sylStudentTab='attempted'; render(); fetchMyAttempts(); });

  // Syllabus folders (student) — open a folder / go back. Opening re-fetches
  // so a folder the host locked a moment ago is caught before it's entered.
  const openSylFolder = id=>{ sylOpenFolderId=id; render(); fetchSylTests(); };
  document.querySelectorAll('.syl-folder-open').forEach(el=>{
    el.addEventListener('click', ()=>openSylFolder(el.dataset.folderId));
    el.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openSylFolder(el.dataset.folderId); } });
  });
  document.querySelectorAll('.at-review-btn').forEach(b=>b.addEventListener('click', ()=>openAttemptReview(b.dataset.attemptId)));
  on('btn-at-review-close', ()=>{ atReview=null; render(); });
  on('btn-syl-retry', ()=>{
    sylLoadError=false; render();
    fetchSylWindow().then(()=>{ if(sylWindow?.isOpen) fetchSylTests(); });
  });
  on('btn-syl-folder-back', ()=>{ sylOpenFolderId=null; render(); });

  document.querySelectorAll('.reattempt-btn').forEach(btn=>btn.addEventListener('click', async ()=>{
    if(btn.disabled) return;
    const testId=btn.dataset.testId;
    delete sylReattemptMsg[testId];
    btn.disabled=true; btn.style.opacity='.6'; btn.textContent='Requesting…';
    try{
      await apiPost('/api/tests/'+testId+'/request-reattempt', {}, true);
      await fetchMyAttempts();
    }catch(e){
      sylReattemptMsg[testId]=e.message||'Failed to request reattempt';
      render();
    }
  }));

  // ── Start / Rejoin a test ───────────────────────────────────────────────────
  // The server always returns the SAME in-progress attempt for a given
  // student+test (created on first Start, found again on every later tap of
  // the now-renamed "Rejoin" button) — so closing the app, losing signal, or
  // switching devices can never reset the clock or wipe answers already given.
  document.querySelectorAll('.at-start-btn').forEach(btn=>btn.addEventListener('click',async()=>{
    if(btn.disabled || atLoadingId) return;
    const testId = btn.dataset.testId;
    const label = btn.textContent;
    atLoadingId = testId; btn.disabled = true; btn.textContent = 'Loading…';
    try{
      const takeUrl = '/api/tests/'+testId+'/take' + (atSection==='syllabus' ? '?localTime='+localHHMM() : '');
      const r = await fetchTimed(takeUrl, {headers:{Authorization:'Bearer '+authToken}}, 20000);
      const data = await r.json();
      if(r.status===403){
        showToast(data.error||'This test is not available right now','neutral');
        if(atSection==='syllabus') await fetchSylTests(); else await fetchAvailTests();
        return;
      }
      if(r.status===409){
        if(data.autoSubmitted){
          showToast(`⏱ Time ran out while you were away — auto-submitted. Score: ${data.result?.score??'?'}/${data.result?.total??'?'}`,'neutral');
          if(atSection==='syllabus'){ sylStudentTab='attempted'; await fetchMyAttempts(); await fetchSylTests(); }
          else { availTestsTab='attempted'; await fetchMyAttempts(); await fetchAvailTests(); }
        } else {
          showToast('Already submitted','neutral');
        }
        return;
      }
      const test = data.test, attempt = data.attempt;
      atTest=test; atAttemptId=attempt.id;
      atTest.delays = data.delays || null; // host-set pauses (Customize panel)
      atAnswers = test.questions.map((_,i)=> attempt.answers[i] ?? null);
      atReportOpen=-1; atAutoAdvancing=false; atRevealData=null;
      clearTimeout(atNextHandle); atNextHandle=null; // never carry a pending advance into a new attempt
      atBeepedSeconds=new Set();

      // Server-backed anchor — identical on every rejoin, so the deadline never moves.
      atStartTime = new Date(attempt.startedAt).getTime();

      // Resume at the furthest question the server has on record. The server
      // already fast-forwards currentQIdx/questionStartedAt past any fully
      // elapsed question slots (see perQuestionCatchup in routes.js), so we
      // just take its word for both — no re-deriving from a fixed formula
      // that assumes every question used its full time budget.
      atQIdx = Math.min(Math.max(attempt.currentQIdx||0,0), test.questions.length-1);
      atQStartTime = attempt.questionStartedAt ? Math.min(new Date(attempt.questionStartedAt).getTime(), Date.now()) : Date.now();
      atQPausedElapsed = 0;

      if(data.resuming) showToast('↻ Rejoined — picking up where you left off. The clock kept running.', 'neutral');

      // Prevent navigation / refresh while test is active
      window._atUnloadGuard = e=>{ e.preventDefault(); e.returnValue=''; return ''; };
      window.addEventListener('beforeunload', window._atUnloadGuard);

      // ── Cleanup any previous interval ────────────────────────────────────
      if(atTimerHandle){ clearInterval(atTimerHandle); atTimerHandle=null; }

      // ── Server-backed timer interval (1 s ticks) ─────────────────────────
      if(test.timerType==='total'){
        atTimerHandle = setInterval(()=>{
          if(!atTest){ clearInterval(atTimerHandle); return; }
          const elapsed = (Date.now()-atStartTime)/1000;
          const rem = Math.max(0,(test.timerValue||0)-elapsed);
          atTimeLeft = Math.ceil(rem);
          // Countdown beeps at 3 / 2 / 1 seconds left
          if(rem <= 3 && rem > 0){
            const s = Math.ceil(rem);
            if(!atBeepedSeconds.has(s)){
              atBeepedSeconds.add(s);
              playBeep(s===1?1200:880, s===1?0.25:0.15);
            }
          }
          if(rem <= 0){ clearInterval(atTimerHandle); atTimerHandle=null; doSubmitTest(); }
        }, 500); // 500 ms for tighter beep timing

      } else if(test.timerType==='perQuestion'){
        atTimerHandle = setInterval(()=>{
          if(!atTest){ clearInterval(atTimerHandle); return; }
          // atQStartTime is the real moment THIS question became visible —
          // never a fixed multiple of the test start — so time left over
          // from an earlier question can never extend this one.
          const elapsed = atAutoAdvancing
            ? atQPausedElapsed / 1000          // frozen during the reveal
            : (Date.now()-atQStartTime)/1000;
          const rem = Math.max(0,(test.timerValue||0)-elapsed);
          atPerQLeft = Math.ceil(rem);
          if(rem <= 3 && rem > 0){
            const s = Math.ceil(rem);
            if(!atBeepedSeconds.has(s)){
              atBeepedSeconds.add(s);
              playBeep(s===1?1200:880, s===1?0.25:0.15);
            }
          }
          if(rem <= 0 && !atAutoAdvancing){
            atAutoAdvancing = true;
            atPersistProgress(atQIdx, atAnswers[atQIdx] ?? null);
            atAdvanceQuestion();
          }
        }, 500);
      }

      // ── Start smooth RAF loop for timer bar ───────────────────────────────
      requestAnimationFrame(atTimerRAF);

      render();
    }catch(e){
      showToast('Could not load the test — check your internet and tap again','bad');
      btn.disabled = false; btn.textContent = label;
    }
    finally{ atLoadingId = null; }
  }));

  // ── Option tap — instant green/red reveal + sound (no network wait), then
  //    a pause (report button stays visible) before auto-advancing. ──────
  document.querySelectorAll('.opt-card[data-at-opt]').forEach(el=>el.addEventListener('click', ()=>{
    if(!atTest || atAutoAdvancing) return;
    const chosen = parseInt(el.dataset.atOpt);
    if(isNaN(chosen)) return;
    if(atAnswers[atQIdx]!==null && atAnswers[atQIdx]!==undefined) return; // already locked in

    const q = atTest.questions[atQIdx];
    const correctIdx = q.correct;
    const isCorrect = chosen === correctIdx;

    atAnswers[atQIdx] = chosen;
    atAutoAdvancing = true;
    // Snapshot elapsed against this question's real start anchor so the freeze
    // value is consistent with what the interval/RAF compute when unfrozen.
    atQPausedElapsed = Date.now() - atQStartTime;
    atRevealData = {chosen, correct:correctIdx, isCorrect};
    render();
    playResultSound(isCorrect);

    atPersistProgress(atQIdx, chosen); // saves in the background — doesn't block the reveal

    // Pause length is set by the host (Customize panel); 3 s / 5 s if absent.
    // Syllabus can also skip ahead with Next.
    const waitSec = isCorrect ? (atTest.delays?.correct ?? 3) : (atTest.delays?.wrong ?? 5);
    clearTimeout(atNextHandle);
    atNextHandle = setTimeout(atAdvanceQuestion, waitSec * 1000);
  }));

  // Syllabus only: move on as soon as the student is ready
  on('btn-at-next', atAdvanceQuestion);

  // ── Inline report — no modal, no confirmation, instant send ──────────────
  document.querySelectorAll('.at-report-btn').forEach(btn=>btn.addEventListener('click',async()=>{
    const qIdx = parseInt(btn.dataset.qIdx??atQIdx);
    btn.disabled=true; btn.textContent='Sending…';
    try{
      const r = await fetch('/api/tests/'+atTest._id+'/report',{
        method:'POST',
        headers:{'Content-Type':'application/json','Authorization':'Bearer '+authToken},
        body:JSON.stringify({questionIdx:qIdx, reportedAnswer:atAnswers[qIdx]??null, note:''})
      });
      const data = await r.json().catch(()=>({}));
      if(!r.ok) throw new Error(data?.error || `HTTP ${r.status}`);
      showToast('🚩 Question reported — thanks!','good');
    }catch(e){ showToast('Failed to send report — please try again','bad'); btn.disabled=false; btn.textContent='Report this question'; }
  }));

  // Cleanup helper (called by doSubmitTest)
  window._atCleanupTimer = ()=>{
    if(atTimerHandle){ clearInterval(atTimerHandle); atTimerHandle=null; }
    window.removeEventListener('beforeunload', window._atUnloadGuard);
    atTest=null; atAttemptId=null; atAnswers=[]; atRevealData=null; atAutoAdvancing=false; atBeepedSeconds=new Set();
  };
  on('go-join',  ()=>{
    role='participant';
    fetchSchedules();
    navPush(); render();
  });
  on('btn-back-home',()=>{ role=null; myName=null; myPid=null; render(); });

  // Host pass
  // btn-pw-back handled above via doBack
  on('btn-pw-ok',  doHostLogin);
  document.getElementById('pw-in')?.addEventListener('keydown',e=>{ if(e.key==='Enter') doHostLogin(); });
  document.getElementById('pw-in')?.focus();

  // Student join (no name input now — uses account name)
  on('btn-enter', doJoin);

  // Leave
  on('btn-leave',()=>{ if(confirm('Leave the session?')) send({type:'leave'}); });

  // Resource browser / upload panel
  on('btn-browse', browseRepo);

  // Folder cards — single tap = chapter overlay only (editing moved to /editor page)
  document.querySelectorAll('.folder-card[data-folder-name]').forEach(el=>{
    const name=el.dataset.folderName;
    el.addEventListener('click', ()=>{ openFolderOverlay(name); });
    el.addEventListener('keydown', e=>{
      if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openFolderOverlay(name); return; }
      const all=[...document.querySelectorAll('.folder-card[data-folder-name]')];
      const i=all.indexOf(el);
      if(e.key==='ArrowRight'||e.key==='ArrowDown'){ e.preventDefault(); all[(i+1)%all.length]?.focus(); }
      if(e.key==='ArrowLeft'||e.key==='ArrowUp')  { e.preventDefault(); all[(i-1+all.length)%all.length]?.focus(); }
    });
  });

  // + New folder card
  on('btn-new-folder-card', ()=>{
    if(!showNewFolderCard){ showNewFolderCard=true; render(); setTimeout(()=>document.getElementById('new-folder-name')?.focus(),40); }
  });
  on('btn-cancel-new-folder', ()=>{ showNewFolderCard=false; render(); });
  on('btn-create-folder', async ()=>{
    await createFolder();
    showNewFolderCard=false;
    // also refresh subjects list
    browseRepo();
  });

  // Editing has moved to /editor page — no manage overlay bindings needed here

  // Host settings overlay
  on('btn-host-settings', ()=>{ hostSettingsOpen=true; render(); setTimeout(()=>document.getElementById('btn-settings-close')?.focus(),50); });
  on('btn-settings-close', ()=>{ hostSettingsOpen=false; render(); });
  document.getElementById('host-settings-overlay')?.addEventListener('click', e=>{
    if(e.target.id==='host-settings-overlay'){ hostSettingsOpen=false; render(); }
  });

  // Generate tab — folder card: open chapter overlay
  function openFolderOverlay(name){
    folderOverlaySubject=name;
    const subj=subjects.find(s=>s.name===name);
    folderOverlayDraft={};
    if(subj){ subj.files.forEach(f=>{ folderOverlayDraft[f.name]={selected:f.selected,count:f.count||0}; }); }
    if(subj&&!subj.filesLoaded) loadSubjectFiles(name);
    render();
  }
  document.querySelectorAll('[data-folder-open]').forEach(el=>{
    el.addEventListener('click', ()=> openFolderOverlay(el.dataset.folderOpen));
    el.addEventListener('keydown', e=>{
      if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openFolderOverlay(el.dataset.folderOpen); return; }
      const all=[...document.querySelectorAll('[data-folder-open]')];
      const i=all.indexOf(el);
      if(e.key==='ArrowRight'||e.key==='ArrowDown'){ e.preventDefault(); all[(i+1)%all.length]?.focus(); }
      if(e.key==='ArrowLeft'||e.key==='ArrowUp'){ e.preventDefault(); all[(i-1+all.length)%all.length]?.focus(); }
    });
  });

  // Chapter overlay — cancel
  on('btn-ch-cancel', ()=>{ folderOverlaySubject=null; folderOverlayDraft={}; render(); });

  // Chapter overlay — save (commit draft back to subjects)
  on('btn-ch-save', ()=>{
    const subj=subjects.find(s=>s.name===folderOverlaySubject);
    if(subj){
      document.querySelectorAll('[data-ch-cnt]').forEach(inp=>{
        const fn=inp.dataset.chCnt;
        if(folderOverlayDraft[fn]) folderOverlayDraft[fn].count=Math.max(0,parseInt(inp.value)||0);
      });
      subj.files.forEach(f=>{
        const d=folderOverlayDraft[f.name];
        if(d){ f.selected=d.selected; f.count=d.count; }
      });
    }
    folderOverlaySubject=null; folderOverlayDraft={};
    render();
  });

  // Chapter overlay — clear all (patch in place, no full re-render)
  on('btn-ch-clear', ()=>{
    Object.keys(folderOverlayDraft).forEach(k=>{ folderOverlayDraft[k].selected=false; });
    document.querySelectorAll('[data-ch-toggle]').forEach(el=>{
      el.classList.remove('sel');
      const chk=el.querySelector('.ch-check'); if(chk) chk.innerHTML='';
      const inp=el.querySelector('.ch-count');
      if(inp){ inp.remove(); const sp=document.createElement('span'); sp.style.width='44px'; el.appendChild(sp); }
    });
  });

  // Chapter overlay — backdrop click to cancel
  document.getElementById('ch-overlay-backdrop')?.addEventListener('click', e=>{
    if(e.target.id==='ch-overlay-backdrop'){ folderOverlaySubject=null; folderOverlayDraft={}; render(); }
  });

  // Chapter overlay — toggle chapter row (no full re-render — patch in place to prevent flicker)
  document.querySelectorAll('[data-ch-toggle]').forEach(el=>{
    el.addEventListener('click', e=>{
      if(e.target.tagName==='INPUT') return;
      const fn=el.dataset.chToggle;
      if(!folderOverlayDraft[fn]) folderOverlayDraft[fn]={selected:false,count:0};
      const nowSel=!folderOverlayDraft[fn].selected;
      folderOverlayDraft[fn].selected=nowSel;

      // Patch the row class
      el.classList.toggle('sel', nowSel);

      // Patch the checkbox
      const chk=el.querySelector('.ch-check');
      if(chk) chk.innerHTML=nowSel?'<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20,6 9,17 4,12"/></svg>':'';

      // Patch the count input / spacer
      const existingInput=el.querySelector('.ch-count');
      const existingSpacer=el.querySelector('span[style*="width:44px"]');
      if(nowSel && !existingInput){
        if(existingSpacer) existingSpacer.remove();
        const inp=document.createElement('input');
        inp.className='ch-count'; inp.type='number'; inp.min='0'; inp.max='999';
        inp.value=folderOverlayDraft[fn].count||''; inp.placeholder='all';
        inp.dataset.chCnt=fn; inp.title='0 or blank = all questions';
        inp.onclick=ev=>ev.stopPropagation();
        inp.addEventListener('change',()=>{ folderOverlayDraft[fn].count=Math.max(0,parseInt(inp.value)||0); });
        el.appendChild(inp);
      } else if(!nowSel && existingInput){
        existingInput.remove();
        const sp=document.createElement('span');
        sp.style.width='44px'; el.appendChild(sp);
      }
    });
  });

  // Chapter overlay — count inputs (update draft without re-render)
  document.querySelectorAll('[data-ch-cnt]').forEach(inp=>{
    inp.addEventListener('change', ()=>{
      const fn=inp.dataset.chCnt;
      if(!folderOverlayDraft[fn]) folderOverlayDraft[fn]={selected:true,count:0};
      folderOverlayDraft[fn].count=Math.max(0,parseInt(inp.value)||0);
    });
  });

  on('btn-gen', ()=>{
    hostTimerSeconds=Math.max(0,parseInt(document.getElementById('timer-sec-input')?.value)||0);
    generateQuiz();
  });
  on('btn-toggle-random', ()=>{
    hostTimerSeconds=Math.max(0,parseInt(document.getElementById('timer-sec-input')?.value)||0);
    hostRandomize=!hostRandomize;
    render();
  });
  on('btn-reload',()=>{ questions=[]; selIdx=-1; answerKey=-1; subjects=[]; expandedSubject=null; repoPath=null; folderOverlaySubject=null; folderOverlayDraft={}; folderManageSubject=null; showNewFolderCard=false; manageFolder=null; manageFile=null; manageFolderFiles=[]; manageEditMode=null; manageNewFileName=''; editingContent=''; editingSha=null; uploadMsg=''; editorFullscreen=false; haltedTotalLabel=''; reportsOverlayOpen=false; expandedReportRid=null; editingReportRid=null; editReportDraft={}; hostRandomize=false; render(); });

  // Timer input (live)
  document.getElementById('timer-sec-live')?.addEventListener('change',e=>{ hostTimerSeconds=Math.max(0,parseInt(e.target.value)||0); });
  // Host open session — re-authenticate if needed, then open
  on('btn-open-session',()=>{
    if(ws?.readyState===1){
      // Re-send set_host first to ensure server has host role, then open_session
      // This handles edge cases where WS reconnected but role wasn't confirmed
      if(HOST_PASSWORD_INPUT) send({type:'set_host',password:HOST_PASSWORD_INPUT});
      setTimeout(()=>send({type:'open_session'}), HOST_PASSWORD_INPUT?80:0);
      const btn=document.getElementById('btn-open-session');
      if(btn){ btn.textContent='Opening…'; btn.disabled=true; btn.style.opacity='.6'; }
    } else {
      showToast('Not connected to server.\nCheck your connection and try again.','bad');
    }
  });

  // Sidebar toggles
  on('sb-toggle-q',     ()=>{ sidebarQOpen=!sidebarQOpen; render(); });
  on('sb-toggle-stud',  ()=>{ sidebarStudOpen=!sidebarStudOpen; render(); });
  on('sb-toggle-sched', ()=>{ sidebarSchedOpen=!sidebarSchedOpen; render(); });
  on('btn-sched-nav',   ()=>{ sidebarSchedOpen=!sidebarSchedOpen; render(); });
  on('btn-sched-close', ()=>{ sidebarSchedOpen=false; render(); });
  on('btn-standings-open',  ()=>{ showStandingsOverlay=true;  render(); });
  on('btn-standings-close', ()=>{ showStandingsOverlay=false; render(); });

  // Q selection
  document.querySelectorAll('.q-row[data-qi]').forEach(el=>
    el.addEventListener('click',()=>{ if(S.status==='question'||S.status==='revealed') return; selIdx=+el.dataset.qi; answerKey=questions[selIdx]?.correct??-1; render(); })
  );

  // Answer key
  document.querySelectorAll('.key-card[data-key]').forEach(el=>{
    el.addEventListener('click', ()=>{ answerKey=+el.dataset.key; render(); });
    el.addEventListener('keydown', e=>{
      if(e.key==='Enter'||e.key===' '){ e.preventDefault(); el.click(); return; }
      const all=[...document.querySelectorAll('.key-card[data-key]')];
      const idx=all.indexOf(el);
      // Arrow keys navigate the 2×2 grid: Right/Down = next, Left/Up = prev
      const delta={'ArrowRight':1,'ArrowDown':2,'ArrowLeft':-1,'ArrowUp':-2};
      if(delta[e.key]!==undefined){
        e.preventDefault();
        const next=all[(idx+delta[e.key]+all.length)%all.length];
        next?.focus();
      }
    });
  });

  // Push question (with debounce to prevent stuck)
  on('btn-push',()=>{
    if(pushing||selIdx<0||answerKey<0) return;
    const t=Math.max(0,parseInt(document.getElementById('timer-sec-live')?.value)||hostTimerSeconds);
    pushing=true;
    send({type:'push_question',question:questions[selIdx],correct:answerKey,timerSeconds:t,totalQuestions:questions.length});
    // Safety: reset push flag after 4s if no state update comes
    pushTimeout=setTimeout(()=>{ pushing=false; pushTimeout=null; render(); },4000);
    render();
  });

  on('btn-reveal',()=>send({type:'reveal'}));
  on('btn-next',  ()=>{ send({type:'clear'}); selIdx=selIdx+1<questions.length?selIdx+1:-1; answerKey=selIdx>=0?(questions[selIdx]?.correct??-1):-1; });
  on('btn-end',   ()=>{ if(confirm('End session and show results?')) send({type:'end_session'}); });
  on('btn-reset', ()=>{ if(confirm('Reset everything?')){ send({type:'reset'}); questions=[]; selIdx=-1; answerKey=-1; inspectPid=null; hostEndedTab='public'; subjects=[]; repoPath=null; stopMic(); cumulativeAnswerTimes={}; render(); } });
  on('btn-close-inspect',()=>{ inspectPid=null; render(); });
  on('btn-ended-tab-public',()=>{ hostEndedTab='public'; render(); });
  on('btn-ended-tab-exiled',()=>{ hostEndedTab='exiled'; render(); });

  // ── SELECT QUESTION button — auto-selects question text so host can search it ──
  on('btn-select-question',()=>{
    // Try to find the question text element in the host preview panel
    const qEls = document.querySelectorAll('.host-q-panel p, .q-panel p, [data-q-text]');
    let target = qEls[0];
    // Fallback: find any <p> in the question area that has meaningful text
    if(!target){
      document.querySelectorAll('p').forEach(p=>{
        const t = p.innerText||p.textContent||'';
        if(t.length > 8 && !target) target = p;
      });
    }
    if(!target) { showToast('No question text found to select.','neutral'); return; }
    try{
      const range = document.createRange();
      range.selectNodeContents(target);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      showToast('📋 Question text selected — now copy and search!','good');
    }catch(e){ showToast('Could not select text.','bad'); }
  });

  // ── KICK student — event delegation on kick buttons in student rows ──
  document.querySelectorAll('.btn-kick-student').forEach(btn=>{
    btn.addEventListener('click', e=>{
      e.stopPropagation();
      kickConfirmPid  = btn.dataset.kickPid;
      kickConfirmName = btn.dataset.kickName || 'this student';
      render();
    });
  });

  // Kick modal confirm / cancel
  on('btn-kick-confirm',()=>{
    if(!kickConfirmPid){ kickConfirmPid=null; kickConfirmName=''; render(); return; }
    send({ type:'kick_student', pid: kickConfirmPid });
    showToast(`🚫 ${kickConfirmName} has been kicked.`,'neutral');
    kickConfirmPid=null; kickConfirmName='';
    render();
  });
  on('btn-kick-cancel',()=>{ kickConfirmPid=null; kickConfirmName=''; render(); });

  // Host ended — Continue
  on('btn-continue-session',()=>{ send({type:'continue_session'}); hostEndedTab='public'; });
  // Halt: show halt menu directly (bomb only plays on Stop & Dismiss)
  on('btn-halt',()=>{ showingHaltMenu=true; render(); });

  // Stop & Dismiss: server builds authoritative final leaderboard from its own gameScores
  // and sends it to every student inside the kicked message
  on('btn-stop-dismiss',()=>{
    showingHaltMenu=false;
    showingHaltBomb=true; render();
    // Play stop.mp3 alongside animation (fuse sound)
    playMp3('stop.mp3');
    // BOOM visual at 1.2s
    setTimeout(()=>{
      const lbl=document.getElementById('bomb-label');
      const bomb=document.getElementById('bomb-emoji');
      if(lbl) lbl.textContent='💥 BOOM!';
      if(bomb){ bomb.style.animation='bombGrow .2s ease-in both'; bomb.style.filter='drop-shadow(0 0 28px #f97316)'; }
      const wrap=document.getElementById('blast-rings-wrap');
      if(wrap){
        [[0,'rgba(251,146,60,.7)',80],[70,'rgba(253,186,116,.5)',120],[150,'rgba(254,215,170,.35)',160]].forEach(([delay,col,size])=>{
          const r=document.createElement('div'); r.className='blast-ring';
          r.style.cssText='width:'+size+'px;height:'+size+'px;margin-left:-'+(size/2)+'px;margin-top:-'+(size/2)+'px;background:'+col+';animation-delay:'+delay+'ms';
          wrap.appendChild(r);
        });
      }
      const panel=document.querySelector('#main-view>div')||document.body;
      panel.style.animation='screenShake .35s ease both';
      setTimeout(()=>{ if(panel) panel.style.animation=''; },370);
    }, 1200);
    if(haltBombTimer){ clearTimeout(haltBombTimer); }
    haltBombTimer=setTimeout(()=>{
      showingHaltBomb=false; haltBombTimer=null;
      // Deduplicate by userId so leave/rejoin after reset doesn't double-count scores
      const gcores=S.gameScores||[], parts=S.participants||[];
      const exiledSet=new Set(S.exiledPids||[]);
      const mergedByKey={}, pidToKey={};
      gcores.forEach(g=>{
        const key=g.userId?'u_'+g.userId:'p_'+g.id;
        if(!mergedByKey[key]) mergedByKey[key]={name:g.name,score:g.total,exiled:false};
        pidToKey[g.id]=key;
      });
      parts.forEach(p=>{
        const key=p.userId?'u_'+p.userId:'p_'+p.id;
        const isExiled=exiledSet.has(p.id);
        if(mergedByKey[key]){
          // Only add live score for this pid if it's the canonical key (not a stale banked pid)
          if(!pidToKey[p.id]||pidToKey[p.id]===key) mergedByKey[key].score+=(p.score||0);
          mergedByKey[key].name=p.name;
          if(isExiled) mergedByKey[key].exiled=true;
        } else {
          mergedByKey[key]={name:p.name,score:p.score||0,exiled:isExiled};
        }
      });
      const allList=Object.values(mergedByKey);
      const publicList=allList.filter(g=>!g.exiled).map(g=>({name:g.name,score:g.score})).sort((a,b)=>b.score-a.score);
      const exiledList=allList.filter(g=>g.exiled).map(g=>({name:g.name,score:g.score})).sort((a,b)=>b.score-a.score);
      // Use grandTotalPushed (includes sub-sessions) + current pushedCount as the true total
      const totalQ=(S.grandTotalPushed||0)+(S.pushedCount||0);
      hostShutdownLeaderboard={public:publicList, exiled:exiledList, totalQ};
      hostShutdownLbTab='public';
      send({type:'shutdown'}); render();
    }, 2000);
  });

  on('btn-halt-cancel',()=>{
    if(haltBombTimer){ clearTimeout(haltBombTimer); haltBombTimer=null; }
    showingHaltBomb=false; showingHaltMenu=false; render();
  });

  // ── BACKUP RESTORE ────────────────────────────────────────────────────────
  // "Restore Today's Scores" in halt menu → open overlay and load backup list
  on('btn-restore-backup', async ()=>{
    showingHaltMenu=false;
    showingBackupOverlay=true;
    backupOverlayState={ list:[], loading:true, error:null, restoredMsg:null };
    render();
    try {
      const r = await fetch('/api/session-backup', { headers:{ Authorization:'Bearer '+authToken } });
      const d = await r.json();
      if(!r.ok) throw new Error(d.error||'Failed to fetch backup');
      backupOverlayState.loading=false;
      backupOverlayState.list=d.participants||[];
      if(!d.found) backupOverlayState.error='No backup found for today\'s window (5 AM–5 AM IST).';
    } catch(e){
      backupOverlayState.loading=false;
      backupOverlayState.error=e.message||'Failed to load backup.';
    }
    render();
  });

  // "Import & Restore These Scores" — fire the WS restore command
  on('btn-confirm-restore', ()=>{
    backupOverlayState.loading=true;
    backupOverlayState.error=null;
    render();
    send({ type:'restore_backup' });
    // Result comes back via backup_restore_result WS message
  });

  // Close backup overlay
  on('btn-close-backup-overlay', ()=>{
    showingBackupOverlay=false;
    backupOverlayState={ list:[], loading:false, error:null, restoredMsg:null };
    render();
  });

  on('btn-host-lb-close',()=>{ hostShutdownLeaderboard=null; hostShutdownLbTab='public'; render(); });

  // Switch between Public / Exiled tabs on the post-halt final leaderboard
  on('btn-shutdown-lb-tab-public',()=>{ hostShutdownLbTab='public'; render(); });
  on('btn-shutdown-lb-tab-exiled',()=>{ hostShutdownLbTab='exiled'; render(); });

  // Screenshot: open a long printable HTML page of the final leaderboard in a new tab
  on('btn-host-lb-export',()=>{
    const lb = hostShutdownLeaderboard;
    if(!lb){ showToast('No leaderboard data to export.','bad'); return; }
    const modeLabel = hostShutdownLbTab==='exiled' ? 'Exiled' : 'Public';
    const entries = hostShutdownLbTab==='exiled' ? (lb.exiled||[]) : (lb.public||[]);
    if(!entries.length){ showToast('No '+modeLabel.toLowerCase()+' leaderboard data to export.','bad'); return; }
    const totalQ = lb.totalQ || S.grandTotalPushed || S.pushedCount || 0;
    const totalStr = totalQ>0?String(totalQ):'?';
    const dateStr = new Date().toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
    const medals = ['🥇','🥈','🥉'];
    const rows = entries.map((p,i)=>{
      const pct = totalQ>0 ? ((p.score||0)/totalQ*100).toFixed(1)+'%' : '';
      return `<tr class="${i<3?'top'+i:''}">
        <td class="rank">${medals[i]||('#'+(i+1))}</td>
        <td class="name">${p.name||'—'}</td>
        <td class="score">${p.score||0}<span class="total">/${totalStr}</span></td>
        <td class="pct">${pct}</td>
      </tr>`;
    }).join('');
    const html=`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/>
<title>SCC Final Leaderboard — ${modeLabel}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Segoe UI',Arial,sans-serif;background:#fff;color:#111;padding:32px 24px;max-width:680px;margin:0 auto}
  h1{font-size:1.7rem;font-weight:800;margin-bottom:4px;text-align:center}
  .meta{text-align:center;font-size:.85rem;color:#666;margin-bottom:28px}
  table{width:100%;border-collapse:collapse;margin-top:8px}
  th{background:#111;color:#fff;padding:10px 14px;text-align:left;font-size:.8rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em}
  td{padding:9px 14px;border-bottom:1px solid #e5e5e5;font-size:.9rem;vertical-align:middle}
  tr.top0 td{background:#fffbeb;font-weight:700}
  tr.top1 td{background:#f8f8f8;font-weight:600}
  tr.top2 td{background:#f9f5ff;font-weight:600}
  td.rank{font-size:1.1rem;width:52px}
  td.score{font-weight:700;white-space:nowrap}
  span.total{font-weight:400;font-size:.75rem;color:#888;margin-left:2px}
  td.pct{color:#555;font-size:.8rem}
  @media print{body{padding:12px}button{display:none!important}}
</style></head><body>
<h1>🏆 Final Leaderboard <span style="font-size:1rem;font-weight:600;color:${modeLabel==='Exiled'?'#dc2626':'#666'}">(${modeLabel})</span></h1>
<div class="meta">Shadab Coaching Centre &nbsp;·&nbsp; ${dateStr} &nbsp;·&nbsp; ${entries.length} student${entries.length!==1?'s':''} &nbsp;·&nbsp; ${totalStr} question${totalQ!==1?'s':''}</div>
<table>
  <thead><tr><th>Rank</th><th>Student</th><th>Score</th><th>%</th></tr></thead>
  <tbody>${rows}</tbody>
</table>
<div style="margin-top:24px;text-align:center"><button onclick="window.print()" style="padding:10px 28px;background:#111;color:#fff;border:none;border-radius:8px;font-size:.9rem;font-weight:700;cursor:pointer">🖨️ Print / Save as PDF</button></div>
</body></html>`;
    const win=window.open('','_blank');
    if(win){ win.document.write(html); win.document.close(); setTimeout(()=>win.print(),400); }
    else showToast('Pop-up blocked — please allow pop-ups and try again.','bad');
  });
  on('btn-shutdown',()=>{ if(confirm('Shut down session?')) send({type:'shutdown'}); });

  document.querySelectorAll('.itbl tbody tr[data-pid]').forEach(row=>
    row.addEventListener('click',()=>{ inspectPid=row.dataset.pid; render(); })
  );

  // Mic
  on('btn-mic-start',()=>hbStart());
  on('btn-mic-stop', ()=>hbStop());

  // Answer options
  document.querySelectorAll('.opt-card[data-opt]').forEach(el=>
    el.addEventListener('click',()=>{
      if(S.myAnswer!==null&&S.myAnswer!==undefined) return;
      if(S.status==='revealed') return;
      if(el.classList.contains('locked')) return;
      // Prevent re-answering after refresh: save locally before server confirms
      try{
        const _qKey='qans_'+(S.questionPushedAt||'');
        if(sessionStorage.getItem(_qKey)!==null) return;
        sessionStorage.setItem(_qKey, String(+el.dataset.opt));
      }catch(_){}
      // Record how many seconds since question was pushed — with sub-second precision
      // Use clockOffset to correct for server/client clock skew (same fix as the timer display).
      const ms = S.questionPushedAt ? (Date.now()+clockOffset)-S.questionPushedAt : null;
      const secs = ms!==null ? parseFloat(Math.max(0,ms/1000).toFixed(2)) : null;
      myLastAnswerTime = secs;
      if(secs!==null && myPid) localAnswerTimes[myPid]=secs; // precise click-time for self
      send({type:'answer',idx:+el.dataset.opt, ...(secs!==null?{timeTaken:secs}:{})});
    })
  );

  // ── STUDENT: Report wrong answer button ──────────────────────────────────
  on('btn-report-q', ()=>{
    const q=S.question; if(!q) return;
    if(myReportedQuestions.has(q.text)) return;
    myReportedQuestions.add(q.text);
    send({type:'report_question',question:q,correct:S.correct??null,reportedAnswer:S.myAnswer??null});
    const btn=document.getElementById('btn-report-q');
    if(btn){ btn.disabled=true; btn.innerHTML='&#10003; Reported — thanks!'; btn.style.color='var(--good)'; btn.style.borderColor='var(--good)'; }
  });

  // ── STUDENT: Raise hand button ───────────────────────────────────────────
  on('btn-raise-hand', ()=>{
    send({type:'raise_hand', name:myName||currentUser?.name||'Student'});
    const btn=document.getElementById('btn-raise-hand');
    if(btn){ btn.disabled=true; btn.style.opacity='.5'; setTimeout(()=>{ btn.disabled=false; btn.style.opacity=''; },10000); }
  });

  // ── STUDENT: Done Speaking button — ends own (non-forced) speaking turn ─
  on('btn-end-speak', ()=>{
    if(typeof srEndSelf==='function') srEndSelf();
  });

  // ── STUDENT: Thumbs up button — notifies host with 👍 on their row ───────
  on('btn-thumbs-up', ()=>{
    send({type:'thumb_up', pid:myPid, name:myName||currentUser?.name||'Student'});
    const btn=document.getElementById('btn-thumbs-up');
    if(btn){
      btn.textContent='👍🏻✓'; btn.style.opacity='.5'; btn.disabled=true;
      setTimeout(()=>{ btn.textContent='👍🏻'; btn.style.opacity=''; btn.disabled=false; },8000);
    }
  });

  updateMicDot();

  // Global host keyboard shortcuts — re-attach fresh on every render
  document.removeEventListener('keydown', hostKeyDown);
  if(role==='host'&&hostAuthed) document.addEventListener('keydown', hostKeyDown);

  // ── HOST: Reports overlay ─────────────────────────────────────────────────
  on('btn-reports-open', ()=>{ reportsOverlayOpen=true; render(); });
  on('btn-reports-close',()=>{ reportsOverlayOpen=false; editingReportRid=null; editReportDraft={}; render(); });

  // Expand/collapse individual report card
  document.querySelectorAll('[data-r-expand]').forEach(el=>{
    el.addEventListener('click', e=>{
      if(e.target.closest('[data-r-dismiss]')||e.target.closest('[data-r-edit]')||e.target.closest('[data-r-delete]')||e.target.closest('[data-r-ask-gpt]')||e.target.closest('[data-r-ask-claude]')) return;
      const rid=+el.dataset.rExpand;
      if(expandedReportRid===rid){ expandedReportRid=null; editingReportRid=null; editReportDraft={}; }
      else { expandedReportRid=rid; editingReportRid=null; editReportDraft={}; }
      render();
    });
  });

  // Dismiss report
  document.querySelectorAll('[data-r-dismiss]').forEach(el=>{
    el.addEventListener('click', e=>{
      e.stopPropagation();
      const rid=+el.dataset.rDismiss;
      send({type:'dismiss_report', rid});
      if(expandedReportRid===rid){ expandedReportRid=null; editingReportRid=null; editReportDraft={}; }
    });
  });

  // Delete question from GitHub source file
  document.querySelectorAll('[data-r-delete]').forEach(el=>{
    el.addEventListener('click', async e=>{
      e.stopPropagation();
      const rid=+el.dataset.rDelete;
      const rep=receivedReports.find(r=>r.rid===rid);
      if(!rep||!rep.question) return;
      const q=rep.question;
      const label=(q.text||'').slice(0,80)+(q.text&&q.text.length>80?'…':'');
      if(!confirm(`Delete this question from GitHub?\n\n"${label}"\n\nThis will permanently remove it from the source file. This cannot be undone.`)) return;
      // Show working state
      el.textContent='Deleting…'; el.disabled=true;
      const msgEl=document.getElementById('report-edit-msg');
      if(msgEl){ msgEl.style.color='var(--mid)'; msgEl.textContent='Deleting question from GitHub…'; }
      const result=await deleteQuestionFromGitHub(q);
      if(result.ok){
        // Dismiss the report too since question no longer exists
        send({type:'dismiss_report', rid});
        if(expandedReportRid===rid){ expandedReportRid=null; editingReportRid=null; editReportDraft={}; }
        showToast('🗑 Question deleted from GitHub source file.','good');
      } else {
        el.textContent='Delete Q'; el.disabled=false;
        if(msgEl){ msgEl.style.color='var(--bad)'; msgEl.textContent='Delete failed: '+(result.error||'Unknown error'); }
        showToast('❌ Delete failed: '+(result.error||'Unknown error'),'bad');
      }
    });
  });

  // Ask ChatGPT / Ask Claude about a reported question
  document.querySelectorAll('[data-r-ask-gpt]').forEach(el=>{
    el.addEventListener('click', e=>{
      e.stopPropagation();
      const rid=+el.dataset.rAskGpt;
      const rep=receivedReports.find(r=>r.rid===rid);
      openAiSearch('gpt', rep&&rep.question);
    });
  });
  document.querySelectorAll('[data-r-ask-claude]').forEach(el=>{
    el.addEventListener('click', e=>{
      e.stopPropagation();
      const rid=+el.dataset.rAskClaude;
      const rep=receivedReports.find(r=>r.rid===rid);
      openAiSearch('claude', rep&&rep.question);
    });
  });

  // Enter edit mode for a report
  document.querySelectorAll('[data-r-edit]').forEach(el=>{
    el.addEventListener('click', e=>{
      e.stopPropagation();
      const rid=+el.dataset.rEdit;
      const rep=receivedReports.find(r=>r.rid===rid);
      if(!rep) return;
      editingReportRid=rid;
      editReportDraft={
        text: rep.question?.text||'',
        options: (rep.question?.options||[]).slice(),
        correct: rep.correct??0,
        subject: rep.question?.subject||'',
        chapter: rep.question?.chapter||'',
        rid,
      };
      render();
      setTimeout(()=>document.getElementById('r-edit-qtext')?.focus(),40);
    });
  });

  // Answer key selection inside report edit
  document.querySelectorAll('[data-r-key]').forEach(el=>{
    el.addEventListener('click', ()=>{
      editReportDraft.correct=+el.dataset.rKey;
      // Patch key cards in-place (no full re-render) for snappy response
      document.querySelectorAll('[data-r-key]').forEach(k=>{
        k.classList.toggle('selected', +k.dataset.rKey===editReportDraft.correct);
      });
    });
  });

  // Cancel edit mode
  on('btn-cancel-report-edit',()=>{ editingReportRid=null; editReportDraft={}; render(); });

  // Save & Fix — write to GitHub and dismiss the report
  on('btn-save-report-edit', async ()=>{
    const msg=document.getElementById('report-edit-msg');
    if(msg){ msg.textContent='Saving…'; msg.style.color='var(--mid)'; }
    // Read live textarea / input values into draft
    const ta=document.getElementById('r-edit-qtext');
    if(ta) editReportDraft.text=ta.value;
    document.querySelectorAll('[data-r-opt]').forEach(inp=>{ editReportDraft.options[+inp.dataset.rOpt]=inp.value; });
    const subjInp=document.getElementById('r-edit-subject');
    const chapInp=document.getElementById('r-edit-chapter');
    if(subjInp) editReportDraft.subject=subjInp.value.trim();
    if(chapInp) editReportDraft.chapter=chapInp.value.trim();
    if(!editReportDraft.text?.trim()){ if(msg){msg.textContent='Question text cannot be empty';msg.style.color='var(--bad)';}return; }
    const rep=receivedReports.find(r=>r.rid===editReportDraft.rid);
    if(!rep){ if(msg){msg.textContent='Report not found';msg.style.color='var(--bad)';}return; }
    // Merge any manually-entered subject/chapter (for reports that predate
    // automatic source tracking) into the question before locating the file.
    const questionForFix = {
      ...rep.question,
      subject: editReportDraft.subject || rep.question?.subject || '',
      chapter: editReportDraft.chapter || rep.question?.chapter || '',
    };
    const result=await updateReportedQuestionInGitHub(
      questionForFix,
      editReportDraft.text,
      editReportDraft.options,
      editReportDraft.correct,
      (attempt,total)=>{ // GitHub is still syncing a just-landed commit — keep the host informed while we retry
        const m=document.getElementById('report-edit-msg');
        if(m){ m.textContent=`Saving… GitHub is still syncing the last change (retry ${attempt}/${total})`; m.style.color='var(--mid)'; }
      }
    );
    if(result.ok){
      // ── Update the live questions array instantly ──────────────────────────
      const fixedQ={
        ...questionForFix,
        text: editReportDraft.text.trim(),
        options: editReportDraft.options.slice(),
        correct: editReportDraft.correct,
      };
      // Update in host's local questions array
      const qi=questions.findIndex(q=>q.text===rep.question.text);
      if(qi>=0){
        questions[qi]=fixedQ;
        // If this is the currently selected question, update answerKey too
        if(selIdx===qi) answerKey=editReportDraft.correct;
      }
      // Tell server to update the live state question if it's currently pushed
      send({type:'update_question', question:fixedQ, correct:editReportDraft.correct});
      // Dismiss the report
      send({type:'dismiss_report', rid:rep.rid});
      editingReportRid=null; editReportDraft={}; expandedReportRid=null;
      showToast('✅ Question fixed, saved to GitHub, and pushed live!','good');
      render();
    } else {
      if(msg){ msg.textContent='Error: '+result.error; msg.style.color='var(--bad)'; }
    }
  });
}

function on(id,fn){ document.getElementById(id)?.addEventListener('click',fn); }
// Submit cumulative scores to all-time leaderboard (POST /api/leaderboard)
// Server uses $inc so these totals are ADDED to any existing all-time record.
// All-time leaderboard is now written server-side in persistLeaderboard() on shutdown

function doDismissHome(){
  if(dismissedTimer){clearInterval(dismissedTimer);dismissedTimer=null;}
  showingDismissed=false; showingHalted=false; haltedSnapshot=[]; haltedTotalQuestions=0; dismissedAmIExiled=false;
  role=null; myName=null; myPid=null; showingProfile=false; prevMyScore=0; scoreGain=0; myLastAnswerTime=null; localAnswerTimes={}; cumulativeAnswerTimes={}; sessionCorrectTimes=[]; startTimerDisplay._lastStart=null; studentQCount=0; haltedTotalLabel=''; haltedTotalQuestions=0;
  // Wipe all LB caches so scores are fresh the next time the user opens the leaderboard
  todayLB=null; weekLB=null; allTimeLB=null;
  atReview=null;
  lbFetched={today:null, week:null, all:null};
  lbErrors={today:null, week:null, all:null};
  sessionStorage.removeItem('qz_pid'); sessionStorage.removeItem(NAV_KEY);
  render();
  // Pre-fetch all three tabs in the background ready for when the user opens LB
  fetchLeaderboard();
}
function doLogout(){ if(typeof chatReset==='function') chatReset(); showingChat=false; profileTab='menu'; _profileFromChat=false; identityDirty=false; passwordDirty=false; _pfBase=null; _pfColor=null; clearAuth(); role=null; myPid=null; myName=null; hostAuthed=false; HOST_PASSWORD_INPUT=''; showingProfile=false; prevMyScore=0; scoreGain=0; myLastAnswerTime=null; localAnswerTimes={}; cumulativeAnswerTimes={}; sessionCorrectTimes=[]; startTimerDisplay._lastStart=null; studentQCount=0; todayLB=null; weekLB=null; allTimeLB=null; lbFetched={today:null,week:null,all:null}; lbErrors={today:null,week:null,all:null}; serverSchedules=null; hostSchedules=[]; hostNotice=''; joinRequests=[]; updateRequests=[]; sessionStorage.removeItem(NAV_KEY); sessionStorage.removeItem('scc_hpw'); _screenKey=''; render(); }

/* Shared back navigation */
function doBack(){
  if(atTest){
    if(!confirm('Your test is in progress — leaving now does NOT stop the timer. You can rejoin and pick up right where you left off, but any time that passes while you\'re away is still spent. Leave the test?')) return;
    if(atTimerHandle){ clearInterval(atTimerHandle); atTimerHandle=null; }
    window.removeEventListener('beforeunload', window._atUnloadGuard);
    atTest=null; atAttemptId=null; atAnswers=[]; atRevealData=null; atAutoAdvancing=false; atBeepedSeconds=new Set();
    render(); return;
  }
  if(showingDismissed){ doDismissHome(); return; }
  if(showingChat){ showingChat=false; navPush(); render(); return; }
  if(inspectingUser){ inspectingUser=null; inspectTab='overview'; inspectCache=null; render(); return; }
  if(showingProfile){
    if(!profileConfirmDiscard()) return;
    showingProfile=false; profileTab='menu'; _pfBase=null; _pfColor=null;
    if(_profileFromChat){ showingChat=true; _profileFromChat=false; } // opened from chat → go back to chat
    navPush(); // push a new state so further back press goes home
    render(); return;
  }
  if(role==='host'&&hostAuthed){
    if(!confirm('Leave host panel and go home?')) return;
    role=null; hostAuthed=false; hostShutdownLeaderboard=null; hostShutdownLbTab='public'; showingHaltBomb=false; if(haltBombTimer){clearTimeout(haltBombTimer);haltBombTimer=null;} HOST_PASSWORD_INPUT=''; sessionStorage.removeItem('scc_hpw'); stopMic();
    navPush(); render(); return;
  }
  if(role==='host'&&!hostAuthed){
    role=null; render(); return;
  }
  if(role==='participant'&&myName){
    if(!confirm('Leave the session and go home?')) return;
    send({type:'leave'}); return;
  }
  role=null; hostAuthed=false; myName=null; myPid=null; showingProfile=false; render();
}
function doHostLogin(){
  const v=document.getElementById('pw-in')?.value?.trim();
  if(!v)return;
  HOST_PASSWORD_INPUT=v;
  sessionStorage.setItem('scc_hpw', v);
  send({type:'set_host',password:v});
}
function doLeave(){ role=null; myName=null; myPid=null; showingProfile=false; prevMyScore=0; scoreGain=0; myLastAnswerTime=null; localAnswerTimes={}; cumulativeAnswerTimes={}; clientStreaks={}; lastFastestPid=null; sessionCorrectTimes=[]; startTimerDisplay._lastStart=null; studentQCount=0; haltedTotalLabel=''; haltedTotalQuestions=0; sessionStorage.removeItem('qz_pid'); sessionStorage.removeItem(NAV_KEY); _screenKey=''; render(); }
function doJoin(){
  const name=currentUser?.name||'';
  if(!name)return;
  myName=name;
  myPid=sessionStorage.getItem('qz_pid');
  send({type:'join',name:myName,pid:myPid,userId:currentUser?.id});
  render();
}

/* ── Live username availability check ──────────────────────────────────── */
let _unCheckTimer=null;
let _unLastChecked='';
function liveCheckUsername(val){
  const status=document.getElementById('un-status');
  const hint=document.getElementById('un-hint');
  if(!status||!hint) return;
  // Clear previous debounce
  if(_unCheckTimer){ clearTimeout(_unCheckTimer); _unCheckTimer=null; }
  if(!val){ status.textContent=''; hint.textContent='Letters, numbers, underscores only'; hint.style.color='var(--mid)'; return; }
  // Validate format first
  if(!/^[a-zA-Z0-9_]+$/.test(val)){
    status.textContent='✗'; status.style.color='var(--bad)';
    hint.textContent='Only letters, numbers and underscores allowed'; hint.style.color='var(--bad)';
    return;
  }
  if(val.length<3){
    status.textContent=''; hint.textContent='At least 3 characters required'; hint.style.color='var(--bad)'; return;
  }
  if(val===_unLastChecked) return; // already checked this exact value
  // Show spinner while waiting
  status.textContent='⏳'; status.style.color='var(--mid)';
  hint.textContent='Checking availability…'; hint.style.color='var(--mid)';
  _unCheckTimer=setTimeout(async()=>{
    _unLastChecked=val;
    try{
      const r=await fetch('/api/check-username?username='+encodeURIComponent(val));
      // If endpoint doesn't exist yet (404 or non-JSON), just reset to neutral — don't show an error
      if(!r.ok){ status.textContent=''; hint.textContent='Letters, numbers, underscores only'; hint.style.color='var(--mid)'; return; }
      const d=await r.json();
      // Only update if input still matches (user may have kept typing)
      const cur=document.getElementById('auth-username')?.value?.trim();
      if(cur!==val) return;
      if(d.available){
        status.textContent='✓'; status.style.color='var(--good)';
        hint.textContent='Username is available!'; hint.style.color='var(--good)';
      } else {
        status.textContent='✗'; status.style.color='var(--bad)';
        hint.textContent='Username is already taken'; hint.style.color='var(--bad)';
      }
    }catch(e){
      // Network error or endpoint missing — silently reset, don't alarm the user
      status.textContent=''; hint.textContent='Letters, numbers, underscores only'; hint.style.color='var(--mid)';
    }
  }, 450); // 450ms debounce
}

async function doLogin(){
  const identifier=document.getElementById('auth-identifier')?.value?.trim();
  const pw=document.getElementById('auth-pw')?.value;
  const err=document.getElementById('auth-err'); if(err)err.textContent='';
  if(!identifier){if(err)err.textContent='Email or username is required';return;}
  try{
    const d=await apiPost('/api/login',{identifier,password:pw});
    saveAuth(d.token,d.user); render(); connect();
  }catch(e){ if(err)err.textContent=e.message; }
}
async function doRegister(){
  const name=document.getElementById('auth-name')?.value?.trim();
  const username=document.getElementById('auth-username')?.value?.trim()||'';
  const pw=document.getElementById('auth-pw')?.value;
  const err=document.getElementById('auth-err'); if(err)err.textContent='';
  if(!name){if(err)err.textContent='Full name is required';return;}
  if(!username){if(err)err.textContent='Username is required';return;}
  if(!/^[a-zA-Z0-9_]+$/.test(username)){if(err)err.textContent='Username may only contain letters, numbers and underscores';return;}
  if(username.length<3){if(err)err.textContent='Username must be at least 3 characters';return;}
  const unHint=document.getElementById('un-hint');
  if(unHint&&unHint.textContent==='Username is already taken'){if(err)err.textContent='That username is already taken — please choose another';return;}
  try{
    const d=await apiPost('/api/register',{name,username,password:pw});
    if(d.pending){
      if(err){
        err.style.color='var(--good)';
        err.textContent='✅ '+d.message;
      }
      ['auth-name','auth-username','auth-pw'].forEach(id=>{
        const el=document.getElementById(id); if(el) el.value='';
      });
    } else {
      saveAuth(d.token,d.user); render(); connect();
    }
  }catch(e){ if(err){ err.style.color='var(--bad)'; err.textContent=e.message; } }
}

function esc(s){ return String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

// Render LaTeX within $...$ (inline) and $$...$$ (display-block) delimiters.
// Non-math segments are HTML-escaped; math segments are rendered by KaTeX.
function renderMath(str){
  if(!str) return '';
  const out=[];
  // A single formula unit: starts with a letter, has ≥1 sub/superscript group.
  // Each _/^ group can use bare chars OR {braces}, and may be followed by trailing letters
  // (e.g. H_2O — the O after the subscript).
  // Examples matched: Na_2O, H_2SO_4, O^{2-}, H^+, OH^-, CuSO_4, Fe^{3+}
  const UNIT='[A-Za-z][A-Za-z0-9]*(?:[_^](?:\\{[^}]*\\}|[A-Za-z0-9+\\-]+)[A-Za-z0-9]*)+';
  // A \cdot bridge (possibly with a leading coefficient like 5 or 1/2) connecting two units.
  // Examples: \cdot 5H_2O  \cdot 1/2H_2O
  const BRIDGE='(?:\\s*\\\\cdot\\s*[\\d./]*[A-Za-z][A-Za-z0-9]*(?:[_^](?:\\{[^}]*\\}|[A-Za-z0-9+\\-]+)[A-Za-z0-9]*)*)*';
  const re=new RegExp('(\\$\\$[\\s\\S]+?\\$\\$|\\$[^$\\n]+?\\$|'+UNIT+BRIDGE+')','g');
  let last=0, m;
  while((m=re.exec(str))!==null){
    if(m.index>last) out.push(esc(str.slice(last,m.index)));
    const raw=m[0];
    let inner=raw, display=false;
    if(raw.startsWith('$$')){ display=true; inner=raw.slice(2,-2); }
    else if(raw.startsWith('$')){ inner=raw.slice(1,-1); }
    // bare chemistry/math token — pass directly to KaTeX
    try{ out.push(katex.renderToString(inner,{displayMode:display,throwOnError:false,output:'html'})); }
    catch(e){ out.push(esc(raw)); }
    last=m.index+raw.length;
  }
  if(last<str.length) out.push(esc(str.slice(last)));
  return out.join('');
}
