'use strict';
/* App usage: heartbeat, "App usage" in Profile, and the host's usage chart. */
(function(){
  // read from storage so this also works on pages without the main app (Self Quiz)
  const token = () => { try{ return localStorage.getItem('scc_token'); }catch(e){ return null; } };
  const auth = () => ({ Authorization: 'Bearer ' + token() });

  // ── heartbeat: only while the app is actually on screen ──
  let lastUser = null;
  function ping(start){
    const t = token();
    if(!t){ lastUser = null; return; }
    if(lastUser !== t){ start = true; lastUser = t; }
    fetch('/api/usage/ping', {
      method: 'POST', keepalive: true,
      headers: { ...auth(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ start: !!start })
    }).catch(()=>{});
  }
  setInterval(()=>{ if(document.visibilityState === 'visible') ping(false); }, 30000);
  // start counting within a second of logging in, not at the next 30s tick
  setInterval(()=>{ if(token() !== lastUser && document.visibilityState === 'visible') ping(true); }, 1000);
  // hidden → record the last few seconds; visible → restart without counting the gap
  document.addEventListener('visibilitychange', ()=>ping(document.visibilityState === 'visible'));
  ping(true);

  const hm = sec => { const m = Math.floor(sec / 60); return `${Math.floor(m / 60)}h ${m % 60}m`; };
  const long = sec => { const m = Math.floor(sec / 60); if(sec && !m) return 'under 1 min'; return `${Math.floor(m / 60)} hrs ${m % 60} mins`; };
  const dayDate = day => new Date(day + 'T00:00:00');
  const weekday = day => dayDate(day).toLocaleDateString('en-GB', { weekday: 'short' });
  const shortDate = day => dayDate(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  async function getJSON(url){
    const r = await fetch(url, { headers: auth() });
    const d = await r.json();
    if(!r.ok) throw new Error(d.error || 'Failed to load');
    return d;
  }

  // ── Home: live counter of today's time ──
  // Starts from the server's total, ticks every second on screen, re-syncs each minute.
  let live = null, syncing = false, lastSync = 0;   // live = { t, day, sec }
  const clock = s => `${Math.floor(s / 3600)} hrs ${Math.floor(s / 60) % 60} min`;
  const mine = () => live && live.t === token();
  window.usageLiveText = () => (mine() ? clock(live.sec) : '-- hrs -- min');
  // ring = the current minute: one full turn every 60 seconds (119.4 = 2πr, r=19)
  window.usageRingOffset = () => (mine() ? 119.4 * (1 - (live.sec % 60) / 60) : 119.4);
  async function syncLive(){
    const t = token();
    syncing = true; lastSync = Date.now();
    try{
      const today = (await getJSON('/api/usage/me')).days[0];
      // the server trails by up to 30s, so never step backwards within a day
      const keep = live && live.t === t && live.day === today.day ? live.sec : 0;
      live = { t, day: today.day, sec: Math.max(keep, today.seconds) };
    }catch(e){ /* try again on the next round */ }
    syncing = false;
  }
  setInterval(()=>{
    if(document.visibilityState !== 'visible' || !token()) return;
    if(live && live.t === token()) live.sec++;
    const el = document.getElementById('usage-live-time');
    if(!el) return;
    el.textContent = window.usageLiveText();
    const ring = document.getElementById('usage-live-ring');
    if(ring){
      // each tick glides to the END of the current second, so second 59 closes the full circle
      const sec = mine() ? live.sec % 60 : -1;
      if(sec === 0){   // new minute: empty the ring at once, don't rewind
        ring.style.transition = 'none';
        ring.style.strokeDashoffset = 119.4;
        getComputedStyle(ring).strokeDashoffset;   // apply before gliding again
      }
      ring.style.transition = '';
      ring.style.strokeDashoffset = 119.4 * (1 - (sec + 1) / 60);
    }
    const wait = live && live.t === token() ? 60000 : 5000;
    if(!syncing && Date.now() - lastSync > wait) syncLive();
  }, 1000);

  // ── Profile → App usage: 7-day bar chart ──
  window.loadMyUsage = async function(){
    const set = html => { const el = document.getElementById('usage-me'); if(el) el.innerHTML = html; };
    set('<div class="cb-empty">Loading…</div>');
    try{
      const days = (await getJSON('/api/usage/me')).days.slice().reverse();   // oldest → today
      const max = Math.max(...days.map(d => d.seconds));
      // axis top: three equal steps in a round unit that fits the biggest day
      const step = [5, 10, 20, 30, 60, 120, 180, 300, 480].find(m => m * 180 >= max) || 480;
      const top = step * 180;
      const tick = m => m === 0 ? '0' : m % 60 === 0 ? `${m / 60}h` : m > 60 ? `${Math.floor(m / 60)}h${m % 60}` : `${m}m`;
      set(`<div class="psec"><h3>⏱ App usage</h3>
        <div class="usage-total" aria-live="polite"><b id="usage-big"></b><span id="usage-sub"></span></div>
        <div class="usage-chart">
          ${[3, 2, 1, 0].map((n, i) => `<div class="usage-grid" style="top:${i * 50}px"><em>${tick(n * step)}</em></div>`).join('')}
          <div class="usage-cols">${days.map((d, i) => `<button type="button" class="usage-col" data-i="${i}" aria-label="${shortDate(d.day)}, ${long(d.seconds)}"><i style="height:${d.seconds ? Math.max(3, d.seconds / top * 150) : 0}px"></i><span>${weekday(d.day)}</span></button>`).join('')}</div>
        </div></div>`);
      const el = document.getElementById('usage-me');
      if(!el) return;
      const cols = el.querySelectorAll('.usage-col');
      const pick = n => {
        document.getElementById('usage-big').textContent = hm(days[n].seconds);
        document.getElementById('usage-sub').textContent = n === days.length - 1 ? 'Today' : shortDate(days[n].day);
        cols.forEach((c, i) => { c.classList.toggle('on', i === n); c.setAttribute('aria-pressed', i === n); });
      };
      cols.forEach(c => c.addEventListener('click', () => pick(+c.dataset.i)));
      pick(days.length - 1);
    }catch(e){ set(`<div class="cb-empty">${esc(e.message)}</div>`); }
  };

  // ── Host: usage popup with ‹ date › navigation ──
  const MAX_BACK = 6;
  const arrow = pts => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="${pts}"/></svg>`;
  let ov = null, back = 0, req = 0;
  const $ = sel => ov.querySelector(sel);
  async function load(){
    const id = ++req;
    $('[data-step="1"]').disabled = back >= MAX_BACK;
    $('[data-step="-1"]').disabled = back <= 0;
    $('.cb-pop-body').innerHTML = '<div class="cb-empty">Loading…</div>';
    let body, day = null;
    try{
      const d = await getJSON('/api/admin/usage?back=' + back);
      day = d.day;
      const max = d.users.length ? d.users[0].seconds : 0;
      body = d.users.length
        ? d.users.map((u, i) => `<div class="usage-row"><div class="usage-rank${i ? '' : ' first'}">${i + 1}</div><div class="usage-info"><div class="usage-line"><span>${esc(u.name)}</span><span>${long(u.seconds)}</span></div><div class="usage-bar"><i style="width:${Math.max(3, u.seconds / max * 100)}%"></i></div></div></div>`).join('')
        : '<div class="cb-empty">No usage on this day</div>';
    }catch(e){ body = `<div class="cb-empty">${esc(e.message)}</div>`; }
    if(id !== req) return;   // ignore a slower, older day's reply
    $('.usage-date b').textContent = day ? shortDate(day) : '—';
    $('.usage-date span').textContent = !day ? '' : back === 0 ? 'Today' : weekday(day);
    $('.cb-pop-body').innerHTML = body;
  }
  document.getElementById('nav-usage')?.addEventListener('click', ()=>{
    if(!ov){
      ov = document.createElement('div');
      ov.className = 'cb-online-ov usage-ov';
      // built once, so the arrows keep their place while days load
      ov.innerHTML = `<div class="cb-pop"><div class="cb-pop-head"><b>📊 Student usage</b><button data-close aria-label="Close">✕</button></div>
        <div class="usage-nav"><button type="button" data-step="1" aria-label="Previous day">${arrow('15 18 9 12 15 6')}</button>
        <div class="usage-date" aria-live="polite"><b></b><span></span></div>
        <button type="button" data-step="-1" aria-label="Next day">${arrow('9 18 15 12 9 6')}</button></div>
        <div class="cb-pop-body"></div></div>`;
      ov.addEventListener('click', e => {
        const t = e.target.closest('[data-step]');
        if(t){ back = Math.min(MAX_BACK, Math.max(0, back + Number(t.dataset.step))); load(); }
        else if(e.target === ov || e.target.closest('[data-close]')) ov.classList.remove('show');
      });
      document.body.appendChild(ov);
    }
    back = 0;
    $('.usage-date b').textContent = '';
    $('.usage-date span').textContent = '';
    ov.classList.add('show');
    load();
  });
})();
