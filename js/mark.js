/* UIAIC: حروف پر از یک شبکه عصبی زنده؛ سیگنال‌ها بین گره‌ها می‌دوند و با اشاره‌گر روشن می‌شوند */
(() => {
  const box = document.querySelector('.nf-mark'), cv = box.querySelector('canvas'), ctx = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const base = document.createElement('canvas');
  let w = 0, h = 0, dpr = 1, nodes = [], edges = [], pulses = [], mouse = null, raf = 0, visible = false;

  function build() {
    w = box.clientWidth; if (!w) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    const m = base.getContext('2d');
    const font = (s) => `900 ${s}px Kalameh, sans-serif`;
    m.font = font(100);
    const size = 100 * w * 0.95 / m.measureText('UIAIC').width;
    m.font = font(size);
    const asc = m.measureText('UIAIC').actualBoundingBoxAscent;
    h = Math.round(asc * 0.72 + 12); /* حدود ۷۰٪ حروف دیده می‌شود */
    box.style.height = `${h}px`;
    for (const c of [cv, base]) { c.width = w * dpr; c.height = h * dpr; }
    m.setTransform(dpr, 0, 0, dpr, 0, 0);
    m.direction = 'ltr'; m.textAlign = 'center'; m.font = font(size);
    const y = asc + 10;
    const fill = m.createLinearGradient(0, 0, 0, h);
    fill.addColorStop(0, '#4A1D5E'); fill.addColorStop(1, '#2A0A14');
    m.fillStyle = fill; m.fillText('UIAIC', w / 2, y);
    const mask = m.getImageData(0, 0, base.width, base.height).data;
    const inside = (px, py) => px >= 0 && py >= 0 && px < w && py < h && mask[(Math.floor(py * dpr) * base.width + Math.floor(px * dpr)) * 4 + 3] > 200;
    const edge = m.createLinearGradient(0, 0, w, 0);
    ['#D7192F', '#F28C1B', '#FFB3C4', '#8FB8FF'].forEach((c, i) => edge.addColorStop(i / 3, c));
    m.strokeStyle = edge; m.lineWidth = Math.max(1.5, size / 200); m.strokeText('UIAIC', w / 2, y);

    const gap = Math.max(9, size / 17);
    nodes = [];
    for (let gy = gap / 2; gy < h; gy += gap) for (let gx = gap / 2; gx < w; gx += gap) {
      const x = gx + (Math.random() - 0.5) * gap * 0.7, ny = gy + (Math.random() - 0.5) * gap * 0.7;
      if (inside(x, ny)) nodes.push({ x, y: ny, next: [], f: Math.random() * 6.3 });
    }
    edges = [];
    nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b) => {
      if (Math.hypot(a.x - b.x, a.y - b.y) < gap * 1.55 && inside((a.x + b.x) / 2, (a.y + b.y) / 2)) { edges.push([a, b]); a.next.push(b); b.next.push(a); }
    }));
    const linked = nodes.filter((n) => n.next.length);
    pulses = linked.length ? Array.from({ length: Math.min(70, Math.round(w / 18)) }, () => {
      const a = linked[Math.floor(Math.random() * linked.length)];
      return { a, b: a.next[0], t: Math.random(), s: 0.012 + Math.random() * 0.022 };
    }) : [];
    draw(0);
  }

  function draw(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(base, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* بدون اشاره‌گر، یک موج نور آرام از چپ به راست می‌رود */
    const lx = mouse ? mouse.x : (t / 5) % (w * 1.4) - w * 0.2, ly = mouse ? mouse.y : h * 0.4, R = Math.max(90, w * 0.13);
    const heat = (x, y) => Math.max(0, 1 - Math.hypot(x - lx, y - ly) / R);
    ctx.lineWidth = 1;
    for (const [a, b] of edges) {
      const k = heat((a.x + b.x) / 2, (a.y + b.y) / 2);
      ctx.strokeStyle = `rgba(255,${179 + k * 60 | 0},${196 + k * 30 | 0},${0.16 + k * 0.75})`;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    for (const n of nodes) {
      const k = heat(n.x, n.y);
      ctx.fillStyle = k > 0.35 ? '#FFF4E2' : `rgba(255,179,196,${0.45 + 0.25 * Math.sin(t / 700 + n.f)})`;
      ctx.beginPath(); ctx.arc(n.x, n.y, 1.6 + k * 2.6, 0, 6.3); ctx.fill();
    }
    ctx.shadowColor = '#F28C1B'; ctx.shadowBlur = 14; ctx.fillStyle = '#FFD9A0';
    for (const p of pulses) {
      p.t += p.s;
      if (p.t >= 1) { const from = p.a; p.a = p.b; const c = p.a.next.filter((n) => n !== from); p.b = c[Math.floor(Math.random() * c.length)] || from; p.t = 0; }
      ctx.beginPath(); ctx.arc(p.a.x + (p.b.x - p.a.x) * p.t, p.a.y + (p.b.y - p.a.y) * p.t, 2.4, 0, 6.3); ctx.fill();
    }
    ctx.shadowBlur = 0;
  }

  const loop = (t) => { draw(t); raf = visible ? requestAnimationFrame(loop) : 0; };
  const move = (e) => { const r = cv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; if (still) draw(0); };
  cv.addEventListener('pointermove', move); cv.addEventListener('pointerdown', move);
  cv.addEventListener('pointerleave', () => { mouse = null; });
  document.fonts.load('900 100px Kalameh').finally(() => {
    new ResizeObserver(() => { if (box.clientWidth !== w) build(); }).observe(box);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf && !still) raf = requestAnimationFrame(loop); }).observe(box);
  });
})();
