// Study streak and daily quote (quotes come from quotes.csv).
const Widgets = (() => {
  let qi = new Date().getDate();
  function streak() {
    const days = Store.state.activity; let n = 0, d = new Date();
    if (!days[dateKey(d)]) d.setDate(d.getDate() - 1);
    while (days[dateKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    $('sk').textContent = n; let h = '';
    for (let i = 6; i >= 0; i--) { const x = new Date(); x.setDate(x.getDate() - i); h += `<span><i class="${days[dateKey(x)] ? 'y' : ''}"></i>${'SMTWTFS'[x.getDay()]}</span>`; }
    $('wk').innerHTML = h;
  }
  function quote() { const q = Store.state.cfg.quotes; $('q').textContent = q.length ? q[qi % q.length] : ''; }
  function init() { $('nq').onclick = () => { qi++; quote(); }; quote(); }
  return { init, streak, quote };
})();
