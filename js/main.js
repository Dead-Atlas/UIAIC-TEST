/* انجمن هوش مصنوعی دانشگاه اصفهان — موتور جاده اسکرولی (الهام‌گرفته از jammie.ai) */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hx = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* هشت بخش جاده: کارهایی که انجمن انجام می‌دهد */
const SEGS = [
  { key: 'مسابقات', bg: '#D7192F', fg: '#FFF4E2', side: '#8E0E20', sub: 'چالش‌های تخصصی هوش مصنوعی', cap: 'استعدادت را نشان بده', lab: 'مسابقات علمی بین‌دانشگاهی',
    chips: ['کگل', 'هکاتون', 'چالش ملی'], more: ['مدل‌سازی', 'بینایی ماشین', 'پردازش زبان'],
    ui: ['🏆', 'مسابقه بعدی', 'ثبت‌نام باز است'],
    moves: ['برگزاری چالش‌های تخصصی هوش مصنوعی', 'مسابقات علمی بین‌دانشگاهی', 'رقابت‌های مدل‌سازی و داده‌کاوی', 'چالش‌های Kaggle و مسابقات آنلاین', 'هکاتون‌های تیمی و رویدادهای فشرده'] },
  { key: 'کارگاه‌ها', bg: '#5A2A70', fg: '#FFF4E2', side: '#2E1240', sub: 'آموزش عملی و پروژه‌محور', cap: 'از صفر تا پروژه واقعی', lab: 'کارگاه‌های تخصصی و دوره‌ها',
    chips: ['یادگیری ماشین', 'یادگیری عمیق', 'NLP'], more: ['بینایی ماشین', 'LLMها', 'علم داده'],
    ui: ['🧠', 'کارگاه بعدی', 'یادگیری عمیق'],
    moves: ['دوره‌های تخصصی یادگیری ماشین', 'کارگاه‌های یادگیری عمیق و شبکه‌های عصبی', 'پردازش زبان طبیعی و مدل‌های زبانی', 'بینایی ماشین و پردازش تصویر', 'کارگاه‌های پایتون برای هوش مصنوعی'] },
  { key: 'کنفرانس‌ها', bg: '#1D5FB0', fg: '#FFF4E2', side: '#0E3566', sub: 'همایش‌های علمی و نشست‌ها', cap: 'با متخصصان هم‌صحبت شو', lab: 'همایش‌های علمی با حضور اساتید',
    chips: ['اساتید', 'محققان', 'صنعت'], more: ['وبینار', 'پنل تخصصی', 'کارگاه'],
    ui: ['🎤', 'نشست بعدی', 'با حضور متخصصان'],
    moves: ['برگزاری همایش‌های علمی با حضور اساتید', 'نشست‌های تخصصی با محققان برجسته', 'وبینارهای آشنایی با فناوری‌های نوین', 'پنل‌های صنعت و دانشگاه', 'ارائه دستاوردهای پژوهشی اعضا'] },
  { key: 'بازدیدها', bg: '#F28C1B', fg: '#1E1412', side: '#9A5200', sub: 'از آزمایشگاه تا صنعت', cap: 'از نزدیک ببین', lab: 'بازدید از مراکز تحقیقاتی و شرکت‌ها',
    chips: ['مراکز تحقیقاتی', 'شرکت‌ها', 'آزمایشگاه‌ها'], more: ['استارتاپ‌ها', 'کارخانه‌ها', 'پژوهشکده‌ها'],
    ui: ['🔭', 'بازدید بعدی', 'ثبت‌نام آزاد'],
    moves: ['بازدید از مراکز تحقیقاتی پیشرو', 'بازدید از شرکت‌های فناوری و استارتاپ‌ها', 'بازدید از آزمایشگاه‌های پیشرفته هوش مصنوعی', 'آشنایی با فضای واقعی کار و پژوهش', 'ارتباط مستقیم با فعالان صنعت'] },
  { key: 'پژوهش', bg: '#1F7A3A', fg: '#FFF4E2', side: '#0E4420', sub: 'پروژه‌های تحقیقاتی و همکاری', cap: 'ایده‌ات را جدی بگیر', lab: 'پروژه‌های پژوهشی و مقالات',
    chips: ['پروژه', 'مقاله', 'همکاری'], more: ['اساتید', 'پژوهشگران', 'آزمایشگاه'],
    ui: ['🔬', 'پروژه جاری', 'در حال انجام'],
    moves: ['انجام پروژه‌های تحقیقاتی کاربردی', 'همکاری با اساتید و پژوهشگران', 'کار بر روی حوزه‌های نوین هوش مصنوعی', 'نگارش و ارائه مقالات علمی', 'تشکیل تیم‌های پژوهشی دانشجویی'] },
  { key: 'دپارتمان‌ها', bg: '#C98A3D', fg: '#1E1412', side: '#7A4F1C', sub: 'شش دپارتمان تخصصی', cap: 'جای خودت را پیدا کن', lab: 'دپارتمان‌های تخصصی انجمن',
    chips: ['آموزشی', 'رویداد', 'علمی'], more: ['بازدید', 'فرهنگی', 'تولید محتوا'],
    ui: ['🗂️', 'دپارتمان‌ها', 'شش تیم فعال'],
    moves: ['دپارتمان برنامه‌ریزی و آموزشی', 'دپارتمان رویداد و نشست‌ها', 'دپارتمان بازدید و ارتباطات صنعتی', 'دپارتمان فعالیت‌های فرهنگی', 'دپارتمان علمی و تولید محتوا'] },
  { key: 'بلاگ', bg: '#FFB3C4', fg: '#1E1412', side: '#B8667F', sub: 'تازه‌ترین مطالب آموزشی', cap: 'بخوان، یاد بگیر، بساز', lab: 'مقالات و نوشته‌های علمی',
    chips: ['آموزش', 'خبر', 'پژوهش'], more: ['مدل‌های زبانی', 'راهنما', 'تجربه'],
    ui: ['✍️', 'مقاله تازه', 'مدل‌های زبانی بزرگ'],
    moves: ['مدل‌های زبانی بزرگ چطور کار می‌کنند؟', 'چطور یک مقاله علمی هوش مصنوعی بخوانیم؟', 'پایتون برای هوش مصنوعی: پنج کتابخانه مهم', 'یادگیری ماشین از صفر: نقشه راه دانشجوها', 'اولین مسابقه Kaggle: راهنمای شروع'] },
  { key: 'عضویت', bg: '#FFF4E2', fg: '#1E1412', side: '#C9B79C', sub: 'بخشی از انجمن ما باش', jam: true, lab: 'به جمع ما بپیوند',
    chips: ['دانشجو', 'علاقه‌مند', 'همکاری'], more: ['عضویت', 'داوطلبی', 'همکاری سازمانی'],
    ui: ['🤝', 'عضویت در انجمن', 'فرم ثبت‌نام'],
    moves: ['ثبت‌نام در کارگاه‌ها و رویدادها', 'پیوستن به دپارتمان‌های تخصصی', 'همکاری در پروژه‌های پژوهشی', 'شرکت در مسابقات و چالش‌ها', 'همکاری سازمانی و حمایت از رویدادها'] }
];
const NS = SEGS.length;

