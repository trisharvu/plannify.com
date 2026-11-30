// Entry point: loads data, starts the components, wires the header buttons.
function renderAll() { Dash.render(); Tasks.render(); Cal.render(); Widgets.streak(); }
function say(text) { $('saved').textContent = text; }

function setTheme(t) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('plannify.theme', t); } catch (e) {}
  $('thm').textContent = t === 'dark' ? 'Light mode' : 'Dark mode';
}

(async function start() {
  let th = 'light'; try { th = localStorage.getItem('plannify.theme') || 'light'; } catch (e) {}
  setTheme(th);
  Store.load();
  await Store.loadConfig();                       // categories/sources/quotes CSV (silently uses defaults if blocked)
  Form.init(); Tasks.init(); Cal.init(); Timer.init(); Widgets.init();
  Store.onChange(renderAll);
  renderAll();

  document.addEventListener('click', async (e) => {
    const a = e.target.closest('[data-act]'); if (!a || a.closest('#list')) return;
    try {
      if (a.dataset.act === 'theme') setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
      else if (a.dataset.act === 'sample') say(await Store.loadSample());
      else if (a.dataset.act === 'import') Store.pick(false);
      else if (a.dataset.act === 'export') { Store.exportCsv(); say('Downloading tasks.csv, sessions.csv, activity.csv'); }
      else if (a.dataset.act === 'clear' && confirm('Remove all tasks?')) { Store.clearAll(); say('Cleared'); }
      if (a.dataset.act === 'sample') { Form.fillLists(); Widgets.quote(); }
    } catch (err) { alert(err.message); }
  });
  $('file').addEventListener('change', async (e) => {
    try { say(await Store.importFiles(e.target.files, Store.wasSampleRequest())); Form.fillLists(); Widgets.quote(); renderAll(); }
    catch (err) { alert(err.message); }
  });
})();
