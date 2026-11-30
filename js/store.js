// Data layer. Working copy lives in localStorage (same as the original app); CSV files are used to
// load sample data, import and export. In memory a task looks like:
//   { id, title, subj, cat, src, due, eff, hours, style, created, sessions:[{id,date,mins,done}] }
const Store = (() => {
  const KEY = 'plannify.v3';
  const COLS = {                                    // CSV file layouts
    tasks:    ['id', 'title', 'subject', 'category', 'source', 'due', 'effort', 'hours', 'style', 'created'],
    sessions: ['id', 'task_id', 'date', 'mins', 'done'],
    activity: ['date', 'minutes'],
  };
  const DEFAULT_CFG = {                             // used if categories/sources/quotes.csv cannot be read
    categories: { 'Assignment': 2, 'Exam': 6, 'Lab Submission': 3, 'Project': 10 },
    sources: ['LMS', 'WhatsApp', 'Google Classroom', 'Email', 'Notice Board'],
    quotes: ['Small steps every day beat last-minute marathons.', 'Done is better than perfect. Start the first 25 minutes.',
             'Your future self is already thanking you for today.', 'Focus on progress, not pressure.',
             'One session at a time. You\u2019ve got this.', 'Rest is part of the plan, so take the break.',
             'Consistency turns effort into results.'],
  };
  const state = { tasks: [], activity: {}, cfg: JSON.parse(JSON.stringify(DEFAULT_CFG)) };
  const listeners = [];
  let pendingRebase = false;

  // ---- persistence ----
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (d) { state.tasks = d.tasks || []; state.activity = d.activity || {}; if (d.cfg) state.cfg = d.cfg; }
    } catch (e) { /* ignore corrupt data */ }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function commit() { save(); listeners.forEach((fn) => fn()); }       // call after every change
  const onChange = (fn) => listeners.push(fn);
  const byId = (id) => state.tasks.find((t) => t.id === id);

  // ---- CSV <-> state ----
  function fromTables(tb) {
    if (tb.tasks) {
      const sess = {};
      (tb.sessions || []).forEach((s) => (sess[s.task_id] = sess[s.task_id] || []).push({ id: s.id || uid(), date: s.date, mins: +s.mins || 0, done: s.done === '1' || s.done === 'true' }));
      state.tasks = tb.tasks.filter((r) => r.title && r.due).map((r) => ({
        id: r.id || uid(), title: r.title, subj: r.subject || '', cat: r.category, src: r.source, due: r.due,
        eff: +r.effort || 3, hours: Math.max(0.5, +r.hours || 2), style: r.style || '50/10', created: r.created || r.due, sessions: sess[r.id] || [] }));
    }
    if (tb.activity) { state.activity = {}; tb.activity.forEach((r) => { if (r.date) state.activity[r.date] = +r.minutes || 0; }); }
    if (tb.categories) { const c = {}; tb.categories.forEach((r) => { if (r.name) c[r.name] = +r.base_hours || 2; }); if (Object.keys(c).length) state.cfg.categories = c; }
    if (tb.sources && tb.sources.length) state.cfg.sources = tb.sources.map((r) => r.name).filter(Boolean);
    if (tb.quotes && tb.quotes.length) state.cfg.quotes = tb.quotes.map((r) => r.text).filter(Boolean);
  }
  function toCsv() {
    const T = state.tasks;
    return {
      'tasks.csv': CSV.stringify(T.map((t) => ({ id: t.id, title: t.title, subject: t.subj, category: t.cat, source: t.src, due: t.due, effort: t.eff, hours: t.hours, style: t.style, created: t.created })), COLS.tasks),
      'sessions.csv': CSV.stringify(T.flatMap((t) => t.sessions.map((s) => ({ id: s.id, task_id: t.id, date: s.date, mins: s.mins, done: s.done ? 1 : 0 }))), COLS.sessions),
      'activity.csv': CSV.stringify(Object.keys(state.activity).sort().map((d) => ({ date: d, minutes: state.activity[d] })), COLS.activity),
    };
  }
  function exportCsv() { Object.entries(toCsv()).forEach(([name, text]) => CSV.download(name, text));   /* same click = one user gesture */ }

  // Identify a CSV by its header so file names don't matter.
  function kindOf(rows) {
    const h = Object.keys(rows[0] || {});
    if (h.includes('task_id')) return 'sessions'; if (h.includes('title')) return 'tasks'; if (h.includes('minutes')) return 'activity';
    if (h.includes('base_hours')) return 'categories'; if (h.includes('text')) return 'quotes'; if (h.includes('name')) return 'sources';
    return null;
  }
  // Sample dates are stored relative to the day the sample was made; shift them so the sample looks "current".
  const shift = (s, n) => { const m = /^(\d{4})-(\d\d)-(\d\d)(.*)$/.exec(s || ''); return m ? dateKey(new Date(+m[1], +m[2] - 1, +m[3] + n)) + m[4] : s; };
  function rebase(tb) {
    const anchor = (tb.activity || []).map((r) => r.date).sort().pop();       // newest activity day = "today" in the sample
    if (!anchor) return;
    const a = anchor.split('-'), now = new Date(), n = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(+a[0], +a[1] - 1, +a[2])) / 864e5);
    (tb.tasks || []).forEach((r) => { r.due = shift(r.due, n); r.created = shift(r.created, n); });
    (tb.sessions || []).forEach((r) => { r.date = shift(r.date, n); });
    (tb.activity || []).forEach((r) => { r.date = shift(r.date, n); });
  }

  // ---- loading data ----
  async function fetchTables(names) {                // works when served over http(s); blocked on file://
    if (location.protocol === 'file:') throw new Error('file page: browsers block fetch from disk');
    const tb = {};
    for (const n of names) { const r = await fetch('data/' + n + '.csv'); if (!r.ok) throw new Error(n); tb[n] = CSV.parse(await r.text()); }
    return tb;
  }
  async function loadConfig() { try { fromTables(await fetchTables(['categories', 'sources', 'quotes'])); } catch (e) { /* keep defaults */ } }

  async function importFiles(files, doRebase) {      // from the file picker
    const tb = {};
    for (const f of files) { const rows = CSV.parse(await f.text()), k = rows.length ? kindOf(rows) : null; if (k) tb[k] = rows; }
    if (!tb.tasks && !tb.activity && !tb.categories && !tb.sources && !tb.quotes) throw new Error('No Plannify CSV files recognised. Choose tasks.csv, sessions.csv and activity.csv.');
    if (doRebase) rebase(tb);
    fromTables(tb); commit();
    return tb.tasks ? `Loaded ${state.tasks.length} tasks.` : 'Settings loaded.';
  }
  function pick(doRebase) { pendingRebase = doRebase; $('file').value = ''; $('file').click(); }
  const wasSampleRequest = () => pendingRebase;

  // Sample data: try reading data/*.csv directly; if the browser blocks that, ask for the files.
  async function loadSample() {
    try { const tb = await fetchTables(['tasks', 'sessions', 'activity', 'categories', 'sources', 'quotes']); rebase(tb); fromTables(tb); commit(); return `Sample loaded: ${state.tasks.length} tasks.`; }
    catch (e) { pick(true); return 'Your browser blocks reading files from disk. Select the CSV files in the data folder (tasks, sessions, activity).'; }
  }

  // ---- changes ----
  function addTask(t) { state.tasks.push(t); commit(); }
  function removeTask(id) { state.tasks = state.tasks.filter((t) => t.id !== id); commit(); }
  function addMinutes(m) { const k = dateKey(new Date()); state.activity[k] = (state.activity[k] || 0) + m; commit(); }
  function clearAll() { state.tasks = []; state.activity = {}; commit(); }

  return { state, load, commit, onChange, byId, loadConfig, loadSample, importFiles, pick, wasSampleRequest, exportCsv, addTask, removeTask, addMinutes, clearAll };
})();