/* ---------- دنیای سه‌بعدی ---------- */
const world = $('#world');
const S = 3000, TILT = 66, SH = 1000;
let W = 900;
const GH = 12600 + (NS - 8) * 0;

const tick = (y0, hh) => {
  let r = '';
  for (let y = Math.ceil(y0 / 100) * 100; y < y0 + hh; y += 100) {
    const maj = y % 500 === 0, o = y - y0;
    r += `<i class="${maj ? 'maj' : 'min'}" style="top:${o}px"></i>`;
    if (maj && y >= -2000) r += `<b style="top:${o}px">${(y + 2000).toLocaleString('en-US')}</b>`;
  }
  return r;
};

let html = `<div class="ground" style="left:-6000px;width:12000px;top:0;height:${GH}px"></div>`;
SEGS.forEach((s, k) => {
  const yb = k * S;
  let top = yb - 500, h = S;
  if (k === 0) { top -= 7000; h += 7000; }
  if (k === NS - 1) h += 900;
  for (let y = top; y < top + h; y += 2500) {
    const hh = Math.min(2500, top + h - y) + 1;
    html += `<div class="seg${y === yb - 500 ? ' first' : ''}" data-w data-y="${y}" data-h="${hh}" style="--bg:${s.bg};--fg:${s.fg};top:${y}px;height:${hh}px"><span class="edge l"></span><span class="edge r"></span><span class="ruler l">${tick(y, hh)}</span><span class="ruler r">${tick(y, hh)}</span></div>`;
  }
});
world.innerHTML = html;
const ground = world.querySelector('.ground');
const segs = [...world.querySelectorAll('[data-w]')].map((el) => ({ el, y: +el.dataset.y, h: +el.dataset.h }));
const add = (cls, css) => { const e = document.createElement('div'); e.className = cls; if (css) e.style.cssText = css; world.appendChild(e); return e; };

