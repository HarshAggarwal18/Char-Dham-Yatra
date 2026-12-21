// Char Dham Taxi — final design (developed from direction 5D, "Darshan first"). Built on v4 "follow the road". No libraries.
// 1. MapView: the relief map with a camera (pan/zoom), roads, pins and Golu's car.
// 2. Hero: the four temples, one photograph at a time; the yatra is chosen at Haridwar.
// 3. Journey: a pinned map; each scroll "beat" is one drive or one arrival.
// 4. Fare, questions, dialogs.
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const smooth = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const num = n => Math.round(n).toLocaleString('en-IN');
const IMG = 'img/';
const golu = n => IMG + 'golu/' + n + '.webp';
// pixel sizes of the poses, so each <img> can say how big it is before it loads
const GSIZE = { car: [320, 361], caring: [449, 720], chai: [339, 720], confirmed: [538, 720], 'd-badrinath': [653, 720], 'd-gangotri': [637, 720], 'd-haridwar': [645, 720], 'd-kedarnath': [720, 704], 'd-road': [720, 693], 'd-yamunotri': [634, 720], door: [720, 486], driving: [638, 720], fare: [495, 720], head: [160, 160], laugh: [404, 720], luggage: [634, 720], map: [517, 720], namaste: [279, 720], peaceful: [382, 720], phone: [446, 720], sleepy: [492, 720], 'taxi-wave': [720, 713], umbrella: [480, 720], wave: [534, 720], wink: [422, 720], wow: [374, 720] };
const gwh = n => GSIZE[n] ? ` width="${GSIZE[n][0]}" height="${GSIZE[n][1]}"` : '';
const isPhone = () => innerWidth < 900;
const SVGNS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs, parent) => { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
const ptsD = pts => pts && pts.length > 1 ? 'M' + pts.map(p => p[0] + ' ' + p[1]).join('L') : '';

// ---------- content for the arrivals ----------
const DHAM = {
  haridwar: { name: 'Haridwar', deva: 'हरिद्वार', place: 'Haridwar', photo: 'haridwar', golu: 'd-haridwar',
    tag: 'Every yatra begins at the evening aarti.',
    stats: [['314 m', 'above sea level'], ['6 am', 'the taxi is at your hotel']],
    say: 'Ek diya Ganga ji ko. Kal subah chhe baje — chalein?' },
  yamunotri: { name: 'Yamunotri', deva: 'यमुनोत्री', place: 'Yamunotri', photo: 'yamunotri', golu: 'd-yamunotri',
    tag: 'The daughter of the Sun.',
    stats: [['3,293 m', 'above sea level'], ['6 km', 'on foot from Janki Chatti']],
    tip: 'Ponies and palkis wait at Janki Chatti — book at the official counter.',
    legend: 'Yamuna is the daughter of Surya, the Sun, and the twin sister of Yama, the lord of death. It is said that her brother promised: whoever bathes in her waters will be spared a hard death. Her shrine sits under a glacier, beside springs so hot that pilgrims cook rice in them.',
    src: 'From the Puranas and local tradition.' },
  gangotri: { name: 'Gangotri', deva: 'गंगोत्री', place: 'Gangotri', photo: 'gangotri', golu: 'd-gangotri',
    tag: 'The river that fell from heaven.',
    stats: [['3,100 m', 'above sea level'], ['By road', 'to the temple door']],
    tip: 'No long walk today — a good day for parents to rest their knees.',
    legend: 'King Bhagiratha prayed for a thousand years to bring the heavenly river to earth and free the souls of his ancestors. Ganga came with a force that could have split the world — so Shiva caught her in his matted hair and let her down gently, in streams. Here she is still called Bhagirathi, after the king who would not give up.',
    src: 'From the Ramayana, the Mahabharata and the Puranas.' },
  kedarnath: { name: 'Kedarnath', deva: 'केदारनाथ', place: 'Kedarnath', photo: 'kedarnath', golu: 'd-kedarnath',
    tag: 'Where Shiva hid as a bull.',
    stats: [['3,583 m', 'above sea level'], ['16 km', 'on foot from Gaurikund']],
    tip: 'Start the walk by 5 am. Helicopters: book only on IRCTC HeliYatra, never through agents.',
    legend: 'After the great war, the Pandavas came to ask Shiva\'s forgiveness. He did not want to be found. He became a bull and hid among the herds — but Bhima knew him, and as the bull dived into the earth, Bhima caught its hump. That hump is worshipped here, at 3,583 metres, in a stone temple that has stood through centuries of snow.',
    src: 'As told in the Kedarkhand of the Skanda Purana and in local tradition.' },
  badrinath: { name: 'Badrinath', deva: 'बद्रीनाथ', place: 'Badrinath', photo: 'badrinath', golu: 'd-badrinath',
    tag: 'Where Vishnu meditated in the snow.',
    stats: [['3,133 m', 'above sea level'], ['By road', 'to the temple']],
    tip: 'Keep an hour for Mana village. Carry a shawl: evenings are cold even in June.',
    legend: 'Vishnu sat here in meditation, so still that the snow began to bury him. Lakshmi became a badri tree and bent over him, taking the snow upon herself. When he opened his eyes, he named the place for her devotion. Below, the Alaknanda roars; at the temple\'s feet, the hot spring of Tapt Kund steams in the cold.',
    src: 'From the Puranas and the temple tradition.' },
  home: { name: 'Ghar wapas', deva: 'घर वापसी', place: 'Haridwar', photo: 'devprayag', golu: 'laugh',
    tag: 'With stories for a lifetime.', say: 'Yatra poori! Ab ghar pe sabko kahaniyan sunaiye.' },
};

// ---------- 1. MapView ----------
class MapView {
  constructor(root, opts = {}) {
    this.root = root; this.o = opts;
    root.classList.add('mv');
    const cam = this.cam = document.createElement('div');
    cam.className = 'mv-cam';
    // phones show the map at well under 1440 px wide, so they never need the 2880 px file
    const set2x = isPhone() ? '' : ` srcset="${IMG}map/relief-map-1440.webp 1x, ${IMG}map/relief-map.webp 2x"`;
    cam.innerHTML = `<img class="mv-img" src="${IMG}map/relief-map-1440.webp"${set2x} alt="" width="1440" height="900" decoding="async" fetchpriority="low">`;
    const svg = svgEl('svg', { viewBox: '0 0 1440 900', class: 'mv-svg' }, cam);
    const g1 = svgEl('g', { class: 'mv-rivers' }, svg); MAP.rivers.forEach(r => svgEl('path', { d: ptsD(r.pts) }, g1));
    const g2 = svgEl('g', { class: 'mv-roads' }, svg); MAP.roads.forEach(r => svgEl('path', { d: ptsD(r) }, g2));
    const g3 = svgEl('g', { class: 'mv-walks' }, svg); MAP.walks.forEach(r => svgEl('path', { d: ptsD(r) }, g3));
    this.route = svgEl('g', { class: 'mv-route' }, svg);
    this.pinsEl = document.createElement('div'); this.pinsEl.className = 'mv-pins'; cam.appendChild(this.pinsEl);
    this.pins = {};
    (opts.towns || []).forEach(t => this.addPin(t, 'town'));
    ['Yamunotri', 'Gangotri', 'Kedarnath', 'Badrinath'].forEach(t => this.addPin(t, 'dham'));
    this.addPin('Haridwar', 'start');
    this.car = document.createElement('img');
    Object.assign(this.car, { className: 'mv-car', src: golu('car'), alt: '' });
    cam.appendChild(this.car);
    root.appendChild(cam);
    this.measure();
  }
  addPin(name, kind) {
    const [x, y] = MAP.places[name];
    const d = document.createElement('div');
    d.className = 'pin ' + kind; d.style.left = x + 'px'; d.style.top = y + 'px';
    d.innerHTML = `<i></i><span>${name}</span>`;
    this.pinsEl.appendChild(d); this.pins[name] = d; return d;
  }
  measure() { const r = this.root.getBoundingClientRect(); this.W = r.width; this.H = r.height; this.s0 = Math.max(this.W / 1440, this.H / 900); }
  fit(b, reg, pad = 46) {
    const bw = b[2] - b[0] + pad * 2, bh = b[3] - b[1] + pad * 2;
    const z = clamp(Math.min((reg[2] - reg[0]) * this.W / (bw * this.s0), (reg[3] - reg[1]) * this.H / (bh * this.s0)), this.o.minZ || 1, this.o.maxZ || 2.6);
    return { cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2, z, fx: (reg[0] + reg[2]) / 2, fy: (reg[1] + reg[3]) / 2 };
  }
  close(name, reg, z) { const [x, y] = MAP.places[name]; return { cx: x, cy: y, z, fx: (reg[0] + reg[2]) / 2, fy: (reg[1] + reg[3]) / 2 }; }
  set(c) {
    const s = this.s0 * c.z;
    // keep the map on screen, but allow a little paper beyond its edge (slack) so
    // places near the edge can still sit in the clear part of the screen
    const sl = this.o.slack || 0, mw = 1440 * s, mh = 900 * s;
    const fitAxis = (v, size, view) => {
      const lo = view - size - sl * view, hi = sl * view;
      return lo > hi ? v : clamp(v, lo, hi);
    };
    const tx = fitAxis(c.fx * this.W - c.cx * s, mw, this.W);
    const ty = fitAxis(c.fy * this.H - c.cy * s, mh, this.H);
    this.cam.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
    this.cam.style.setProperty('--inv', (1 / s).toFixed(4));
    this.cam.classList.toggle('near', c.z > 1.55);
  }
  carAt(pt, dir) {
    if (!pt) return;
    this.car.style.left = pt[0] + 'px'; this.car.style.top = pt[1] + 'px';
    if (dir) this.car.classList.toggle('flip', dir < 0);
  }
}
const lerpCam = (a, b, t) => ({ cx: lerp(a.cx, b.cx, t), cy: lerp(a.cy, b.cy, t), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), t)), fx: lerp(a.fx, b.fx, t), fy: lerp(a.fy, b.fy, t) });

