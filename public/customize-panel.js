/* ══════════════════════════════════════
   CUSTOMIZE PANEL (host) — full-screen window opened from the settings menu.
   Lives outside #view so app re-renders never wipe what is being typed.
   Values are stored in MongoDB through /api/test-timing.
══════════════════════════════════════ */
(function(){
  const GROUPS = [
    { title:'📋 Regular test',  fields:[['regularCorrect','After a right answer'],  ['regularWrong','After a wrong answer']] },
    { title:'🗂️ Syllabus test', fields:[['syllabusCorrect','After a right answer'], ['syllabusWrong','After a wrong answer']] },
  ];
  const KEYS = GROUPS.flatMap(g=>g.fields.map(f=>f[0]));
  let win = null;

  const el = id => document.getElementById(id);
  function status(text, bad){
    const s=el('cp-status'); if(!s) return;
    s.textContent=text; s.style.color=bad?'var(--bad)':'var(--mid)';
  }
  function close(){ win?.remove(); win=null; }

  async function api(body){
    const r = await fetch('/api/test-timing', {
      method: body?'POST':'GET',
      headers: { Authorization:'Bearer '+authToken, ...(body?{'Content-Type':'application/json'}:{}) },
      body: body?JSON.stringify(body):undefined,
    });
    const d = await r.json().catch(()=>({}));
    if(!r.ok) throw new Error(d.error||('HTTP '+r.status));
    return d;
  }

  async function load(){
    status('Loading…');
    try{
      const d = await api();
      if(!win) return;
      KEYS.forEach(k=>{ el('cp-'+k).value=d[k]; });
      el('cp-save').disabled=false; // only once real values are showing
      status('');
    }catch(e){ status('Could not load: '+e.message+'. Close and reopen to retry.', true); }
  }

  async function save(){
    const body={};
    for(const k of KEYS){
      const raw=el('cp-'+k).value.trim(), v=Number(raw);
      if(raw===''||!Number.isFinite(v)||v<0||v>60){ status('Enter 0 to 60 seconds in all four boxes.', true); el('cp-'+k).focus(); return; }
      body[k]=v;
    }
    el('cp-save').disabled=true; status('Saving…');
    try{ await api(body); status('✓ Saved. Applies to tests started or rejoined from now.'); }
    catch(e){ status('Not saved: '+e.message, true); }
    if(win) el('cp-save').disabled=false;
  }

  function open(){
    close();
    win=document.createElement('div');
    win.id='customize-panel';
    win.setAttribute('role','dialog');
    win.setAttribute('aria-modal','true');
    win.setAttribute('aria-label','Customize panel');
    win.style.cssText='position:fixed;inset:0;z-index:960;background:var(--white);color:var(--ink);overflow-y:auto';
    const field=([key,label])=>`<label style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;font-size:.85rem;font-weight:500">
        <span>${label}</span>
        <span style="display:flex;align-items:center;gap:6px">
          <input id="cp-${key}" type="number" inputmode="decimal" min="0" max="60" step="0.5" style="width:84px;padding:8px 10px;font-size:1rem;text-align:center;border:1.5px solid var(--line);border-radius:10px;background:var(--white);color:var(--ink)"/>
          <span style="color:var(--mid);font-size:.75rem">sec</span>
        </span>
      </label>`;
    win.innerHTML=`<div style="max-width:500px;margin:0 auto;padding:16px 16px 40px">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
        <div style="font-weight:700;font-size:1.05rem">🎛️ Customize panel</div>
        <button class="btn btn-ghost btn-sm" id="cp-close">✕ Close</button>
      </div>
      <div style="font-size:.78rem;color:var(--mid);margin-bottom:14px">Waiting time before the next question appears.</div>
      ${GROUPS.map(g=>`<div style="border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;margin-bottom:12px">
        <div style="font-weight:700;font-size:.9rem;margin-bottom:4px">${g.title}</div>${g.fields.map(field).join('')}</div>`).join('')}
      <button class="btn btn-dark btn-lg" id="cp-save" style="width:100%;justify-content:center" disabled>Save</button>
      <div id="cp-status" aria-live="polite" style="font-size:.8rem;margin-top:10px;text-align:center"></div>
    </div>`;
    document.body.appendChild(win);
    el('cp-close').addEventListener('click', close);
    el('cp-save').addEventListener('click', save);
    load();
  }

  el('btn-customize-panel')?.addEventListener('click', ()=>{
    if(currentUser?.role!=='host') return;
    setProfileMenu(false);
    open();
  });
  document.addEventListener('keydown', e=>{ if(e.key==='Escape') close(); });
})();