/* پنجره‌های نورانی پس‌زمینه */
const panesXY = [[8, 14, 16, 30], [26, 14, 16, 30], [8, 47, 16, 30], [26, 47, 16, 30], [64, 6, 12, 22], [78, 6, 12, 22], [64, 31, 12, 22], [78, 31, 12, 22]];
const panes = panesXY.map(() => add('pane'));
const wmw = add('wmw');
wmw.innerHTML = '<span class="wm"></span>';

const titles = [], pivots = [], sheets = [], moves = [];

SEGS.forEach((s, k) => {
  const yb = k * S;
  const dark = s.bg !== '#FFF4E2' && s.bg !== '#FFB3C4';
  const light = !dark;
  const tf = light ? '#D7192F' : '#FFF4E2';
  const ts = light ? '#8E0E20' : mix(s.side, '#000000', 0.15);
  const tk = light ? '#5A0812' : mix(s.side, '#000000', 0.45);

  /* عنوان سه‌بعدی روی جاده */
  const N = 10;
  const t = add('tt');
  t.style.cssText = `--tf:${tf};--ts:${ts};--tk:${tk}`;
  const word = s.key;
  t.innerHTML = `<span class="w">${Array.from({ length: N }, (_, j) => `<i class="b${j === 0 ? ' k' : ''}" style="transform:translateZ(${(-(N - j) * 1.12).toFixed(2)}px)">${word}</i>`).join('')}<i class="f">${word}</i></span>`;
  titles.push({ el: t, y: yb + 40, k });
  const pv = add('pivot'); pv.style.setProperty('--fg', s.fg); pivots.push({ el: pv, y: yb + 40 });

  /* شیت: صفحه‌ای که مثل کتاب پاپ‌آپ بالا می‌آید */
  const sbg = dark ? mix(s.bg, '#FFFFFF', 0.07) : mix(s.bg, '#000000', 0.05);
  const sln = dark ? 'rgba(255,244,226,.36)' : 'rgba(30,20,18,.28)';
  const slip = mix(s.bg, '#000000', 0.38);
  const sh = add('sheet ' + (dark ? 'dark' : 'light'));
  sh.style.cssText = `--fg:${s.fg};--bg:${s.bg};--sbg:${sbg};--sln:${sln};--slip:${slip};width:700px;height:${SH}px`;
  sh.innerHTML = [0, 1, 2, 3, 4].map((j) => `<div class="pl${j === 4 ? ' z' : ''}" style="top:${j * SH / 5}px;height:${SH / 5 + (j < 4 ? 1 : 0)}px"></div>`).join('') + `<div class="face">
    <h4 class="sh-cap">${s.cap}</h4>
    <div class="sh-sub">${s.sub}</div>
    <ul class="chips">${s.chips.map((c) => `<li>${c}</li>`).join('')}</ul>
    <ul class="sh-list">${s.moves.slice(0, 4).map((m) => `<li>${m}</li>`).join('')}</ul>
    <a class="go" href="#about"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>${s.jam ? 'عضو شو' : 'بیشتر بدان'}</a>
    <div class="ui"><span class="dot">${s.ui[0]}</span><span>${s.ui[1]}<small>${s.ui[2]}</small></span></div>
  </div>
  <div class="lip"></div>`;
  sheets.push({ el: sh, y: yb + 330, k, s, f: 1 });

  /* حرکات چاپ‌شده روی جاده */
  const ink = mix(s.bg, '#000000', dark ? 0.34 : 0.24), hi = mix(s.bg, '#FFFFFF', dark ? 0.16 : 0.3);
  const cream = s.bg === '#FFF4E2';
  const lt = cream ? mix(s.bg, '#D7192F', 0.7) : mix(s.bg, '#FFF8EC', dark ? 0.62 : 0.8);
  const gl = cream ? 'rgba(215,25,47,.32)' : dark ? 'rgba(255,244,226,.5)' : 'rgba(255,255,255,.9)';
  const mv = add('mv ' + (dark ? 'dark' : 'light'));
  mv.style.cssText = `--ink:${ink};--hi:${hi};--lt:${lt};--gl:${gl};width:840px`;
  mv.innerHTML = `<p class="mk">${s.jam ? 'چه کارهایی می‌توانی با ما انجام دهی' : 'همه کارهایی که انجمن در ' + s.key + ' انجام می‌دهد'}</p><ol>${s.moves.map((m, i) => `<li><b>${String(i + 1).padStart(2, '0')}</b><span class="t">${m}</span></li>`).join('')}</ol>`;
  moves.push({ el: mv, y: yb + 1560, li: [...mv.querySelectorAll('.mk,li')].map((el) => ({ el })) });
});

