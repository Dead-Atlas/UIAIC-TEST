(() => {
  const STEPS = [
    ['تیم بساز', 'مدل را آموزش بده', 'نتیجه را رقابت بده'], ['مفهوم را یاد بگیر', 'خودت کد بزن', 'پروژه تحویل بده'],
    ['گوش بده', 'سؤال بپرس', 'ارتباط بساز'], ['ثبت‌نام کن', 'از نزدیک ببین', 'مسیرت را پیدا کن'],
    ['مقاله بخوان', 'ایده را آزمایش کن', 'نتیجه را منتشر کن'],
    ['بخوان', 'امتحان کن', 'تجربه‌ات را بنویس'], ['فرم را پر کن', 'ایمیل را بفرست', 'به جمع ما بیا']];
  document.querySelectorAll('.sheet .face').forEach((f, k) => {
    f.querySelector('.go').insertAdjacentHTML('beforebegin', '<div class="steps">' + STEPS[k].map((t, i) =>
      `<div style="--i:${i}"><b>${(i + 1).toLocaleString('fa-IR')}</b>${t}</div>`).join('') + '</div>');
  });

  const orb = document.createElement('div');
  orb.className = 'orb'; orb.setAttribute('aria-hidden', 'true');
  orb.innerHTML = '<div class="core"><img src="assets/uiaic-mark.png" alt=""></div>' +
    [['یادگیری ماشین', -.95, -.7, -7], ['بینایی ماشین', -1, .65, 5], ['LLM', -.6, 0, -3], ['رباتیک', .62, 0, 4], ['پردازش زبان', .95, -.7, 6], ['علم داده', 1, .65, -5]]
      .map(([t, x, y, r], i) => `<span style="--x:${x};--y:${y};--r:${r}deg;--d:${-i * .7}s">${t}</span>`).join('');
  document.getElementById('stage').appendChild(orb);

  const run = document.getElementById('run');
  const fade = () => {
    const h = Math.min(1, Math.max(0, scrollY / (run.offsetHeight - innerHeight) / .03));
    orb.style.opacity = 1 - h; orb.style.scale = 1 + h * .5; orb.style.visibility = h < 1 ? 'visible' : 'hidden';
  };
  addEventListener('scroll', fade, { passive: true }); fade();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    addEventListener('pointermove', (e) => { orb.style.translate = `${(e.clientX / innerWidth - .5) * 30}px ${(e.clientY / innerHeight - .5) * 20}px`; }, { passive: true });
})();