// route geometry helpers
// images inside journey cards and photos carry data-src until wake() gives them their address
function wake(el) {
  if (!el || el.dataset.woke) return;
  el.dataset.woke = '1';
  $$('[data-srcset]', el).forEach(n => { n.srcset = n.dataset.srcset; n.removeAttribute('data-srcset'); });
  $$('[data-src]', el).forEach(n => { n.src = n.dataset.src; n.removeAttribute('data-src'); });
}
function prep(beat) {
  let off = 0; const xs = [], ys = [];
  beat.parts.forEach(p => {
    p.cum = [0];
    for (let i = 1; i < p.pts.length; i++) p.cum.push(p.cum[i - 1] + Math.hypot(p.pts[i][0] - p.pts[i - 1][0], p.pts[i][1] - p.pts[i - 1][1]));
    p.len = p.cum[p.cum.length - 1]; p.off = off; off += p.len;
    p.pts.forEach(q => { xs.push(q[0]); ys.push(q[1]); });
  });
  beat.len = off;
  beat.bbox = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  beat.start = beat.parts[0].pts[0];
  const lp = beat.parts[beat.parts.length - 1].pts; beat.end = lp[lp.length - 1];
}
function partial(p, len) {
  if (len <= 0) return null;
  if (len >= p.len) return p.pts;
  let i = 1; while (p.cum[i] < len) i++;
  const t = (len - p.cum[i - 1]) / (p.cum[i] - p.cum[i - 1] || 1), a = p.pts[i - 1], b = p.pts[i];
  return p.pts.slice(0, i).concat([[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]]);
}
function makePaths(mv, beat) {
  beat.els = beat.parts.map(p => {
    const cls = p.walk ? ' walk' : '';
    return [svgEl('path', { class: 'case' + cls }, mv.route), svgEl('path', { class: 'line' + cls }, mv.route)];
  });
}
function drawBeat(beat, prog) {
  const L = beat.len * prog; let head = null, dir = 0;
  beat.parts.forEach((p, k) => {
    const pts = partial(p, L - p.off);
    const d = ptsD(pts);
    beat.els[k].forEach(e => e.setAttribute('d', d));
    if (pts && pts.length > 1) {
      head = pts[pts.length - 1];
      const back = pts[Math.max(0, pts.length - 4)];
      dir = head[0] - back[0];
    }
  });
  return { head: head || beat.start, dir };
}
const cloneBeats = key => YATRAS[key].beats.map(b => b.t === 'drive' ? { ...b, parts: b.parts.map(p => ({ ...p })) } : { ...b });

