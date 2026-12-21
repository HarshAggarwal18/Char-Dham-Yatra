// Char Dham Taxi — v5B "Day 1 on the road". Built on v4 "follow the road". No libraries.
// 1. MapView: the relief map with a camera (pan/zoom), roads, pins and Golu's car.
// 2. Hero: the chosen yatra draws itself on the map in a loop.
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
const IMG = '../img/';
const golu = n => IMG + 'golu/' + n + '.webp';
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

// ---------- 2. Hero: Day 1 on the road ----------
// The stage is pinned while the page scrolls. The scroll drives the taxi from Haridwar to the
// first night stop: the sun crosses the sky, the meter counts the km, three short lines tell the day.
// The map journey then starts at that stop with Day 1 already drawn (see the journey's beat lengths).
const WORDS = { 4: 'four', 6: 'six', 10: 'ten' };
const START = 'The taxi is at your hotel. Bags in the back, water in the car, the front seat for whoever gets carsick.';
const DAY1 = {
  Barkot: [START, 'Up through Dehradun and Mussoorie, with the first snow peaks on the horizon.', 'Barkot, on the Yamuna. An early dinner and an early night.'],
  Guptkashi: [START, 'Along the Ganga to Devprayag, where the Bhagirathi and the Alaknanda meet.', 'Guptkashi, in the Mandakini valley. An early dinner and an early night.'],
  Joshimath: [START, 'Devprayag, Rudraprayag, Karnaprayag: the road follows the rivers up.', 'Joshimath, high above the Alaknanda. An early dinner and an early night.']
};
const hero = (() => {
  const sec = $('#hero'), stage = $('.hb-stage', sec), land = $('#hbLand');
  const far = $('.hb-far', land), mid = $('.hb-mid', land), near = $('.hb-near', land), road = $('.hb-road', land);
  const car = $('.hb-car', land), door = $('.hb-door', land), s0 = $('.hb-s0', land), s1 = $('.hb-s1', land);
  const copy = $('.hero-in', sec), meter = $('#hbMeter'), sky = $('.hb-sky', sec), sun = $('.hb-sun', sec);
  const kmEl = $('#hbKm'), clock = $('#hbClock'), line = $('#hbLine');
  let W = 0, H = 0, samples = [], x0 = 0, x1 = 0, D = null, lastLine = -1, lastKm = -1, lastClock = '', ticking = false;

  // --- the land: three layers drawn once per size, moved sideways while the taxi drives
  const rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  const P = a => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  // a ridgeline by midpoint displacement: N+1 values, roughly -1..1
  function fractal(N, rough, r, d0 = 1) {
    const a = new Array(N + 1).fill(0);
    for (let size = N, d = d0; size > 1; size /= 2, d *= rough)
      for (let i = size / 2; i < N; i += size) a[i] = (a[i - size / 2] + a[i + size / 2]) / 2 + (r() * 2 - 1) * d;
    return a;
  }
  // sharp = ridged: peaks come to a point, valleys stay round
  function range(LW, N, r, base, amp, sharp) {
    const f = sharp ? fractal(N, .74, r, .55) : fractal(N, .55, r);
    return f.map((v, i) => {
      const x = LW * i / N, k = Math.min(1, x / W);
      return [x, base(k) - amp(k) * (sharp ? 1 - Math.min(1.6, Math.abs(v) * 1.5) : v)];
    });
  }
  // snow: a band under the ridge, deeper on the higher peaks, none below the snowline
  function snow(pts, line, r) {
    const under = pts.map(([x, y]) => [x, y + clamp((line - y) * .5, 0, H * .075) * (.75 + r() * .5)]);
    return P(pts) + ' ' + P(under.reverse());
  }
  function layers() {
    const LW = W + 260, r = rnd(11), ph = isPhone(), N = ph ? 64 : 128;
    const top = (lo, hi, pow) => k => H * (lo - (lo - hi) * Math.pow(k, pow));
    // two ranges of the Himalaya: low over the plains at Haridwar, high and snowy to the right.
    // The farther range is paler (haze).
    const fr = range(LW, N, r, top(ph ? .63 : .6, ph ? .5 : .44, 1.2), k => H * (.03 + .15 * k), true);
    const nr2 = range(LW, N, r, top(ph ? .7 : .69, ph ? .61 : .57, 1.2), k => H * (.025 + .06 * k), false);
    far.setAttribute('viewBox', `0 0 ${LW} ${H}`);
    far.innerHTML = `<polygon points="${P(fr)} ${LW},${H} 0,${H}" fill="#C9D5D8"/>
      <polygon points="${snow(fr, H * (ph ? .5 : .47), r)}" fill="#FFFFFF"/>
      <polygon points="${P(nr2)} ${LW},${H} 0,${H}" fill="#A9BCBF"/>
      <polygon points="${snow(nr2, H * (ph ? .56 : .53), r)}" fill="#F2F6F5"/>`;
    // rolling green hills, two bands, with stands of deodar on the nearer one
    const hills = (base, rise, a1, a2, s) => {
      const pts = [];
      for (let x = 0; x <= LW; x += 16) {
        const k = Math.min(1, x / W);
        pts.push([x, H * (base - rise * k) + a1 * Math.sin(x / 210 + s) + a2 * Math.sin(x / 83 + s * 2)]);
      }
      return pts;
    };
    const m = hills(ph ? .785 : .765, .07, H * .02, H * .008, 1.3);
    mid.setAttribute('viewBox', `0 0 ${LW} ${H}`);
    mid.innerHTML = `<polygon points="${P(m)} ${LW},${H} 0,${H}" fill="#B7C6AA"/>`;
    const nr = hills(ph ? .85 : .83, .05, H * .016, H * .006, 4.1);
    const yAt = x => { const i = clamp(Math.floor(x / 16), 0, nr.length - 2), t = (x - nr[i][0]) / 16; return lerp(nr[i][1], nr[i + 1][1], t); };
    let pines = '';
    for (let cx = 60 + r() * 120; cx < LW; cx += (ph ? 120 : 190) + r() * (ph ? 140 : 260)) {
      const n = 2 + Math.floor(r() * 5);
      for (let j = 0; j < n; j++) {
        const x = cx + (j - n / 2) * (ph ? 9 : 13) + r() * 6, y = yAt(x) + 3 + r() * 4, h = H * (ph ? .026 : .032) * (.7 + r() * .7), w = h * .3;
        pines += `<path d="M${x.toFixed(1)} ${(y - h).toFixed(1)} L${(x + w * .7).toFixed(1)} ${(y - h * .45).toFixed(1)} L${(x + w * .35).toFixed(1)} ${(y - h * .45).toFixed(1)} L${(x + w).toFixed(1)} ${y.toFixed(1)} L${(x - w).toFixed(1)} ${y.toFixed(1)} L${(x - w * .35).toFixed(1)} ${(y - h * .45).toFixed(1)} L${(x - w * .7).toFixed(1)} ${(y - h * .45).toFixed(1)} Z"/>`;
      }
    }
    near.setAttribute('viewBox', `0 0 ${LW} ${H}`);
    near.innerHTML = `<polygon points="${P(nr)} ${LW},${H} 0,${H}" fill="#9FB291"/><g fill="#6F8D6C">${pines}</g>`;
  }

  // --- the road: one gentle climb from left to right, with the ground below it
  function buildRoad() {
    const ph = isPhone(), yl = H * (ph ? .905 : .885), yr = H * (ph ? .845 : .8), amp = Math.min(16, H * .018), n = ph ? 3 : 5;
    const pts = [];
    for (let i = 0; i <= n; i++) { const f = i / n; pts.push([-40 + (W + 80) * f, lerp(yl, yr, f) + amp * Math.sin(i * 1.9 + 1)]); }
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const [xa, ya] = pts[i - 1], [xb, yb] = pts[i], dx = (xb - xa) * .45;
      d += ` C${(xa + dx).toFixed(1)} ${ya.toFixed(1)} ${(xb - dx).toFixed(1)} ${yb.toFixed(1)} ${xb.toFixed(1)} ${yb.toFixed(1)}`;
    }
    road.setAttribute('viewBox', `0 0 ${W} ${H}`);
    road.innerHTML = `<defs><linearGradient id="hbG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6DAC0"/><stop offset="1" stop-color="#FBF4E8"/></linearGradient></defs>
      <path d="${d} L${W + 40} ${H} L-40 ${H} Z" fill="url(#hbG)"/>
      <path d="${d}" stroke="#D3C4A6" stroke-width="${ph ? 30 : 40}" fill="none" stroke-linecap="round"/>
      <path d="${d}" stroke="#4B504C" stroke-width="${ph ? 21 : 29}" fill="none" stroke-linecap="round"/>
      <path d="${d}" stroke="#fff" stroke-opacity=".8" stroke-width="2.2" stroke-dasharray="13 15" fill="none"/>
      <path class="done" d="${d}" stroke="#E9B65C" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    const path = $('.done', road), len = path.getTotalLength();
    samples = [];
    for (let i = 0; i <= 240; i++) { const p = path.getPointAtLength(len * i / 240); samples.push([p.x, p.y, len * i / 240]); }
    road._done = path; road._len = len;
  }
  // the road point at a given x (the road only ever moves right)
  function at(x) {
    let i = samples.findIndex(s => s[0] >= x); if (i <= 0) i = 1;
    const a = samples[i - 1], b = samples[i], t = clamp((x - a[0]) / ((b[0] - a[0]) || 1), 0, 1);
    return { x, y: lerp(a[1], b[1], t), l: lerp(a[2], b[2], t), ang: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI };
  }
  function place() {
    const ph = isPhone();
    const dh = door.firstElementChild.offsetHeight || (ph ? 132 : 220), dw = dh * 720 / 486;
    const st0 = s0.offsetWidth || 66, st1 = s1.offsetWidth || 66;
    // the parked taxi sits in the left part of the door picture
    x0 = Math.max(ph ? 14 : (st0 + 26), ph ? 14 : 40) + dw * .31;
    x1 = W - st1 - (ph ? 18 : 34) - (ph ? 48 : 75);
    const p0 = at(x0);
    door.style.transform = `translate(${(x0 - dw * .31).toFixed(1)}px,${(p0.y - dh * .9).toFixed(1)}px)`;
    const a = at(Math.max(10, W * .012) + st0 / 2), b = at(W - Math.max(10, W * .012) - st1 / 2);
    s0.style.transform = `translate(${(a.x - st0 / 2).toFixed(1)}px,${(a.y - s0.offsetHeight + 8).toFixed(1)}px)`;
    s1.style.transform = `translate(${(b.x - st1 / 2).toFixed(1)}px,${(b.y - s1.offsetHeight + 8).toFixed(1)}px)`;
  }
  function build() {
    W = stage.clientWidth; H = stage.clientHeight;
    if (!W || !H) return;
    layers(); buildRoad(); place(); lastLine = lastKm = -1; lastClock = ''; frame();
  }

  // --- the day: 6 am to the evening stop
  const SKY = [[251, 241, 228, 246, 205, 166], [246, 244, 236, 236, 240, 232], [251, 238, 220, 242, 185, 138]];
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const hhmm = m => { const h = Math.floor(m / 60), mm = Math.round(m % 60 / 10) * 10, hh = mm === 60 ? h + 1 : h; return `${(hh - 1) % 12 + 1}:${String(mm % 60).padStart(2, '0')} ${hh < 12 ? 'am' : 'pm'}`; };
  function frame() {
    ticking = false;
    if (!D || !samples.length) return;
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = RM ? 0 : clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
    const q = ease(clamp((p - .08) / .82, 0, 1));
    // the taxi
    const c = at(lerp(x0, x1, q));
    car.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) translate(-50%,-86%) rotate(${(c.ang * .7).toFixed(1)}deg)`;
    road._done.style.strokeDasharray = `${c.l.toFixed(1)} ${road._len.toFixed(1)}`;
    const swap = smooth(.05, .11, p);
    door.style.opacity = (1 - swap).toFixed(3); car.style.opacity = swap.toFixed(3);
    // the words step aside; the meter takes their place
    const out = smooth(.03, .14, p);
    copy.style.opacity = (1 - out).toFixed(3);
    copy.style.transform = `translateY(${(-24 * out).toFixed(1)}px)`;
    copy.style.visibility = out > .98 ? 'hidden' : '';
    meter.style.opacity = smooth(.1, .2, p).toFixed(3);
    // the land slides past at three speeds
    far.style.transform = `translateX(${(-60 * q).toFixed(1)}px)`;
    mid.style.transform = `translateX(${(-140 * q).toFixed(1)}px)`;
    near.style.transform = `translateX(${(-240 * q).toFixed(1)}px)`;
    // the sun rises over the plains and sets behind the snow
    const sx = W * (.5 + .4 * q), sy = H * (.69 - .32 * Math.sin(Math.PI * (.14 + .72 * q)));
    sun.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px)`;
    const s = q < .5 ? mix(SKY[0], SKY[1], q * 2) : mix(SKY[1], SKY[2], q * 2 - 1);
    sky.style.setProperty('--sk1', `rgb(${s[0]},${s[1]},${s[2]})`);
    sky.style.setProperty('--sk2', `rgb(${s[3]},${s[4]},${s[5]})`);
    sun.style.setProperty('--sun', q > .25 && q < .75 ? '#F6CF7E' : '#F5B36B');
    // meter
    const k = Math.round(D.km * q);
    if (k !== lastKm) { kmEl.textContent = num(k); lastKm = k; }
    const tm = hhmm(360 + (D.end - 360) * q);
    if (tm !== lastClock) { clock.textContent = tm; lastClock = tm; }
    const li = q < .32 ? 0 : q < .72 ? 1 : 2;
    if (li !== lastLine) {
      line.textContent = li === 2 ? `${D.lines[2]} Tomorrow: ${D.next}.` : D.lines[li];
      line.classList.remove('sw'); void line.offsetWidth; line.classList.add('sw');
      lastLine = li;
    }
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', req, { passive: true });
  new ResizeObserver(() => { if (stage.clientWidth !== W || Math.abs(stage.clientHeight - H) > 60) build(); }).observe(stage);

  // --- the yatra changes the first night stop
  listeners.push(k => {
    const y = YATRAS[k], d1 = y.beats.find(b => b.t === 'drive'), d2 = y.beats.filter(b => b.t === 'drive')[1];
    const hrs = parseFloat((d1.time.match(/[\d.]+/) || [7])[0]);
    D = { km: d1.km[1] - d1.km[0], to: d1.to, next: d2 ? d2.to : 'home', end: 360 + (hrs + 1.5) * 60, lines: DAY1[d1.to] || DAY1.Barkot };
    $('#hbTo').textContent = d1.to; $('#hbToKm').textContent = num(D.km);
    $('#hbRoute').textContent = `Haridwar → ${d1.to}`;
    $('#hbSay').textContent = d1.say;
    $('#heroLead').textContent = `6 am, Haridwar. Your taxi is at the hotel door. Scroll, and Golu drives you to ${d1.to}, the first night of ${WORDS[y.days] || y.days}.`;
    $('#heroAlt').firstChild.textContent = k === 'char' ? 'Going only to Kedarnath or Badrinath? ' : `Showing the ${y.name} yatra. `;
    lastLine = lastKm = -1; lastClock = '';
    if (W) place(); req();
  });
  // "Start the drive" plays the drive for you: a slow scroll to the map. Any touch, key or wheel stops it.
  $('#begin').addEventListener('click', e => {
    e.preventDefault();
    const to = $('#journey').offsetTop, from = scrollY, dist = to - from;
    if (RM || Math.abs(dist) < 4) { scrollTo(0, to); return; }
    const html = document.documentElement, prev = html.style.scrollBehavior;
    const dur = clamp(Math.abs(dist) / innerHeight * 3000, 1200, 6500);
    let t0 = 0, stop = false;
    const evs = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    const cancel = () => { stop = true; };
    const done = () => { html.style.scrollBehavior = prev; evs.forEach(n => removeEventListener(n, cancel)); };
    html.style.scrollBehavior = 'auto';
    evs.forEach(n => addEventListener(n, cancel, { passive: true }));
    const step = now => {
      if (stop) return done();
      if (!t0) t0 = now;
      const k = clamp((now - t0) / dur, 0, 1);
      scrollTo(0, from + dist * (.5 - Math.cos(Math.PI * k) / 2));
      if (k < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  });
  build();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  return { build };
})();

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
        <div class="c-golu"><img data-src="${golu(b.golu)}" alt=""><p>“${b.say}”</p></div>`;
    } else {
      const d = DHAM[b.key];
      c.className = 'card c-arrive';
      const stats = b.key === 'home'
        ? [[`${Y.days} days`, 'on the road'], [`~${num(b.km)} km`, 'from Haridwar and back'], [`${Y.stops.length - 2}`, Y.stops.length - 2 === 1 ? 'dham' : 'dhams']]
        : d.stats.concat(b.key === 'haridwar' ? [] : [[b.day, 'of your yatra']]);
      c.innerHTML = `<p class="c-deva" lang="hi">${d.deva}</p><h3>${d.name}</h3><p class="c-tag">${b.key === 'haridwar' ? b.day + ' · ' : ''}${d.tag}</p>
        <div class="c-stats">${stats.map(s => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join('')}</div>
        ${d.legend ? `<div class="c-acts"><button class="btn btn-glass" type="button" data-legend="${b.key}"><svg class="ico" aria-hidden="true"><use href="#i-book"/></svg>Read the legend</button></div>` : ''}
        ${b.key === 'home' ? `<div class="c-acts"><a class="btn btn-wa" href="#fare">See the fare for this yatra</a></div>` : ''}
        ${d.tip ? `<p class="c-tip"><img data-src="${golu('head')}" alt="">${d.tip}</p>` : ''}
        ${i === 0 ? `<p class="c-cue"><svg class="ico" aria-hidden="true"><use href="#i-down"/></svg>Scroll to set off</p>` : ''}`;
    }
    cards.appendChild(c); return c;
  }
  function photo(b) {
    const d = DHAM[b.key];
    const p = document.createElement('div'); p.className = 'ph';
    p.innerHTML = `<picture><source media="(max-aspect-ratio: 4/5)" data-srcset="${IMG}arrive/${d.photo}-tall.webp"><img data-src="${IMG}arrive/${d.photo}.webp" alt=""></picture><img class="golu" data-src="${golu(d.golu)}" alt="">`;
    photos.appendChild(p); return p;
  }
  function build(key) {
    const before = sec.offsetHeight, below = sec.getBoundingClientRect().bottom < 0;
    Y = YATRAS[key];
    mv.route.textContent = ''; cards.textContent = ''; photos.textContent = '';
    beats = cloneBeats(key);
    let u = 0;
    beats.forEach((b, i) => {
      b.u0 = u; b.lu = i < 2 ? 0 : LEN[b.t]; u += b.lu; // v5b: Haridwar and Day 1 are driven in the hero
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
// v5b: the hero handles #begin (it plays the Day 1 drive)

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
  $$('[data-film]').forEach(b => b.addEventListener('click', () => { fr.src = '../film.html'; dlg.showModal(); }));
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
