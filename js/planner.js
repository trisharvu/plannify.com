// Study-session planner: splits the remaining time into focus blocks spread over the days left.
const Planner = {
  plan(t, now = new Date()) {
    const focus = +t.style.split('/')[0], done = t.sessions.filter((s) => s.done);
    const left = Math.max(0, Math.round(t.hours * 60) - doneMin(t));
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (done.length) {
      const lastDone = done.map((s) => new Date(`${s.date}T00:00`)).reduce((latest, d) => d > latest ? d : latest);
      const nextDay = new Date(lastDone.getFullYear(), lastDone.getMonth(), lastDone.getDate() + 1);
      if (nextDay > start) start.setTime(nextDay.getTime());
    }
    const due = new Date(t.due), end = new Date(due.getFullYear(), due.getMonth(), due.getDate());
    const dayNumber = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
    const days = dayNumber(end) - dayNumber(start) + 1, n = Math.ceil(left / focus), out = [];
    if (days <= 0) { t.sessions = done; return; }
    for (let i = 0; i < n; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + Math.min(days - 1, Math.floor((i * days) / n)));
      out.push({ id: uid(), date: dateKey(d), mins: Math.min(focus, left - i * focus), done: false });
    }
    t.sessions = done.concat(out);          // finished sessions are always kept
  },
};