// ---------- state shared by hero, journey and fare ----------
const VEH = { dzire: { name: 'Dzire', lo: 3400, hi: 4200, cap: 4 }, ertiga: { name: 'Ertiga', lo: 4200, hi: 5200, cap: 6 }, innova: { name: 'Innova Crysta', lo: 5200, hi: 6500, cap: 6 }, tempo: { name: 'Tempo Traveller', lo: 7000, hi: 8800, cap: 12 } };
const S = { yatra: 'char', car: 'ertiga', ppl: 4, slow: false };
const listeners = [];
function setYatra(key, from) {
  if (S.yatra === key && from !== 'init') return;
  S.yatra = key;
  $$('input[name=yatra]').forEach(i => { i.checked = i.value === key; });
  $$('input[name=fy]').forEach(i => { i.checked = i.value === key; });
  listeners.forEach(f => f(key, from));
}

// ---------- header ----------
const top = $('#top');
const onHead = () => top.classList.toggle('solid', scrollY > 30);
addEventListener('scroll', onHead, { passive: true }); onHead();

// ---------- toast ----------
const toastEl = $('#toast'); let toastT = 0;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2800); }

// ---------- route sketches: every yatra drawn small, in the same frame, so the shapes can be compared ----------
const SKETCH_BOX = (() => {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  Object.values(YATRAS).forEach(y => y.beats.forEach(b => (b.parts || []).forEach(p => p.pts.forEach(([x, yy]) => {
    x0 = Math.min(x0, x); y0 = Math.min(y0, yy); x1 = Math.max(x1, x); y1 = Math.max(y1, yy);
  }))));
  return [x0, y0, x1, y1];
})();
function sketch(key, w = 64, h = 44) {
  const [x0, y0, x1, y1] = SKETCH_BOX, pad = 6, k = Math.min((w - 2 * pad) / (x1 - x0), (h - 2 * pad) / (y1 - y0));
  const ox = (w - (x1 - x0) * k) / 2, oy = (h - (y1 - y0) * k) / 2;
  const P = ([x, y]) => [+(ox + (x - x0) * k).toFixed(1), +(oy + (y - y0) * k).toFixed(1)];
  const d = YATRAS[key].beats.filter(b => b.t === 'drive').flatMap(b => b.parts.filter(p => !p.walk))
    .map(p => 'M' + p.pts.filter((_, i) => i % 3 === 0 || i === p.pts.length - 1).map(q => P(q).join(' ')).join('L')).join('');
  const dots = YATRAS[key].stops.slice(1, -1).map(s => { const [x, y] = P(MAP.places[s[0]]); return `<circle cx="${x}" cy="${y}" r="2.4" fill="#E9B65C" stroke="#143A33" stroke-width="1"/>`; }).join('');
  const [hx, hy] = P(MAP.places.Haridwar);
  return `<svg class="sk" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="#B4471C" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>${dots}<circle cx="${hx}" cy="${hy}" r="2.6" fill="#143A33"/></svg>`;
}

