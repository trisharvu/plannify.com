// Shared helpers (plain globals, so the app also works when opened by double-click from disk).
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const dateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;   // local YYYY-MM-DD
const toLocalInput = (d) => `${dateKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;    // local YYYY-MM-DDTHH:MM
const fmt = (d, o) => new Date(d).toLocaleString(undefined, o);
const DUE_FMT = { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' };
const uid = () => Math.random().toString(36).slice(2, 10);

const doneMin = (t) => t.sessions.filter((s) => s.done).reduce((a, s) => a + s.mins, 0);
const pct = (t) => Math.min(100, Math.round((doneMin(t) / (t.hours * 60)) * 100));
const hh = (m) => Math.round(m / 6) / 10 + 'h';

// Default estimate from the category's base hours (categories.csv) and effort 1-5.
const defaultHours = (base, eff) => Math.max(0.5, Math.round(base * (0.4 + 0.2 * eff) * 2) / 2);

// [css class, label] for a task card.
function status(t) {
  const p = pct(t);
  if (p >= 100) return ['done', 'Complete'];
  if (new Date(t.due) < Date.now()) return ['bad', 'Overdue'];
  const created = new Date(t.created).getTime();
  const elapsed = (Date.now() - created) / (new Date(t.due) - created);
  return p / 100 < elapsed - 0.15 ? ['warn', 'Behind schedule'] : ['ok', 'On track'];
}
