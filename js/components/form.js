// "New deadline" form + dropdowns filled from categories.csv / sources.csv.
const Form = (() => {
  let touched = false;
  const base = () => Store.state.cfg.categories[$('cat').value] || 2;
  const auto = () => { if (!touched) $('hrs').value = defaultHours(base(), +$('eff').value); };
  const opts = (a) => a.map((x) => `<option>${esc(x)}</option>`).join('');

  function fillLists() {                              // call again whenever settings change
    const cats = Object.keys(Store.state.cfg.categories), srcs = Store.state.cfg.sources;
    const keep = [$('cat').value, $('src').value, $('fc').value, $('fs').value];
    $('cat').innerHTML = opts(cats); $('src').innerHTML = opts(srcs);
    $('fc').innerHTML = opts(['All categories', ...cats]); $('fs').innerHTML = opts(['All platforms', ...srcs]);
    [['cat', 0], ['src', 1], ['fc', 2], ['fs', 3]].forEach(([id, i]) => { if ([...$(id).options].some((o) => o.value === keep[i])) $(id).value = keep[i]; });
    auto();
  }
  function init() {
    const d = new Date(Date.now() + 864e5); d.setHours(17, 0, 0, 0); $('due').value = toLocalInput(d);
    fillLists();
    $('cat').onchange = auto;
    $('eff').oninput = () => { $('effv').textContent = $('eff').value; auto(); };
    $('hrs').oninput = () => { touched = true; };
    $('fc').onchange = $('fs').onchange = () => Tasks.render();
    $('add').onclick = () => {
      if (!$('title').value.trim() || !$('due').value) { alert('Add a title and a due date first.'); return; }
      Store.addTask({ id: uid(), title: $('title').value.trim(), subj: $('subj').value.trim(), cat: $('cat').value, src: $('src').value,
        due: $('due').value, eff: +$('eff').value, hours: Math.max(0.5, parseFloat($('hrs').value) || 2), style: '50/10',
        created: toLocalInput(new Date()), sessions: [] });
      $('title').value = ''; $('subj').value = ''; touched = false; auto();
    };
  }
  return { init, fillLists };
})();