// ---------- yatra switcher: a small menu, opened from the journey bar and other places ----------
// data-ymenu="journey": after a choice, go to the start of the new journey.
// data-ymenu="stay":    after a choice, stay where you are (the page below updates).
const ymenu = (() => {
  const el = document.createElement('div');
  el.className = 'ymenu'; el.hidden = true;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Choose your yatra');
  el.innerHTML = '<p class="ym-h">Choose your yatra</p>' + Object.keys(YATRAS).map(k => {
    const y = YATRAS[k];
    return `<button type="button" class="ym-o" data-y="${k}" aria-pressed="false">${sketch(k)}<span><b>${y.name}</b><small>${y.sub} · ${y.days} days · ~${num(y.km)} km</small></span></button>`;
  }).join('');
  document.body.appendChild(el);
  let opener = null, then = null;
  function place() {
    if (!opener) return;
    const r = opener.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    let y = r.bottom + 8;
    if (y + h > innerHeight - 12) y = Math.max(12, r.top - 8 - h);
    el.style.left = clamp(r.left, 12, innerWidth - w - 12) + 'px'; el.style.top = y + 'px';
  }
  function open(btn, cb) {
    if (!el.hidden && opener === btn) { close(); return; }
    close(false);
    opener = btn; then = cb; el.hidden = false; place();
    btn.setAttribute('aria-expanded', 'true');
    $$('.ym-o', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.y === S.yatra));
    ($('.ym-o[aria-pressed=true]', el) || $('.ym-o', el)).focus({ preventScroll: true });
  }
  function close(back = true) {
    if (el.hidden) return;
    el.hidden = true;
    if (opener) { opener.setAttribute('aria-expanded', 'false'); if (back) opener.focus({ preventScroll: true }); }
  }
  el.addEventListener('click', e => { const b = e.target.closest('.ym-o'); if (!b) return; close(); if (then) then(b.dataset.y); });
  el.addEventListener('keydown', e => {
    const all = $$('.ym-o', el), i = all.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); all[(i + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length].focus(); }
    if (e.key === 'Tab') close(false);
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-ymenu]');
    if (t) { e.preventDefault(); open(t, k => chooseYatra(k, t.dataset.ymenu)); return; }
    if (!el.hidden && !el.contains(e.target)) close(false);
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  addEventListener('resize', () => close(false));
  addEventListener('scroll', place, { passive: true });
  return { open, close };
})();
function chooseYatra(k, mode) {
  if (k === S.yatra) return;
  setYatra(k, 'menu');
  // "auto" (the header): inside the journey, go to its start; anywhere else, stay
  const j = $('#journey').getBoundingClientRect();
  if (mode === 'journey' || (mode === 'auto' && j.top < innerHeight * .5 && j.bottom > 0)) scrollTo({ top: $('#journey').offsetTop, behavior: 'auto' });
  const y = YATRAS[k];
  toast(`Now showing ${y.name}: ${y.days} days, about ${num(y.km)} km`);
}
// every place that names the chosen yatra
listeners.push(k => { $$('[data-yname]').forEach(e => { e.textContent = YATRAS[k].name; }); });

