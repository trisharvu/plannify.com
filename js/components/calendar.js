// Month calendar: pink dot = deadline, purple dot = planned (not done) study session.
const Cal = (() => {
  const c = { y: new Date().getFullYear(), m: new Date().getMonth(), sel: dateKey(new Date()) };
  function render() {
    const f = new Date(c.y, c.m, 1), n = new Date(c.y, c.m + 1, 0).getDate(), td = dateKey(new Date()), dl = {}, ss = {};
    Store.state.tasks.forEach((t) => { (dl[t.due.slice(0, 10)] = dl[t.due.slice(0, 10)] || []).push(t); t.sessions.forEach((s) => { if (!s.done) ss[s.date] = 1; }); });
    $('cm').textContent = f.toLocaleString(undefined, { month: 'long', year: 'numeric' });
    let h = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => `<b>${d}</b>`).join(''); for (let i = 0; i < f.getDay(); i++) h += '<i></i>';
    for (let d = 1; d <= n; d++) { const k = `${c.y}-${pad(c.m + 1)}-${pad(d)}`;
      h += `<button class="day${k === td ? ' td' : ''}${k === c.sel ? ' sl' : ''}" data-day="${k}">${d}<span>${dl[k] ? '<u class="a"></u>' : ''}${ss[k] ? '<u class="b"></u>' : ''}</span></button>`; }
    $('cal').innerHTML = h; const L = dl[c.sel] || [];
    $('cd').innerHTML = `<b>${fmt(c.sel + 'T00:00', { weekday: 'long', day: 'numeric', month: 'long' })}</b><br>` + (L.length ? L.map((t) => esc(t.title) + ' (' + esc(t.cat) + ')').join('<br>') : 'No deadlines.') + (ss[c.sel] ? '<br>Study sessions planned.' : '');
  }
  function init() {
    $('cp').onclick = () => { if (--c.m < 0) { c.m = 11; c.y--; } render(); };
    $('cn').onclick = () => { if (++c.m > 11) { c.m = 0; c.y++; } render(); };
    $('cal').onclick = (e) => { const b = e.target.closest('[data-day]'); if (b) { c.sel = b.dataset.day; render(); } };
  }
  return { init, render };
})();
