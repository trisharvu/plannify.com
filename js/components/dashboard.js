// Summaries: stat tiles, overall progress, workload chart, deadline list, "finish first" plan.
const Dash = (() => {
  function render() {
    const tasks = Store.state.tasks, active = tasks.filter((t) => pct(t) < 100);
    const soon = active.filter((t) => { const d = new Date(t.due) - Date.now(); return d > 0 && d < 1728e5; }).length;
    let conf = 0;                                     // two deadlines within 12 hours of each other
    for (let i = 0; i < active.length; i++) for (let j = i + 1; j < active.length; j++) if (Math.abs(new Date(active[i].due) - new Date(active[j].due)) < 432e5) conf++;
    const rem = active.reduce((a, t) => a + t.hours * (1 - pct(t) / 100), 0), ws = rem < 8 ? 'Clear' : rem < 20 ? 'Busy' : 'Overloaded';
    $('stats').innerHTML = [['Total tasks', tasks.length], ['Due within 48 hours', soon], ['Conflicts found', conf], ['Workload status', ws]]
      .map((a) => `<div class="stat"><span>${a[0]}</span><strong>${a[1]}</strong></div>`).join('');

    const tot = tasks.reduce((a, t) => a + t.hours * 60, 0), dn = tasks.reduce((a, t) => a + Math.min(doneMin(t), t.hours * 60), 0), op = tot ? Math.round((dn / tot) * 100) : 0;
    $('overall').innerHTML = `<b>Overall progress</b>: ${hh(dn)} of ${hh(tot)} studied (${op}%)<div class="bar" style="margin-top:8px"><i style="width:${op}%;background:var(--ac)"></i></div>`;

    const cats = Object.keys(Store.state.cfg.categories);
    const vals = cats.map((c) => active.filter((t) => t.cat === c).reduce((a, t) => a + t.hours * (1 - pct(t) / 100), 0)), mx = Math.max(1, ...vals);
    $('chart').innerHTML = cats.map((c, i) => `<div class="cat"><span>${esc(c)}</span><div class="bar"><i style="width:${(vals[i] / mx) * 100}%"></i></div><span>${Math.round(vals[i] * 10) / 10}h</span></div>`).join('') + '<div class="hint">Hours still to do, by category</div>';

    const nx = active.slice().sort((a, b) => new Date(a.due) - new Date(b.due)).slice(0, 3);
    $('next').innerHTML = nx.length ? nx.map((t) => `<li><b>${esc(t.title)}</b>, due ${fmt(t.due, DUE_FMT)}. About ${Math.round(t.hours * (1 - pct(t) / 100) * 10) / 10}h left.</li>`).join('') : '<li>Nothing urgent. Add a deadline to get a plan.</li>';

    const all = tasks.slice().sort((a, b) => new Date(a.due) - new Date(b.due));
    $('dl').innerHTML = all.length ? all.map((t) => { const s = status(t);
      return `<li><span class="${s[0] === 'done' ? 'dn' : ''}"><b>${esc(t.title)}</b> <span class="pill">${esc(t.cat)}</span></span><span class="hint" style="margin:0">Due ${fmt(t.due, DUE_FMT)}, ${s[1]}</span></li>`; }).join('') : '<li>No deadlines yet. Add one on the left.</li>';
  }
  return { render };
})();