/* rail */
$('#rail').innerHTML = SEGS.map((s, i) => `<li data-i="${i}">${s.key}</li>`).join('');
const railEl = $('#rail'), railLi = [...document.querySelectorAll('#rail li')];
const backEl = $('#backb');

/* ---------- دوربین ---------- */
let mob = false, s0 = 2, oy0 = 0, cam0 = 0, SW = 700, mx = 0, mxc = 0;
const P = { tilt0: 0.006, tilt1: 0.06, tr0: 0.06, tr1: 0.915, dawn0: 0.915, dawn1: 0.955, end0: 0.94, end1: 0.97 };
const camFor = (k) => sheets[k].y + 700;
const C0 = -450, U1 = camFor(NS - 1) + 1700;
const camAt = (u) => C0 + u * (U1 - C0);

function layout() {
  const vw = innerWidth, vh = innerHeight;
  mob = vw < 760;
  W = mob ? Math.min(vw * 1.08, 640) : 900;
  SW = mob ? W * 0.84 : 700;
  segs.forEach((s) => { s.el.style.left = (-W / 2) + 'px'; s.el.style.width = W + 'px'; });
  $('#stage').style.perspective = (mob ? 1000 : 1400) + 'px';
  s0 = Math.max(vw / W, 1) * 1.04; oy0 = vh * 0.5; cam0 = camAt(0);
  const toW = (x, y) => [(x - vw / 2) / s0, (y - oy0) / s0 + cam0];
  panesXY.forEach(([px, py, pw, ph], i) => {
    const [x, y] = toW(vw * (-0.1 + 1.2 * px / 100), vh * (-0.1 + 1.2 * py / 100));
    const e = panes[i];
    e.style.width = (vw * 1.2 * pw / 100 / s0) + 'px';
    e.style.height = (vh * 1.2 * ph / 100 / s0) + 'px';
    e.style.transform = `translate3d(${x}px,${y}px,1px) skewX(-8deg)`;
  });
  const ww = W * 0.62;
  wmw.style.width = ww + 'px'; wmw.style.height = ww + 'px';
  wmw.style.transform = `translate3d(${-ww / 2}px,${-ww / 2}px,2px)`;
  const f = SW / 700;
  sheets.forEach((p) => { p.f = f; p.el.style.transformOrigin = `350px ${SH / 2}px`; p.el._c && delete p.el._c.transform; });
  const mf = mob ? W * 0.92 / 840 : 1;
  moves.forEach((m) => {
    if (m.y0 == null) m.y0 = m.y;
    m.y = m.y0 - (mob ? 410 : 0);
    m.el.style.transform = `translate3d(${-420 * mf}px,${m.y}px,1px) scale(${mf})`;
    m.el.style.transformOrigin = '0 0'; m.f = mf;
  });
  pivots.forEach((p, i) => {
    const pw = Math.min(SW, titles[i].el.offsetWidth * 1.3 + 60);
    p.w = pw; p.h = pw * 0.36; p.el.style.width = pw + 'px'; p.el.style.height = p.h + 'px';
  });
  dirty = true;
  measureRun();
}
let dirty = true, lastMx = 0;
addEventListener('resize', layout);

