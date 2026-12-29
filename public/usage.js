'use strict';
/* App usage: heartbeat, "App usage" in Profile, and the host's usage chart. */
(function(){
  const auth = () => ({ Authorization: 'Bearer ' + authToken });

  // ── heartbeat: only while the app is actually on screen ──
  let lastUser = null;
  function ping(start){
    if(!authToken){ lastUser = null; return; }
    if(lastUser !== authToken){ start = true; lastUser = authToken; }
    fetch('/api/usage/ping', {
      method: 'POST', keepalive: true,
      headers: { ...auth(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ start: !!start })
    }).catch(()=>{});
  }
  setInterval(()=>{ if(document.visibilityState === 'visible') ping(false); }, 30000);
  // hidden → record the last few seconds; visible → restart without counting the gap
  document.addEventListener('visibilitychange', ()=>ping(document.visibilityState === 'visible'));
  ping(true);

  function fmt(sec){
    if(!sec) return '0m';
    if(sec < 60) return '<1m';
    const m = Math.floor(sec / 60), h = Math.floor(m / 60);
    return h ? `${h}h ${m % 60}m` : `${m}m`;
  }
  function row(label, sec, max){
    const w = max ? Math.max(sec ? 3 : 0, Math.round(sec / max * 100)) : 0;
    return `<div class="usage-row"><div class="usage-line"><span>${label}</span><span>${fmt(sec)}</span></div><div class="usage-bar"><i style="width:${w}%"></i></div></div>`;
  }
  async function getJSON(url){
    const r = await fetch(url, { headers: auth() });
    const d = await r.json();
    if(!r.ok) throw new Error(d.error || 'Failed to load');
    return d;
  }

  // ── Profile → App usage ──
  window.loadMyUsage = async function(){
    const set = html => { const el = document.getElementById('usage-me'); if(el) el.innerHTML = html; };
    set('<div class="cb-empty">Loading…</div>');
    try{
      const { days } = await getJSON('/api/usage/me');
      const max = Math.max(...days.map(d => d.seconds));
      const name = (d, i) => i === 0 ? 'Today' : i === 1 ? 'Yesterday'
        : new Date(d.day + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
      set('<div class="psec"><h3>⏱ App usage · last 7 days</h3>' + days.map((d, i) => row(name(d, i), d.seconds, max)).join('') + '</div>');
    }catch(e){ set(`<div class="cb-empty">${esc(e.message)}</div>`); }
  };

  // ── Host: usage chart popup ──
  let ov = null, day = 'today', req = 0;
  function paint(body){
    ov.innerHTML = `<div class="cb-pop"><div class="cb-pop-head"><b>📊 App usage</b><button data-close>✕</button></div>
      <div class="usage-tabs">${['today','yesterday'].map(d => `<button class="btn btn-sm ${day === d ? 'btn-dark' : 'btn-ghost'}" data-day="${d}">${d === 'today' ? 'Today' : 'Yesterday'}</button>`).join('')}</div>
      <div class="cb-pop-body">${body}</div></div>`;
  }
  async function load(){
    const id = ++req;
    paint('<div class="cb-empty">Loading…</div>');
    let body;
    try{
      const { users } = await getJSON('/api/admin/usage?day=' + day);
      const max = users.length ? users[0].seconds : 0;
      body = users.length
        ? users.map((u, i) => row(`${i + 1}. ${esc(u.name)}`, u.seconds, max)).join('')
        : `<div class="cb-empty">No usage ${day}</div>`;
    }catch(e){ body = `<div class="cb-empty">${esc(e.message)}</div>`; }
    if(id === req) paint(body);   // ignore a slower, older tab's reply
  }
  document.getElementById('nav-usage')?.addEventListener('click', ()=>{
    if(!ov){
      ov = document.createElement('div');
      ov.className = 'cb-online-ov';
      ov.addEventListener('click', e => {
        const t = e.target.closest('[data-day]');
        if(t){ day = t.dataset.day; load(); }
        else if(e.target === ov || e.target.closest('[data-close]')) ov.classList.remove('show');
      });
      document.body.appendChild(ov);
    }
    day = 'today';
    ov.classList.add('show');
    load();
  });
})();
