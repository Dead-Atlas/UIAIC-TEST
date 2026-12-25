(() => {
  const el = document.getElementById('loader'), num = document.getElementById('ldn');
  const root = document.documentElement, start = performance.now();
  root.classList.add('loading');
  let ready = false, p = 0;
  addEventListener('load', () => document.fonts.ready.then(() => { ready = true; }));
  const tick = () => {
    const t = performance.now() - start;
    const goal = (ready && t > 1400) || t > 6000 ? 1 : Math.min(0.9, t / 1600);
    p += (goal - p) * 0.09;
    if (goal === 1 && p > 0.995) p = 1;
    el.style.setProperty('--p', p);
    num.textContent = Math.round(p * 100).toLocaleString('fa-IR') + '٪';
    if (p < 1) return requestAnimationFrame(tick);
    setTimeout(() => { el.classList.add('done'); root.classList.remove('loading'); }, 250);
  };
  tick();
})();