const run = $('#run');
let runTop = 0, runSpan = 1;
function measureRun() { runTop = run.offsetTop; runSpan = Math.max(1, run.offsetHeight - innerHeight); }
let forceP = null;
const prog = () => forceP != null ? forceP : clamp((scrollY - runTop) / runSpan);

/* ---------- حلقه فریم ---------- */
const hookEl = $('#hook'), hookpEl = $('#hookp'), hillEl = $('#hill'), dockEl = $('#dock');
const stageEl = $('#stage'), dawnEl = $('#dawn'), endEl = $('#endc'), goalEl = $('#goal'), legalEl = $('#legalbar');
let cur = 0, lastCur = -1, lastCam = 0, speed = 0, lastT = performance.now(), seg = 0, tint = '';

const css = (el, k, v) => { const c = el._c || (el._c = {}); if (c[k] !== v) { c[k] = v; el.style[k] = v; } };
const tog = (el, k, v) => { const c = el._c || (el._c = {}), q = '.' + k; if (c[q] !== v) { c[q] = v; el.classList.toggle(k, v); } };
const show = (el, v) => css(el, 'visibility', v ? 'visible' : 'hidden');

function frame() {
  requestAnimationFrame(frame);
  const nowT = performance.now(), dt = Math.min(64, nowT - lastT); lastT = nowT;
  const target = prog();
  cur = reduce ? target : cur + (target - cur) * (1 - Math.exp(-dt / 110));
  if (Math.abs(target - cur) < 0.00005) cur = target;
  mxc += (mx - mxc) * (1 - Math.exp(-dt / 260));
  if (Math.abs(mx - mxc) < 0.0005) mxc = mx;
  if (!dirty && cur === lastCur && mxc === lastMx && speed < 0.004) { speed = 0; return; }
  dirty = false; lastCur = cur; lastMx = mxc;
  const p = cur, vw = innerWidth, vh = innerHeight;

  /* هیرو */
  const h0 = ss(0, 0.03, p);
  css(hookEl, 'opacity', String(1 - h0)); hookpEl.style.opacity = String(1 - h0 * 1.6);
  css(hookEl, 'transform', `translateY(${(-h0 * 50).toFixed(1)}px)`);
  css(hillEl, 'transform', `translateY(${(vh * 0.8 + h0 * vh * 0.5).toFixed(1)}px)`);
  css(dockEl, 'opacity', String(1 - ss(0, 0.02, p)));
  css(dockEl, 'transform', `translateY(${(h0 * 140).toFixed(1)}px)`);
  show(dockEl, p <= 0.03);

  /* دوربین */
  const tl = ss(P.tilt0, P.tilt1, p), a = TILT * tl;
  const sc = lerp(s0, mob ? 1.1 : 1, tl), oy = lerp(oy0, vh * (mob ? 0.64 : 0.645), tl);
  const u = clamp((p - P.tr0) / (P.tr1 - P.tr0));
  const camOff = mob ? 300 : 0, cam = camAt(u) - camOff;
  const vel = Math.min(1, Math.abs(cam - lastCam) / (mob ? 120 : 160)); lastCam = cam;
  speed += (vel - speed) * 0.12;
  const lens = (mob ? 1000 : 1400) * (1 - speed * 0.3);
  css(stageEl, 'perspective', lens.toFixed(0) + 'px');
  world.style.transform = `translate3d(${(-mxc * 40 * tl).toFixed(2)}px,${oy.toFixed(2)}px,0) rotateX(${a.toFixed(3)}deg) rotateZ(${(mxc * 1.4 * tl).toFixed(3)}deg) scale(${sc.toFixed(4)}) translate3d(0,${(-cam).toFixed(2)}px,0)`;
  css(ground, 'transform', `translate3d(0,${Math.floor((cam - 8400) / 60) * 60}px,0)`);
  segs.forEach((s) => show(s.el, s.y + s.h > cam - 9000 && s.y < cam + 4200));

  const fadeHero = 1 - ss(0.03, 0.062, p);
  panes.forEach((e) => { css(e, 'opacity', String(1 - tl)); show(e, tl < 1); });
  css(wmw, 'opacity', String(fadeHero)); show(wmw, fadeHero > 0);

  /* عنوان‌ها */
  const tx = mob ? 0 : -SW * 0.12;
  titles.forEach((t, i) => {
    const d = t.y - cam, vis = tl > 0.97 && d > -3000 && d < 320, pv = pivots[i];
    show(t.el, vis); show(pv.el, vis);
    if (!vis) { tog(t.el, 'lit', false); tog(pv.el, 'lit', false); return; }
    const f = clamp((d + 2700) / 2600), yaw = reduce ? 0 : lerp(55, -45, f) + mxc * 18;
    css(t.el, 'transform', `translate3d(${tx}px,${t.y}px,0) rotateX(-90deg) rotateY(${yaw.toFixed(1)}deg) translateX(-50%)`);
    const on = d < 200 && d > -2500; tog(t.el, 'lit', on); tog(pv.el, 'lit', on);
    css(t.el, 'opacity', String(ss(-2750, -2150, d) * (1 - ss(420, 180, camFor(i) - (cam + camOff)))));
    css(pv.el, 'transform', `translate3d(${tx - pv.w / 2}px,${t.y - pv.h / 2}px,1px) rotate(${(-yaw * 0.6).toFixed(1)}deg)`);
  });

  /* شیت‌ها */
  sheets.forEach((sh) => {
    const d = sh.y - cam, vis = tl > 0.9 && d > -4000 && d < 900;
    show(sh.el, vis); tog(sh.el, 'lit', vis && d < 200); if (!vis) return;
    const c = camFor(sh.k) - (cam + camOff), up = reduce ? 0 : ss(620, 140, c) * (1 - ss(-300, -960, c)), rise = up * up * (3 - 2 * up);
    const gs = sh.f * (1 - rise * (mob ? 0.3 : 0.5));
    css(sh.el, 'transform', `translate3d(-350px,${(sh.y + (SH * sh.f - SH) / 2 + rise * (mob ? 240 : 330)).toFixed(1)}px,${(rise * SH / 2 * gs + rise * 4).toFixed(1)}px) rotateX(${(-a * rise).toFixed(2)}deg) scale(${gs.toFixed(4)})`);
  });

  /* حرکات */
  moves.forEach((m) => {
    const d = m.y - cam, vis = tl > 0.9 && d > -3400 && d < 500;
    show(m.el, vis); if (!vis) return;
    m.li.forEach((o, i) => {
      const yy = m.y + (i ? 64 + (i - 1) * 96 : 0) * m.f;
      tog(o.el, 'lit', yy - cam < -60);
    });
  });

  /* بخش در حال مطالعه */
  document.documentElement.dataset.dbg = JSON.stringify({cam:Math.round(cam),seg:seg,tl:+tl.toFixed(2),tt:titles.map(t=>Math.round(t.y-cam)),sheet:sheets.map(s=>Math.round(s.y-cam))});
  let best = 1e9; sheets.forEach((sh, k) => { const dd = Math.abs(camFor(k) - cam - camOff); if (dd < best) { best = dd; seg = k; } });

  /* کروم */
  const on = ss(P.tilt1 - 0.01, P.tilt1 + 0.005, p) * (1 - ss(P.dawn0 - 0.02, P.dawn0, p));
  css(railEl, 'opacity', String(on)); css(backEl, 'opacity', String(on)); show(backEl, on > 0);
  const rs = clamp(Math.floor((cam + camOff + 500) / S), 0, NS - 1);
  railLi.forEach((l, i) => tog(l, 'on', i === rs));

  /* پایان */
  const dw = ss(P.dawn0, P.dawn1, p);
  const tc = dw > 0.5 ? '#FFF4E2' : tl < 0.5 ? '#D7192F' : SEGS[rs].bg;
  if (tc !== tint) { tint = tc; document.body.style.backgroundColor = tc; }
  css(dawnEl, 'transform', `translateY(${lerp(vh * 1.05, -vh * 0.3, dw).toFixed(1)}px)`);
  const en = ss(P.end0, P.end1, p);
  css(endEl, 'opacity', String(en)); show(endEl, en > 0.02);
  legalEl && legalEl.classList.toggle('off', en > 0.02);
  css(endEl, 'transform', `translateY(${((1 - en) * 30).toFixed(1)}px)`);
}

