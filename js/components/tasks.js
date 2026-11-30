// Task cards with study sessions, and their actions (tick, plan, hours, style, delete).
const Tasks = (() => {
  function render() {
    const fc = $('fc').value, fs = $('fs').value;
    const list = Store.state.tasks.filter((t) => (fc.startsWith('All') || t.cat === fc) && (fs.startsWith('All') || t.src === fs)).sort((a, b) => new Date(a.due) - new Date(b.due));
    $('list').innerHTML = list.length ? list.map(card).join('') : '<div class="empty">No tasks yet. Add a deadline on the left, or click \u201CLoad sample data\u201D.</div>';
  }
  function card(t) {
    const [k, lab] = status(t), p = pct(t), n = t.sessions.length, [, b] = t.style.split('/').map(Number);
    const ses = t.sessions.map((s, i) => { const long = (i + 1) % 4 === 0, br = i === n - 1 ? 0 : long ? b * 3 : b;
      return `<label class="${s.done ? 'on' : ''}"><input type="checkbox" data-act="tick" data-s="${s.id}" ${s.done ? 'checked' : ''}><span>${fmt(s.date + 'T00:00', { weekday: 'short', day: 'numeric', month: 'short' })}<small>${s.mins} min focus${br ? ', then ' + br + ' min ' + (long ? 'long ' : '') + 'break' : ''}</small></span></label>`; }).join('');
    const styles = ['25/5', '50/10', '90/15'].map((v) => `<option value="${v}" ${t.style === v ? 'selected' : ''}>${v.split('/')[0]} min focus, ${v.split('/')[1]} min break</option>`).join('');
    return `<article class="card ${k}" data-id="${t.id}"><div class="head"><div><h3>${esc(t.title)}</h3><div class="meta"><span class="pill">${esc(t.subj || 'No subject')}</span><span class="pill">${esc(t.cat)}</span><span class="pill">${esc(t.src)}</span><span class="pill">Effort ${t.eff}/5</span></div></div>
 <div style="text-align:right"><span class="pill s">${lab}</span><div class="meta" style="justify-content:flex-end">Due ${fmt(t.due, DUE_FMT)}</div></div></div>
 <div class="row"><label style="margin:0" for="h${t.id}">Estimated hours</label><input type="number" id="h${t.id}" min="0.5" step="0.5" value="${t.hours}" data-act="hours"><button class="del" data-act="del">Delete</button></div>
 <div class="prog"><b>${p}%</b> done, ${hh(Math.min(doneMin(t), t.hours * 60))} of ${t.hours}h</div>
 <div class="bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div>
 <div class="row"><label style="margin:0" for="st${t.id}">Session style</label><select id="st${t.id}" style="width:auto" data-act="style">${styles}</select><button class="btn ghost" data-act="plan">${n ? 'Re-plan remaining' : 'Plan study sessions'}</button></div>
 ${n ? `<div class="sess">${ses}</div><div class="hint">${n} sessions, with a longer break after every 4th.</div>` : '<div class="hint">Plan sessions to split this task into focused blocks and start tracking progress.</div>'}</article>`;
  }
  function init() {                                   // one listener for all cards (event delegation)
    const L = $('list'), task = (el) => Store.byId(el.closest('.card').dataset.id);
    L.addEventListener('click', (e) => {
      const a = e.target.closest('[data-act]'); if (!a) return;
      if (a.dataset.act === 'plan') { Planner.plan(task(a)); Store.commit(); }
      else if (a.dataset.act === 'del') Store.removeTask(task(a).id);
    });
    L.addEventListener('change', (e) => {
      const a = e.target.closest('[data-act]'); if (!a) return; const t = task(a), k = a.dataset.act;
      if (k === 'tick') { const s = t.sessions.find((x) => x.id === a.dataset.s); s.done = a.checked; if (a.checked) Store.addMinutes(s.mins); else Store.commit(); }
      else if (k === 'hours') { t.hours = Math.max(0.5, parseFloat(a.value) || t.hours); if (t.sessions.length) Planner.plan(t); Store.commit(); }
      else if (k === 'style') { t.style = a.value; if (t.sessions.length) Planner.plan(t); Store.commit(); }
    });
  }
  return { init, render };
})();
