/* فوتر: ذره‌هایی که «آموزش می‌بینند» و کلمه می‌سازند */
(() => {
  const cv = document.getElementById('net'), ctx = cv.getContext('2d'), box = cv.parentElement;
  const loss = document.getElementById('nfloss'), input = document.getElementById('nfin');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const title = document.querySelector('.nf h2'), wakeBtn = document.getElementById('nfwake'), bar = document.getElementById('nfbar');
  const COLORS = ['#FFF4E2', '#FFF4E2', '#FFB3C4', '#F28C1B', '#D7192F', '#8FB8FF'];
  let w = 0, h = 0, pts = [], word = 'هوش مصنوعی', start = 1, raf = 0, seen = false, visible = false, mouse = null, frameNo = 0;
  let mode = 'word', stroke = [], down = null, charge = 0, touchY = null, eye = [];
  const scatter = (p) => { p.x = Math.random() * w; p.y = Math.random() * h; p.vx = p.vy = 0; };

  function learn() {
    mode = 'word'; pts.forEach((p, i) => { p.c = COLORS[i % COLORS.length]; });
    const off = document.createElement('canvas'); off.width = w; off.height = h;
    const o = off.getContext('2d', { willReadFrequently: true });
    o.direction = 'rtl'; o.textAlign = 'center'; o.textBaseline = 'middle';
    let size = Math.min(h * 0.7, 260);
    const font = () => { o.font = `900 ${size}px Kalameh, sans-serif`; };
    font(); size *= Math.min(1, w * 0.92 / o.measureText(word).width); font();
    o.fillText(word, w / 2, h / 2);
    const data = o.getImageData(0, 0, w, h).data, goal = [];
    const gap = w < 700 ? 4 : 5;
    for (let y = 0; y < h; y += gap) for (let x = 0; x < w; x += gap) if (data[(y * w + x) * 4 + 3] > 128) goal.push([x, y]);
    goal.sort(() => Math.random() - 0.5);
    goal.length = Math.min(goal.length, 3500);
    pts = goal.map(([tx, ty], i) => {
      const p = pts[i] || { c: COLORS[i % COLORS.length], k: 0.006 + Math.random() * 0.016 };
      if (!pts[i]) scatter(p);
      p.tx = tx; p.ty = ty; return p;
    });
    start = 0;
    if (still) { pts.forEach((p) => { p.x = p.tx; p.y = p.ty; }); draw(); loss.textContent = '۰٪'; }
  }

  /* ربات: هر ذره جایی روی یک شکل برداری دارد (مختصات حول مرکز، ارتفاع حدود ۲۰۰ واحد) */
  const PARTS = ['head', 'visor', 'eyeL', 'eyeR', 'body', 'heart', 'armL', 'armR', 'antenna'];
  const INK = { head: '#FFF4E2', visor: '#7B4A9C', eyeL: '#8FF3FF', eyeR: '#8FF3FF', body: '#FFF4E2', heart: '#D7192F', armL: '#F28C1B', armR: '#F28C1B', antenna: '#FFB3C4' };
  function shapes() {
    const c = document.createElement('canvas'); c.width = 260; c.height = 220;
    const g = c.getContext('2d', { willReadFrequently: true });
    const rr = (x, y, rw, rh, r) => { g.beginPath(); g.roundRect(x, y, rw, rh, r); g.fill(); };
    const dot = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const cut = (f) => { g.globalCompositeOperation = 'destination-out'; f(); g.globalCompositeOperation = 'source-over'; };
    const eyeAt = (x) => { g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = '#000'; g.beginPath(); g.arc(x, 77, 12, Math.PI, Math.PI * 2); g.stroke(); };
    const draws = {
      head: () => { rr(62, 30, 136, 90, 34); cut(() => rr(75, 43, 110, 64, 24)); rr(48, 58, 12, 36, 6); rr(200, 58, 12, 36, 6); },
      visor: () => { rr(79, 47, 102, 56, 21); cut(() => { dot(106, 74, 19); dot(154, 74, 19); }); },
      eyeL: () => eyeAt(106), eyeR: () => eyeAt(154),
      body: () => { rr(88, 128, 84, 66, 26); cut(() => dot(130, 158, 19)); rr(100, 198, 22, 16, 7); rr(138, 198, 22, 16, 7); },
      heart: () => dot(130, 158, 14),
      armL: () => { rr(62, 134, 18, 44, 9); dot(71, 186, 11); },
      armR: () => { rr(180, 134, 18, 44, 9); dot(189, 186, 11); },
      antenna: () => { rr(127, 14, 6, 16, 3); dot(130, 11, 10); }
    };
    return PARTS.map((name) => {
      g.clearRect(0, 0, 260, 220); g.fillStyle = '#000'; draws[name]();
      const d = g.getImageData(0, 0, 260, 220).data, list = [];
      for (let y = 0; y < 220; y += 2) for (let x = 0; x < 260; x += 2) if (d[(y * 260 + x) * 4 + 3] > 128) list.push([x, y]);
      return { name, list: list.sort(() => Math.random() - 0.5) };
    });
  }
  const turn = (x, y, ox, oy, a) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  function look(t) {
    const S = Math.min(w / 270, h / 232), cx = w / 2, cy = h / 2;
    const gx = mouse ? Math.max(-1, Math.min(1, (mouse.x - cx) / (w / 2))) : Math.sin(t / 900) * 0.6;
    const gy = mouse ? Math.max(-1, Math.min(1, (mouse.y - cy) / (h / 2))) : 0;
    const blink = t % 3800 < 170 ? 0.15 : 1, bob = Math.sin(t / 600) * 4;
    const wave = t % 6000 < 2400 ? -2.3 + Math.sin(t / 110) * 0.35 : 0;
    const beat = 1 + Math.max(0, Math.sin(t / 220)) * 0.18;
    pts.forEach((p, i) => {
      let [name, x, y] = eye[i];
      if (name === 'eyeL' || name === 'eyeR') { y = 73 + (y - 73) * blink + gy * 7; x += gx * 9; }
      else if (name === 'head' || name === 'visor' || name === 'antenna') { [x, y] = turn(x, y, 130, 120, gx * 0.09); x += gx * (name === 'visor' ? 5 : 2); y += gy * 3; }
      else if (name === 'heart') { x = 130 + (x - 130) * beat; y = 158 + (y - 158) * beat; }
      else if (name === 'armR') [x, y] = turn(x, y, 189, 140, wave);
      else if (name === 'armL') [x, y] = turn(x, y, 71, 140, Math.sin(t / 700) * 0.1);
      p.tx = cx + (x - 130) * S; p.ty = cy + (y - 112 + bob) * S;
    });
  }
  function assign() {
    while (pts.length < 2200) pts.push({ x: Math.random() * w, y: Math.random() * h, vx: 0, vy: 0, k: 0.04 });
    const parts = shapes(), total = parts.reduce((s, q) => s + q.list.length, 0);
    let k = 0, used = 0;
    eye = pts.map((p, i) => {
      while (k < parts.length - 1 && i >= (used + parts[k].list.length) * pts.length / total) used += parts[k++].list.length;
      const q = parts[k], [x, y] = q.list[i % q.list.length];
      p.c = INK[q.name];
      return [q.name, x, y];
    });
  }
  function wake() {
    if (mode === 'eye' || !pts.length) return;
    mode = 'eye'; start = 0;
    assign();
    if (!still) pts.forEach((p) => { p.vx += (Math.random() - 0.5) * 40; p.vy += (Math.random() - 0.5) * 40; p.k = 0.03 + Math.random() * 0.03; });
    title.textContent = 'سلام! بیدارم کردی. چی یادم می‌دی؟';
    wakeBtn.textContent = 'ربات بیدار است';
    if (still) { look(1000); pts.forEach((p) => { p.x = p.tx; p.y = p.ty; }); draw(); }
  }
  function paint() {
    pts.forEach((p, i) => {
      const s = stroke[Math.floor(i * stroke.length / pts.length)];
      p.tx = s.x + Math.sin(i * 12.9) * 7; p.ty = s.y + Math.cos(i * 78.2) * 7;
    });
    start = 0;
    if (still) { pts.forEach((p) => { p.x = p.tx; p.y = p.ty; }); draw(); }
  }

  function draw() {
    if (mode === 'eye' && !still) look(performance.now());
    ctx.clearRect(0, 0, w, h);
    let sum = 0;
    for (const p of pts) {
      if (!still) {
        p.vx = (p.vx + (p.tx - p.x) * p.k) * 0.86;
        p.vy = (p.vy + (p.ty - p.y) * p.k) * 0.86;
        if (mouse && mode === 'word') {
          const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy) || 1;
          if (d < 90) { const f = (90 - d) / 14; p.vx += dx / d * f; p.vy += dy / d * f; }
        }
        p.x += p.vx; p.y += p.vy;
      }
      const d = Math.hypot(p.tx - p.x, p.ty - p.y); sum += d;
      ctx.fillStyle = p.c; ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
    }
    if (mouse) {
      ctx.strokeStyle = 'rgba(255,244,226,.25)'; ctx.beginPath();
      let n = 0;
      for (const p of pts) if (n < 40 && Math.hypot(p.x - mouse.x, p.y - mouse.y) < 130) { ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(p.x, p.y); n++; }
      ctx.stroke();
    }
    if (!start) start = sum / (pts.length || 1) || 1;
    if (frameNo++ % 6 === 0) loss.textContent = Math.min(100, Math.round(sum / (pts.length || 1) / start * 100)).toLocaleString('fa-IR') + '٪';
  }

  const loop = () => { draw(); raf = visible ? requestAnimationFrame(loop) : 0; };
  const size = () => {
    if (box.clientWidth === w && box.clientHeight === h) return;
    w = cv.width = box.clientWidth; h = cv.height = box.clientHeight;
    if (seen) { if (mode === 'eye') assign(); else learn(); }
  };
  new ResizeObserver(size).observe(box);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible) return;
    if (!seen) { seen = true; size(); document.fonts.load('900 40px Kalameh').finally(learn); }
    if (!raf && !still) loop();
  }, { threshold: 0.25 }).observe(box);

  const at = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  cv.addEventListener('pointerdown', (e) => { down = at(e); stroke = []; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => {
    mouse = at(e);
    if (!down || mode === 'eye') return;
    if (!stroke.length && Math.hypot(mouse.x - down.x, mouse.y - down.y) < 8) return;
    mode = 'draw';
    const last = stroke[stroke.length - 1] || down, n = Math.ceil(Math.hypot(mouse.x - last.x, mouse.y - last.y) / 6);
    for (let i = 1; i <= n; i++) stroke.push({ x: last.x + (mouse.x - last.x) * i / n, y: last.y + (mouse.y - last.y) * i / n });
    if (stroke.length) paint();
  });
  cv.addEventListener('pointerup', (e) => {
    if (down && !stroke.length) {
      const m = at(e);
      pts.forEach((p) => { const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) || 1, f = 900 / (d + 30); p.vx += dx / d * f; p.vy += dy / d * f; });
      start = 0;
    }
    down = null; if (e.pointerType !== 'mouse') mouse = null;
  });
  cv.addEventListener('pointercancel', () => { down = mouse = null; });
  cv.addEventListener('pointerleave', () => { if (!down) mouse = null; });
  addEventListener('pointermove', (e) => { if (mode === 'eye') mouse = at(e); }, { passive: true });

  /* سورپرایز: ادامه دادن اسکرول در انتهای صفحه */
  const atEnd = () => innerHeight + scrollY >= document.documentElement.scrollHeight - 3;
  const feed = (d) => {
    if (mode === 'eye' || !atEnd() || d <= 0) return;
    charge = Math.min(1, charge + d / 900);
    bar.style.scale = `${charge} 1`;
    if (charge === 1) summon();
  };
  /* دکمه پایین صفحه است؛ اول برو سراغ ذره‌ها و بعد بیدارشان کن */
  const summon = () => {
    box.parentElement.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
    if (!pts.length) { seen = true; size(); learn(); }
    wake();
  };
  addEventListener('wheel', (e) => feed(e.deltaY), { passive: true });
  addEventListener('touchstart', (e) => { touchY = e.target === cv ? null : e.touches[0].clientY; }, { passive: true });
  addEventListener('touchmove', (e) => { if (touchY === null) return; const y = e.touches[0].clientY; feed((touchY - y) * 3); touchY = y; }, { passive: true });
  wakeBtn.addEventListener('click', () => { bar.style.scale = '1 1'; summon(); });

  /* پس‌زمینه‌ی مرورگر هم‌رنگ فوتر، تا پایین صفحه قرمز نشود */
  const meta = document.querySelector('meta[name="theme-color"]');
  new IntersectionObserver(([e]) => {
    document.documentElement.classList.toggle('at-foot', e.isIntersecting);
    meta.content = e.isIntersecting ? '#070405' : '#D7192F';
  }).observe(cv.closest('footer'));

  document.getElementById('nfform').addEventListener('submit', (e) => {
    e.preventDefault();
    word = input.value.trim() || 'هوش مصنوعی';
    if (!still) pts.forEach(scatter);
    wakeBtn.textContent = 'بیدار کردن ربات';
    title.textContent = 'هر چی توی ذهنته بنویس؛ ما یادش می‌گیریم.';
    learn();
  });

})();