// ---------- 2. Hero: darshan first ----------
// One temple at a time, full screen, each for 6.5 seconds with a slow push-in. The tabs along the
// bottom name the four dhams and fill as each photo plays; tap one to see it. The photographs stop
// for the pause button, while the pointer or keyboard focus is on the tabs, off screen and in a
// background tab, and then carry on from where they stopped. Swipe sideways on a phone; arrow keys
// move between tabs. Nothing to plan yet: the yatra is chosen at Haridwar (the journey's first card).
const hero = (() => {
  const sec = $('#hero'), slides = $$('.hd-sl', sec), tabs = $$('.hd-tab', sec), story = $('.hd-story', sec);
  const say = $('#hdSay'), pause = $('#hdPause');
  const DUR = 6500;
  let cur = 0, timer = 0, pre = 0, visible = true, held = false, stopped = false, elapsed = 0, started = 0;
  sec.style.setProperty('--dur', DUR + 'ms');
  // start or stop the clock for the current photo, keeping the time it has already played
  function run() {
    clearTimeout(timer); clearTimeout(pre);
    if (started) { elapsed += performance.now() - started; started = 0; }
    const go = !RM && visible && !document.hidden && !held && !stopped;
    sec.classList.toggle('paused', !go);
    if (!go) return;
    started = performance.now();
    const left = Math.max(0, DUR - elapsed);
    timer = setTimeout(() => show(cur + 1), left);
    pre = setTimeout(() => wake(slides[(cur + 1) % slides.length]), Math.max(0, left - 3000));
  }
  function show(i) {
    cur = (i + slides.length) % slides.length;
    wake(slides[cur]);
    slides.forEach((s, j) => s.classList.toggle('on', j === cur));
    tabs.forEach(t => {
      const on = +t.dataset.i === cur;
      t.classList.remove('on');
      if (on) { void t.offsetWidth; t.classList.add('on'); t.setAttribute('aria-current', 'true'); say.textContent = $('small', t).textContent; }
      else t.removeAttribute('aria-current');
    });
    elapsed = 0; started = 0; run();
  }
  tabs.forEach(t => t.addEventListener('click', () => show(+t.dataset.i)));
  // arrow keys move along the tabs (left to right is the order of the yatra)
  story.addEventListener('keydown', e => {
    const k = tabs.indexOf(document.activeElement);
    if (k < 0 || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    e.preventDefault();
    const t = tabs[(k + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    t.focus(); show(+t.dataset.i);
  });
  pause.addEventListener('click', () => {
    stopped = !stopped;
    pause.setAttribute('aria-pressed', stopped);
    $('use', pause).setAttribute('href', stopped ? '#i-play' : '#i-pause');
    $('.sr', pause).textContent = stopped ? 'Play the photographs' : 'Pause the photographs';
    run();
  });
  // hold while the reader is on the tabs
  const hold = v => { if (held !== v) { held = v; run(); } };
  story.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold(true); });
  story.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hold(story.contains(document.activeElement) && document.activeElement.matches(':focus-visible')); });
  story.addEventListener('focusin', () => { if (story.querySelector(':focus-visible')) hold(true); });
  story.addEventListener('focusout', e => { if (!story.contains(e.relatedTarget)) hold(story.matches(':hover')); });
  // swipe sideways on a phone: left for the next temple, right for the one before
  let tx = 0, ty = 0;
  sec.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  sec.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1));
  }, { passive: true });
  new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v !== visible) { visible = v; run(); } }).observe(sec);
  document.addEventListener('visibilitychange', run);
  run();
  return { show };
})();
// the question at Haridwar: where to, tomorrow?
function pickHTML() {
  return `<div class="c-pick" role="group" aria-label="Choose your yatra"><p class="c-q">Kal kahan chalein?<span>Where to, tomorrow?</span></p><div class="c-opts">${
    Object.keys(YATRAS).map(k => `<button type="button" data-pick="${k}" aria-pressed="${k === S.yatra}">${sketch(k, 56, 38)}<span><b>${YATRAS[k].name}</b><small>${YATRAS[k].days} days<span> · ~${num(YATRAS[k].km)} km</span></small></span></button>`).join('')
  }</div></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pick]');
  if (!b) return;
  const k = b.dataset.pick;
  chooseYatra(k, 'stay');
  const again = $(`[data-pick="${k}"]`);
  if (again) again.focus({ preventScroll: true });
});

// ---------- 3. Journey ----------
const J = (() => {
  const sec = $('#journey'), stage = $('#stage'), cards = $('#cards'), photos = $('#photos');
  const mv = new MapView($('#jmap'), { towns: ['Barkot', 'Uttarkashi', 'Guptkashi', 'Joshimath', 'Rudraprayag', 'Devprayag', 'Janki Chatti', 'Gaurikund'], maxZ: 2.6, slack: .45 });
  const hudDay = $('#hudDay'), hudKm = $('#hudKm'), hudRoute = $('#hudRoute'), tlDone = $('#tl'), tlStops = $('#tlStops'), tlCar = $('#tlCar');
  let beats = [], Y = null, totalU = 0, cur = -1, curCard = -1, lastKm = -1, lastTlKm = -1;
  const LEN = { drive: .8, arrive: 1.05 };
  const region = () => isPhone() ? [.06, .2, .94, .56] : [.44, .16, .95, .82];

  function card(b, i) {
    const c = document.createElement('article');
    c.setAttribute('aria-hidden', 'true');
    if (b.t === 'drive') {
      c.className = 'card c-drive';
      c.innerHTML = `<p class="c-kick">${b.day} · On the road</p><h3>${b.from} <em>→</em> ${b.to}</h3>
        <div class="c-meta"><span>${num(b.km[1] - b.km[0])} km</span><span>${b.time}</span></div>
        <p class="c-note">${b.note}</p>
        <div class="c-golu"><img data-src="${golu(b.golu)}" alt=""${gwh(b.golu)}><p>“${b.say}”</p></div>`;
    } else {
      const d = DHAM[b.key];
      c.className = 'card c-arrive';
      const stats = b.key === 'home'
        ? [[`${Y.days} days`, 'on the road'], [`~${num(b.km)} km`, 'from Haridwar and back'], [`${Y.stops.length - 2}`, Y.stops.length - 2 === 1 ? 'dham' : 'dhams']]
        : d.stats.concat(b.key === 'haridwar' ? [] : [[b.day, 'of your yatra']]);
      c.innerHTML = `<p class="c-deva" lang="hi">${d.deva}</p><h3>${d.name}</h3><p class="c-tag">${b.key === 'haridwar' ? b.day + ' · ' : ''}${d.tag}</p>
        ${b.key === 'haridwar' ? pickHTML() : `<div class="c-stats">${stats.map(s => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join('')}</div>`}
        ${d.legend ? `<div class="c-acts"><button class="btn btn-glass" type="button" data-legend="${b.key}"><svg class="ico" aria-hidden="true"><use href="#i-book"/></svg>Read the legend</button></div>` : ''}
        ${b.key === 'home' ? `<div class="c-acts"><a class="btn btn-wa" href="#fare">See the fare for this yatra</a></div>` : ''}
        ${d.tip ? `<p class="c-tip"><img data-src="${golu('head')}" alt=""${gwh('head')}>${d.tip}</p>` : ''}
        ${i === 0 ? `<p class="c-cue"><svg class="ico" aria-hidden="true"><use href="#i-down"/></svg>Scroll to set off</p>` : ''}`;
    }
    cards.appendChild(c); return c;
  }
  function photo(b) {
    const d = DHAM[b.key];
    const p = document.createElement('div'); p.className = 'ph';
    p.innerHTML = `<picture><source media="(max-aspect-ratio: 4/5)" data-srcset="${IMG}arrive/${d.photo}-tall.webp"><img data-src="${IMG}arrive/${d.photo}.webp" alt=""></picture><img class="golu" data-src="${golu(d.golu)}" alt=""${gwh(d.golu)}>`;
    photos.appendChild(p); return p;
  }
  function build(key) {
    const before = sec.offsetHeight, below = sec.getBoundingClientRect().bottom < 0;
    Y = YATRAS[key];
    mv.route.textContent = ''; cards.textContent = ''; photos.textContent = '';
    beats = cloneBeats(key);
    let u = 0;
    beats.forEach((b, i) => {
      b.u0 = u; b.lu = LEN[b.t]; u += b.lu;
      if (b.t === 'drive') { prep(b); makePaths(mv, b); b._p = -1; }
      b.card = card(b, i);
      if (b.t === 'arrive') b.ph = photo(b);
    });
    totalU = u;
    // which dhams this yatra visits
    const visits = beats.filter(b => b.t === 'arrive').map(b => DHAM[b.key].place);
    Object.entries(mv.pins).forEach(([n, el]) => el.classList.toggle('dim', el.classList.contains('dham') && !visits.includes(n)));
    // timeline stops, placed by distance
    const T = Y.stops[Y.stops.length - 1][1];
    tlStops.innerHTML = Y.stops.map((s, i) => `<li style="left:${(s[1] / T * 100).toFixed(2)}%" data-km="${s[1]}"><i></i><span>${i === Y.stops.length - 1 ? 'Home' : s[0]}</span></li>`).join('');
    // a plain-text version of the itinerary for screen readers
    $('#srItin').innerHTML = beats.map(b => b.t === 'drive'
      ? `<li>${b.day}: ${b.from} to ${b.to}, ${b.km[1] - b.km[0]} km, ${b.time}. ${b.note}</li>`
      : `<li>${DHAM[b.key].name}: ${DHAM[b.key].tag}${DHAM[b.key].legend ? ' ' + DHAM[b.key].legend : ''}</li>`).join('');
    cur = curCard = -1; lastKm = lastTlKm = -1;
    size();
    if (below) scrollBy(0, sec.offsetHeight - before);
    frame();
  }
  function size() {
    mv.measure();
    $('#steps').style.height = Math.round(totalU * innerHeight) + 'px';
    beats.forEach((b, i) => {
      b.camEnd = b.t === 'drive' ? mv.fit(b.bbox, region()) : mv.close(DHAM[b.key].place, region(), 2.4);
    });
  }
  function camFor(i, t) {
    const b = beats[i];
    const prev = i > 0 ? beats[i - 1].camEnd : b.camEnd;
    if (b.t === 'drive') return lerpCam(prev, b.camEnd, ease(clamp(t / .3, 0, 1)));
    return lerpCam(prev, b.camEnd, ease(clamp(t / .22, 0, 1)));
  }
  const driveProg = t => ease(clamp((t - .14) / .74, 0, 1));
  function frame() {
    if (!beats.length) return;
    const r = sec.getBoundingClientRect(), vh = innerHeight;
    const u = clamp(-r.top / vh, 0, totalU - 1e-4);
    let i = beats.findIndex(b => u < b.u0 + b.lu); if (i < 0) i = beats.length - 1;
    // fetch photos and poses for this step and the next two, once the journey is near
    if (r.top < vh * .9) for (let j = Math.max(0, i - 1); j <= Math.min(beats.length - 1, i + 2); j++) { wake(beats[j].card); if (beats[j].ph) wake(beats[j].ph); }
    const b = beats[i], t = clamp((u - b.u0) / b.lu, 0, 1);
    // roads already driven, the one being driven, the ones still ahead
    let carPt = null, dir = 0;
    beats.forEach((bb, j) => {
      if (bb.t !== 'drive') return;
      const p = j < i ? 1 : j > i ? 0 : driveProg(t);
      if (bb._p !== p) { bb._p = p; bb._st = drawBeat(bb, p); }
      if (j <= i) { carPt = bb._st.head; dir = bb._st.dir; }
    });
    mv.carAt(carPt || MAP.places.Haridwar, dir);
    mv.set(camFor(i, t));
    // the place being driven to pulses
    const target = b.t === 'drive' ? b.to : DHAM[b.key].place;
    Object.entries(mv.pins).forEach(([n, el]) => el.classList.toggle('here', n === target && b.t === 'drive'));
    // arrival photos
    beats.forEach((bb, j) => {
      if (bb.t !== 'arrive') return;
      let op = 0, kb = 1.06;
      if (j === i) {
        const inn = i === 0 ? 1 : smooth(.1, .26, t);
        const out = j < beats.length - 1 ? 1 - smooth(.86, 1, t) : 1;
        op = inn * out; kb = 1.08 - .08 * t;
      }
      bb.ph.style.opacity = op.toFixed(3);
      bb.ph.classList.toggle('vis', op > 0);
      if (op > 0) bb.ph.firstElementChild.lastElementChild.style.setProperty('--kb', kb.toFixed(4));
    });
    // one card at a time
    let ci = i;
    if (b.t === 'arrive' && i > 0 && t < .16) ci = i - 1;
    if (b.t === 'arrive' && i < beats.length - 1 && t > .9) ci = -1;
    if (ci !== curCard) {
      beats.forEach((bb, j) => { const on = j === ci; bb.card.classList.toggle('on', on); bb.card.setAttribute('aria-hidden', on ? 'false' : 'true'); bb.card.inert = !on; });
      curCard = ci;
    }
    // HUD and timeline
    const km = b.t === 'drive' ? lerp(b.km[0], b.km[1], b._p) : b.km;
    if (i !== cur) {
      hudDay.textContent = b.day;
      hudRoute.textContent = b.t === 'drive' ? `${b.from} → ${b.to}` : (b.key === 'home' ? 'Home, Haridwar' : DHAM[b.key].name);
      cur = i;
    }
    const kmr = Math.round(km / 5) * 5;
    if (kmr !== lastKm) { hudKm.textContent = num(kmr); lastKm = kmr; }
    if (Math.abs(km - lastTlKm) > .5) {
      const T = Y.stops[Y.stops.length - 1][1], f = km / T * 100;
      tlDone.style.setProperty('--done', f.toFixed(2) + '%');
      tlCar.style.left = f.toFixed(2) + '%';
      tlCar.classList.toggle('flip', false);
      $$('li', tlStops).forEach((li, k, all) => { const kk = +li.dataset.km; li.classList.toggle('done', km >= kk - .5); li.classList.toggle('cur', kk >= km - .5 && (k === 0 || +all[k - 1].dataset.km < km - .5)); });
      lastTlKm = km;
    }
  }
  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; frame(); }); } };
  addEventListener('scroll', onScroll, { passive: true });
  let lastW = innerWidth, lastH = innerHeight;
  addEventListener('resize', () => {
    if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 120) return; // ignore phone URL-bar jiggle
    lastW = innerWidth; lastH = innerHeight; size(); beats.forEach(b => { b._p = -1; }); curCard = -1; frame();
  });
  listeners.push(key => build(key));
  cards.addEventListener('click', e => { const k = e.target.closest('[data-legend]'); if (k) openLegend(k.dataset.legend); });
  return { build, frame };
})();

// "Begin the journey": land exactly on the first beat
$('#begin').addEventListener('click', e => { e.preventDefault(); scrollTo({ top: $('#journey').offsetTop, behavior: RM ? 'auto' : 'smooth' }); });

// ---------- legend dialog ----------
function openLegend(key) {
  const d = DHAM[key], dlg = $('#legendDlg');
  $('#lgDeva').textContent = d.deva; $('#lgName').textContent = d.name; $('#lgTag').textContent = d.tag;
  $('#lgText').textContent = d.legend; $('#lgSrc').textContent = d.src;
  dlg.showModal();
}

// ---------- 4. Fare ----------
const fare = (() => {
  const out = { total: $('#sheetTotal'), h: $('#sheetH'), meta: $('#sheetMeta'), note: $('#sheetNote') };
  const cap = $('#capErr'), ppl = $('#ppl');
  function days() { const y = YATRAS[S.yatra]; return y.days + (S.slow ? y.rest : 0); }
  function range() { const v = VEH[S.car], d = days(); return [v.lo * d, v.hi * d]; }
  function render() {
    const y = YATRAS[S.yatra], v = VEH[S.car], [lo, hi] = range();
    out.h.textContent = `${y.name} · ${days()} days`;
    out.meta.textContent = `${v.name} · ${S.ppl} traveller${S.ppl > 1 ? 's' : ''}${S.slow ? ' · with rest days' : ''}`;
    out.total.textContent = `${inr(lo)} – ${inr(hi)}`;
    out.note.textContent = `Sample range for the whole car: ${inr(v.lo)} – ${inr(v.hi)} a day. GST to confirm.`;
    ppl.textContent = `${S.ppl} traveller${S.ppl > 1 ? 's' : ''}`;
    const hs = $('#heroSum'); if (hs) hs.innerHTML = `${y.days} days · about ${num(y.km)} km · ${v.name} from ${inr(v.lo * y.days)} <span>(sample)</span>`;
  }
  $$('input[name=fy]').forEach(i => i.addEventListener('change', () => setYatra(i.value, 'fare')));
  $$('input[name=car]').forEach(i => i.addEventListener('change', () => { S.car = i.value; cap.hidden = true; if (VEH[S.car].cap < S.ppl) { S.ppl = VEH[S.car].cap; } render(); }));
  $('#slow').addEventListener('change', e => { S.slow = e.target.checked; render(); });
  function setPpl(n) {
    S.ppl = clamp(n, 1, 12); cap.hidden = true;
    if (VEH[S.car].cap < S.ppl) {
      const next = Object.keys(VEH).find(k => VEH[k].cap >= S.ppl);
      cap.textContent = `${VEH[S.car].name} seats ${VEH[S.car].cap}, so we switched to the ${VEH[next].name}.`;
      cap.hidden = false; S.car = next; $(`input[name=car][value=${next}]`).checked = true;
    }
    render();
  }
  $('#pMinus').addEventListener('click', () => setPpl(S.ppl - 1));
  $('#pPlus').addEventListener('click', () => setPpl(S.ppl + 1));
  listeners.push(() => render());
  return { render, days, range };
})();

// ---------- enquiry ----------
(() => {
  const dlg = $('#enqDlg'), form = $('#enq'), done = $('#done'), wa = $('#waText'), name = $('#fName'), phone = $('#fPhone'), month = $('#fMonth'), err = $('#phoneErr');
  const msg = () => {
    const y = YATRAS[S.yatra], [lo, hi] = fare.range();
    return `Namaste, I am ${name.value.trim() || '…'}. Please send the written fare for a ${y.name} yatra from Haridwar:\n• ${fare.days()} days${S.slow ? ' (with rest days for parents)' : ''}, ${month.value}\n• ${S.ppl} traveller${S.ppl > 1 ? 's' : ''}, ${VEH[S.car].name}\n• Sample range seen: ${inr(lo)} – ${inr(hi)}`;
  };
  const upd = () => { wa.textContent = msg(); };
  [name, month].forEach(e => e.addEventListener('input', upd));
  $('#enqBtn').addEventListener('click', () => { form.hidden = false; done.hidden = true; upd(); dlg.showModal(); name.focus(); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = /^[6-9]\d{9}$/.test(phone.value.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, ''));
    err.hidden = ok; phone.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (!ok) { phone.focus(); return; }
    if (!name.value.trim()) { name.focus(); return; }
    $('#doneH').textContent = `Thank you, ${name.value.trim()}.`;
    form.hidden = true; done.hidden = false;
  });
})();

// ---------- film ----------
(() => {
  const dlg = $('#filmDlg'), fr = $('#filmFrame');
  $$('[data-film]').forEach(b => b.addEventListener('click', () => { fr.src = 'film.html'; dlg.showModal(); }));
  dlg.addEventListener('close', () => { fr.src = 'about:blank'; });
})();
$$('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
});

// ---------- questions ----------
const QA = [
  ['Is the written total the final price?', 'It lists everything for the car: the taxi, fuel, tolls, parking and the driver’s allowance and stay. Whether GST is added is shown on the same sheet. What you choose on the way — pony, palki, helicopter, rooms and meals — is paid separately.'],
  ['Can my parents, over 60, do this yatra?', 'Many do. Add the rest days, get a check-up before you go, and use a pony or palki for the walks to Yamunotri and Kedarnath. Ask their doctor about the altitude: Kedarnath is at about 3,583 metres.'],
  ['Which car is best for parents?', 'For four people, an Ertiga or Innova Crysta: the seats are higher, so getting in and out is easier, and there is room for luggage and a walking stick.'],
  ['Do you drive at night?', 'No. Every day ends before sunset. Mountain roads in the dark are where accidents happen.'],
  ['How do we book the helicopter to Kedarnath?', 'Only on IRCTC HeliYatra, the official booking site. Fake helicopter websites and agents cheat pilgrims every season.'],
  ['Is registration compulsory?', 'Yes. Every pilgrim must register for the yatra with the Uttarakhand government before travelling. It is free, and the driver helps you with it.'],
  ['What if a road closes?', 'Landslides can close roads, especially in the rains. The driver waits somewhere safe until the road opens. The plan with rest days keeps a spare day for this.'],
];
$('#qa').innerHTML = QA.map(([q, a]) => `<details><summary>${q}<svg class="ico" aria-hidden="true"><use href="#i-plus"/></svg></summary><p>${a}</p></details>`).join('');

// ---------- reveal on scroll ----------
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
$$('.rv').forEach(e => io.observe(e));

// ---------- start ----------
setYatra('char', 'init');
fare.render();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => J.frame());
})();
