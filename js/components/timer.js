// Focus timer. A finished focus round adds minutes to the streak (saved in activity.csv on export).
const Timer = (() => {
  const MODES = { focus: 25, short: 5, long: 15 };
  let mode = 'focus', total = 1500, left = 1500, tm = null;
  function draw() { $('tm').textContent = `${pad(Math.floor(left / 60))}:${pad(left % 60)}`; $('ring').style.strokeDashoffset = 339.3 * (1 - left / total); $('tgo').textContent = tm ? 'Pause' : 'Start'; }
  const stop = () => { clearInterval(tm); tm = null; };
  function init() {
    document.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => {
      document.querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('on', x === b));
      mode = b.dataset.m; total = left = MODES[mode] * 60; stop(); draw(); });
    $('tgo').onclick = () => {
      if (tm) { stop(); draw(); return; }
      tm = setInterval(() => { left--; if (left <= 0) { stop(); left = total; if (mode === 'focus') Store.addMinutes(MODES.focus);
        $('tm').textContent = 'Done!'; $('tgo').textContent = 'Start'; setTimeout(draw, 2500); return; } draw(); }, 1000); draw(); };
    $('trs').onclick = () => { stop(); left = total; draw(); };
    draw();
  }
  return { init };
})();