/* ---------- تعامل ---------- */
addEventListener('pointermove', (e) => { mx = (e.clientX / innerWidth - 0.5) * 2; }, { passive: true });

function toSeg(k) {
  const u = (camFor(k) - C0) / (U1 - C0);
  const y = runTop + (P.tr0 + u * (P.tr1 - P.tr0)) * runSpan;
  scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
}
railLi.forEach((l, i) => l.addEventListener('click', () => toSeg(i)));
backEl.addEventListener('click', () => scrollTo({ top: runTop, behavior: reduce ? 'auto' : 'smooth' }));
$$('.wd a').forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); toSeg(+a.dataset.i); }));

/* نمایش تدریجی بخش about */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
$$('.rv').forEach((el) => io.observe(el));

/* هدف در پایان */
function setGoal(s) { if (goalEl) goalEl.innerHTML = `<i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${s.bg}"></i>شروع با ${s.key}`; }
$$('.sheet .go').forEach((b, i) => b.addEventListener('mouseenter', () => setGoal(SEGS[i])));

/* جایگذاری hookp زیر عنوان با توجه به ارتفاع واقعی */
function measureHook() {
  const h = hookEl, hp = hookpEl;
  if (!h || !hp) return;
  const f = () => { hp.style.top = (h.offsetTop + h.offsetHeight + 16) + 'px'; };
  f();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { f(); layout(); });
  addEventListener('resize', f);
}

layout();
measureHook();
requestAnimationFrame(frame);

/* لینک مستقیم به هر بخش جاده: #seg=3 */
const jump = () => {
  const m = /^#seg=(\d+)$/.exec(location.hash);
  if (!m) return;
  const k = clamp(+m[1], 0, NS - 1);
  const u = (camFor(k) - C0) / (U1 - C0);
  scrollTo({ top: runTop + (P.tr0 + u * (P.tr1 - P.tr0)) * runSpan, behavior: 'auto' });
};
addEventListener('hashchange', jump);
requestAnimationFrame(() => requestAnimationFrame(jump));
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(jump));

/* برای تست/اشتراک‌گذاری: #p=0.25 دوربین را روی نقطه دلخواه جاده نگه می‌دارد */
const pm = /^#p=([0-9.]+)$/.exec(location.hash);
if (pm) { forceP = clamp(parseFloat(pm[1])); cur = forceP; dirty = true; }
})();




