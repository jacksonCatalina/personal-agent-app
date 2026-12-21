// The cabin: an Easter egg behind the cabin in Home's scene (tap the cabin to go in). A cozy log room drawn in the same
// ink-and-watercolour hand as the lake scene: a stone fireplace whose fire flickers on the beat, mounts on the walls (a
// big tiger musky, a walleye, a European whitetail skull, a smallmouth and a rainbow trout) with brass plaques of
// lifetime achievements, a little gallery of pictures, a bear rug and two dogs asleep in the chairs. Tap a mount or a
// painting to see it up close. Only the fire moves. The achievement numbers are real (js/awards.js).
import { awards } from './awards.js';
import { cached, cachedJSON, ymd } from './data.js';
// ---- helpers: the same hand as the lake scene (ink #1d1812, watercolour fills, wobbly lines) ----
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const f1 = n => (+n).toFixed(1), K = '#1d1812', W = 200, H = 230;
// the picture shows a bit more of the room than the 200 x 230 layout: the walls, floor and ceiling run out past it
const PX = 26, PY = PX * H / W, XL = -PX, XR = W + PX, YT = -PY, YB = H + PY;
// a hand-drawn line from a to b: a little bow and wobble
const hl = (r, x0, y0, x1, y1, amp = .5) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 6)); let d = `M${f1(x0)} ${f1(y0)}`;
  for (let i = 1; i <= n; i++) { const t = i / n, j = i < n ? (r() - .5) * amp : 0; d += ` L${f1(x0 + (x1 - x0) * t + (y1 === y0 ? 0 : j))} ${f1(y0 + (y1 - y0) * t + (y1 === y0 ? j : 0))}`; } return d; };
// a lumpy closed blob (stones, knots)
const blob = (r, x, y, rx, ry) => { let d = ''; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, k = 1 + (r() - .5) * .22; d += (i ? ' L' : 'M') + f1(x + Math.cos(a) * rx * k) + ' ' + f1(y + Math.sin(a) * ry * k); } return d + 'Z'; };

// ---- the achievements (the numbers are filled in when a plaque is opened: js/awards.js) ----
const ACH = {
  musky:   { what: 'To-dos finished', num: '—', sub: 'X\'d out since day one' },
  walleye: { what: 'Longest habit streak', num: '—', sub: 'days in a row' },
  deer:    { what: 'LDC days so far', num: '—', sub: 'days on Local Design/Construction' },
  bass:    { what: 'Weeks without missing', num: '—', sub: 'weeks of daily Bible reading' },
  trout:   { what: 'Date nights', num: '—', sub: 'and counting' },
};

// ---- the room: a dark log cabin lit by the fire (loosely after a rustic cabin living room Jackson liked) ----
// Layout (200 x 230): side walls x 0-70 and 130-200; a rough-cut stone chimney between them to the ceiling with a
// stone arch over the fire, a raised stone hearth, a thick log mantel; heavy log beams and a twig chandelier above;
// two red leather wingbacks facing the fire and a bear skin rug in front of the hearth.
const TAN = ['#a88d62', '#9a7f55', '#b39a70', '#8c744d', '#a38660', '#94795a'], GREYS = ['#8e887d', '#7c776d', '#9b9589', '#857868', '#918a7d'];
// rough-cut stone blocks laid in courses (rectangles with chipped edges), for the chimney
const ashlar = (r, x0, x1, y0, y1, skip, wander = 8, rowH = 0) => { let st = '';
  // each row starts somewhere past the left edge and its last block ends somewhere past the right edge (0-8 either
  // side), so the chimney's outline wanders in and out the same way on both sides
  for (let y = y0; y < y1; ) { const h = rowH || 8 + r() * 4; let x = x0 - r() * wander;
    while (x < x1) { let w = 10 + r() * 9; if (x1 - x - w < 7) w = x1 - x + r() * wander;
      const cx = x + w / 2, cy = y + h / 2; if (!(skip && skip(cx, cy))) {
        const j = () => (r() - .5) * 1.4, a = [x + .6 + j(), y + .6 + j()], b = [x + w - .6 + j(), y + .5 + j()], c = [x + w - .5 + j(), y + h - .6 + j()], d = [x + .5 + j(), y + h - .5 + j()];
        st += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1((a[0] + b[0]) / 2)} ${f1(a[1] - .4 + j() * .4)} L${f1(b[0])} ${f1(b[1])} L${f1(b[0] + .3)} ${f1((b[1] + c[1]) / 2)} L${f1(c[0])} ${f1(c[1])} L${f1((c[0] + d[0]) / 2)} ${f1(c[1] + .3)} L${f1(d[0])} ${f1(d[1])} L${f1(d[0] - .3)} ${f1((d[1] + a[1]) / 2)}Z" fill="${TAN[Math.floor(r() * TAN.length)]}" stroke-width=".55"/>`;
        if (r() < .5) st += `<path d="M${f1(x + 2 + r() * (w - 6))} ${f1(y + 2 + r() * (h - 4))} l${f1(2 + r() * 3)} ${f1((r() - .5) * 2)}" stroke="#6e5a3a" stroke-width=".4"/>`; }   // a chip or crack
      x += w; }
    y += h; }
  return st; };
// fieldstone of all different sizes and shapes (big rounded stones, small ones tucked between), warm tan and grey,
// for the chimney: rows of uneven height, each stone a lumpy blob a little different from the next
const rubble = (r, x0, x1, y0, y1, skip) => { let st = ''; const C = [...TAN, ...GREYS.slice(0, 3)];
  for (let y = y0; y < y1; ) { const h = 6 + r() * 7; let x = x0 - r() * 6;
    while (x < x1) { const w = 7 + r() * 13, cx = x + w / 2, cy = y + h / 2 + (r() - .5) * 1.4;
      if (!(skip && skip(cx, cy))) { let d = ''; const n = 12, rx = w / 2 - .4, ry = h / 2 - .2, sd = r() * 6;
        for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, k = 1 + Math.sin(a * 2 + sd) * .08 + (r() - .5) * .16; d += (i ? ' L' : 'M') + f1(cx + Math.cos(a) * rx * k) + ' ' + f1(cy + Math.sin(a) * ry * k); }
        st += `<path d="${d}Z" fill="${C[Math.floor(r() * C.length)]}" stroke-width=".55"/>`;
        if (w > 12 && r() < .45) st += `<path d="M${f1(cx - w * .2)} ${f1(cy - h * .15)} q${f1(w * .15)} ${f1(-h * .12)} ${f1(w * .32)} ${f1(h * .05)}" stroke="#e0caa0" stroke-width=".5" opacity=".55"/>`; }   // light catching the top
      x += w * (.86 + r() * .1); }
    y += h * .92; }
  return st; };
// round fieldstones, for the waist-high side walls
const fieldstone = (r, x0, x1, y0, y1) => { let st = '';
  for (let y = y0; y < y1; y += 7) for (let x = x0 - 4 + ((y / 7) % 2) * 5; x < x1; x += 10)
    st += `<path d="${blob(r, x + 4.5, y + 3.4, 5.2 + (r() - .5), 3.6 + (r() - .5) * .6)}" fill="${GREYS[Math.floor(r() * GREYS.length)]}" stroke-width=".55"/>`;
  return st; };
// a cognac leather club chair turned three-quarters toward the fire: we see its back and its near side, the rolled
// arm running along that side and scrolling at the front, nailheads, short turned legs; plaid: a wool blanket over the
// back. dir 1 = on the left of the room facing right (toward the fire), -1 = mirrored on the right.
// a dog asleep, curled up, head resting on its front paws: 'tan' is the little black-and-tan one (black back, tan
// head and legs, dark muzzle) on a fluffy white blanket; 'beagle' is the tricolour beagle (white with a black saddle,
// brown head and ears, a white blaze down the nose). Drawn facing right in a ~30 x 13 box, its belly line at (cx, by).
const sleepingDog = (kind, cx, by, dir, sc = .9) => { const tan = kind === 'tan';
  const coat = tan ? '#1e1814' : '#f2ede2', head = tan ? '#b06a30' : '#9a5a2a', ear = tan ? '#8a4a1e' : '#7a3e1a';
  let g = '';
  if (tan) { let fl = ''; const fr = rng(909); for (let k = 0; k < 14; k++) fl += `M${f1(-14 + fr() * 30)} ${f1(-.4 + fr() * 1.6)} q.6 -1 1.4 -.2 `;
    g += `<path d="M-16 1.6 C-13 -2.4 13 -2.6 18 1.4 C10 3.4 -8 3.4 -16 1.6Z" fill="#efe8dc" stroke-width=".45"/><path d="${fl}" stroke="#d6ccb8" stroke-width=".35"/>`; }
  const body = 'M-12 0 C-14 -4 -12 -10 -5 -11.4 C2 -12.6 8 -11 10 -7 C11 -4 10.6 -1 9 0Z';
  g += `<path d="${body}" fill="${coat}" stroke-width=".55"/>`;
  if (tan) g += `<path d="M-12 -1 C-13.6 -4 -12.6 -7.6 -9.4 -8.6 C-8 -5.6 -8.6 -2.6 -7 0Z M-6 0 C-2 -2.2 4 -2.2 8 0Z" fill="#b06a30" stroke="none"/>`;
  else g += `<path d="M-9.4 -9.2 C-4 -12 3 -12.2 7.4 -9.4 C5 -7 0 -6.4 -4 -6.8 C-7 -7 -8.8 -7.8 -9.4 -9.2Z" fill="#1e1814" stroke="none"/><path d="M-12 -1 C-13.6 -4 -12.6 -7 -10 -8 C-9 -5 -9.4 -2 -8 0Z" fill="#8a4a22" stroke="none"/>
     <path d="M-11.4 -.6 C-8 1 -4 1 -1 0" stroke="#f2ede2" stroke-width="1.4"/><circle cx="-6" cy="-3.4" r=".35" fill="#7a6a5a" stroke="none"/><circle cx="-3.6" cy="-2.4" r=".3" fill="#7a6a5a" stroke="none"/><circle cx="-8" cy="-5" r=".3" fill="#7a6a5a" stroke="none"/>`;
  g += `<ellipse cx="11.6" cy="-.2" rx="2.6" ry="1" fill="${tan ? '#b06a30' : '#f2ede2'}" stroke-width=".4"/>`;   // the front paws, tucked under the chin
  g += `<ellipse cx="10" cy="-3.2" rx="4.6" ry="3.3" fill="${head}" stroke-width=".55"/>`;
  g += tan ? `<ellipse cx="13.6" cy="-2" rx="2.3" ry="1.5" fill="#2a1a10" stroke-width=".4"/><path d="M8.6 -6.2 C9.8 -5 11 -4.4 12.2 -4.2" stroke="#3a2414" stroke-width=".5"/>`
           : `<path d="M10 -6.6 C10.4 -4.6 11 -3 12.4 -2" stroke="#f2ede2" stroke-width="1"/><ellipse cx="13.2" cy="-1.8" rx="2.4" ry="1.6" fill="#f2ede2" stroke-width=".4"/>`;
  g += `<circle cx="${tan ? 15.3 : 15}" cy="${tan ? -2 : -1.8}" r=".85" fill="#0d0805" stroke="none"/><path d="M9.4 -3.6 q1 .7 2 0" stroke="#1d1812" stroke-width=".4"/>`;
  g += `<path d="M7 -5.2 C5.4 -3 5.6 0 7.4 1 C9.2 .8 9.6 -2 8.8 -4.8Z" fill="${ear}" stroke-width=".45"/>`;
  return `<g transform="translate(${f1(cx)} ${f1(by)}) scale(${f1(sc * dir)} ${f1(sc)})" stroke-linejoin="round">${g}</g>`; };
const clubChair = (x, dir, plaid, dog = '') => { const m = v => f1(x + v * dir), y = 228;
  const side = `M${m(0)} ${y} L${m(1)} ${y - 26} C${m(1)} ${y - 32} ${m(6)} ${y - 34} ${m(12)} ${y - 33} L${m(50)} ${y - 31} C${m(56)} ${y - 31} ${m(58)} ${y - 26} ${m(56)} ${y - 22} L${m(54)} ${y}Z`;
  const back = `M${m(-1)} ${y - 28} C${m(-3)} ${y - 46} ${m(0)} ${y - 62} ${m(8)} ${y - 66} C${m(14)} ${y - 69} ${m(22)} ${y - 67} ${m(26)} ${y - 60} C${m(28)} ${y - 52} ${m(27)} ${y - 40} ${m(24)} ${y - 30}Z`;
  const farArm = `M${m(22)} ${y - 40} C${m(30)} ${y - 43} ${m(46)} ${y - 43} ${m(56)} ${y - 40} C${m(59)} ${y - 38} ${m(58)} ${y - 34} ${m(55)} ${y - 34} C${m(46)} ${y - 36} ${m(32)} ${y - 36} ${m(24)} ${y - 34}Z`;
  const seat = `M${m(20)} ${y - 33} C${m(30)} ${y - 37} ${m(44)} ${y - 37} ${m(52)} ${y - 34} L${m(50)} ${y - 31} L${m(14)} ${y - 32}Z`;
  const roll = `M${m(6)} ${y - 33} C${m(18)} ${y - 35} ${m(40)} ${y - 34} ${m(52)} ${y - 32}`;
  let nails = ''; for (let k = 0; k < 13; k++) nails += `<circle cx="${m(6 + k * 3.6)}" cy="${f1(y - 27.4 + k * .1)}" r=".5" fill="#e0bf78" stroke="none"/>`;
  for (let k = 0; k < 6; k++) nails += `<circle cx="${m(55.4 - k * .2)}" cy="${f1(y - 24 + k * 4)}" r=".5" fill="#e0bf78" stroke="none"/>`;
  let stitch = ''; for (let yy = y - 60; yy < y - 32; yy += 3) stitch += `M${m(12.5)} ${yy} v1.6 `;
  const blanket = plaid ? (() => { const d = `M${m(4)} ${y - 64} C${m(12)} ${y - 69} ${m(22)} ${y - 67} ${m(26)} ${y - 60} C${m(28)} ${y - 52} ${m(27)} ${y - 46} ${m(25)} ${y - 40} L${m(18)} ${y - 38} L${m(14)} ${y - 43} L${m(9)} ${y - 39} L${m(3)} ${y - 42} C${m(1)} ${y - 50} ${m(1)} ${y - 58} ${m(4)} ${y - 64}Z`;
      let lines = ''; for (let k = 0; k < 5; k++) lines += `M${m(3 + k * 5)} ${y - 66 + k * .6} L${m(1 + k * 5)} ${y - 40} `; for (let k = 0; k < 5; k++) lines += `M${m(1)} ${y - 60 + k * 5} L${m(27)} ${y - 58 + k * 5} `;
      return `<path d="${d}" fill="#8e2a22" stroke-width=".7"/><path d="${lines}" stroke="#2a1410" stroke-width=".9" opacity=".75"/><path d="${lines.replace(/M([\d.-]+) /g, (s0, v) => `M${f1(+v + 1.2 * dir)} `)}" stroke="#d9a63e" stroke-width=".35" opacity=".8"/>`; })() : '';
  return `<path d="${back}" fill="#5a2e16" stroke-width=".9"/><path d="${stitch}" stroke="#c98a4a" stroke-width=".35" opacity=".7"/>
   <path d="M${m(4)} ${y - 60} C${m(10)} ${y - 66} ${m(18)} ${y - 66} ${m(22)} ${y - 60}" stroke="#c27a3e" stroke-width="1" opacity=".6"/>${blanket}
   <path d="${farArm}" fill="#6e3818" stroke-width=".7"/><path d="${seat}" fill="#7e4220" stroke-width=".6"/>${dog}
   <path d="${side}" fill="#8a4a22" stroke-width=".9"/><path d="${roll}" stroke="#d08a4c" stroke-width="1.4" opacity=".8"/>
   <path d="M${m(52)} ${y - 32} C${m(57)} ${y - 32} ${m(57)} ${y - 26} ${m(53.4)} ${y - 26.6} C${m(51)} ${y - 27} ${m(51.4)} ${y - 30} ${m(53.4)} ${y - 29.6}" stroke-width=".55"/>
   <path d="M${m(8)} ${y - 6} C${m(22)} ${y - 7} ${m(40)} ${y - 7} ${m(52)} ${y - 6}" stroke="#5a2e16" stroke-width=".6"/>${nails}
   <path d="M${m(3)} ${y} l${f1(-.6 * dir)} 5 M${m(51)} ${y} l${f1(.6 * dir)} 5" stroke="#3a2412" stroke-width="2"/>
   <ellipse cx="${m(28)}" cy="${y + 5}" rx="30" ry="2.6" fill="#120a06" stroke="none" opacity=".35"/>`; };
// a big black bear skin rug, laid flat with its head toward us: four legs spread out, a mounted head roaring
const bearRug = (cx, cy) => { const r = rng(77);
  // a big, heavy bear: a broad body, and short thick legs ending in wide paws (the right half, from the rump round to
  // the neck, as [control, control, end] offsets; the left half is its mirror)
  const hs = [[[6, -20], [14, -19.4], [20, -17]], [[28, -21], [38, -22.4], [45, -19.6]], [[49.4, -17.6], [49.6, -11.6], [45.4, -9.6]], [[38, -8.6], [30, -7.6], [25.4, -4.6]],
    [[26.6, -2], [26.6, 1], [24.6, 3]], [[30, 3.6], [38, 4.6], [45, 7.6]], [[49.4, 9.6], [48.6, 15.4], [44, 15.6]], [[36, 15.6], [28, 13], [20, 10.4]], [[16, 9], [12, 8], [8, 6.6]]];
  const P2 = ([x, y]) => `${f1(cx + x)} ${f1(cy + y)}`, MX = ([x, y]) => [-x, y];
  let hide = `M${P2([0, -20])}`; hs.forEach(([a, b, e]) => hide += ` C${P2(a)} ${P2(b)} ${P2(e)}`);
  hide += ` C${P2([4, 5.6])} ${P2([-4, 5.6])} ${P2([-8, 6.6])}`;
  for (let i = hs.length - 1; i >= 0; i--) { const [a, b] = hs[i], e = i ? hs[i - 1][2] : [0, -20]; hide += ` C${P2(MX(b))} ${P2(MX(a))} ${P2(MX(e))}`; }
  hide += 'Z';
  // the hide: shaggy, with fur tufts sticking out all round its edge, on a scalloped red felt border like a real rug
  // (measured on a hidden path in the page: Safari only measures paths that are in the document)
  let tufts = ''; const NS = 'http://www.w3.org/2000/svg', tmp = document.createElementNS(NS, 'svg'), hp = document.createElementNS(NS, 'path');
  tmp.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden'; hp.setAttribute('d', hide); tmp.appendChild(hp); document.body.appendChild(tmp);
  const HL = hp.getTotalLength(); for (let k = 0; k < 120; k++) { const p = hp.getPointAtLength(k / 120 * HL), q = hp.getPointAtLength(((k + .5) / 120) * HL), nx = q.y - p.y, ny = -(q.x - p.x), nl = Math.hypot(nx, ny) || 1, L = .8 + r() * 1.6;
    tufts += `M${f1(p.x)} ${f1(p.y)} l${f1(-nx / nl * L + (r() - .5) * .8)} ${f1(-ny / nl * L + (r() - .5) * .8)} `; }
  tmp.remove();
  let fur = ''; for (let i = 0; i < 150; i++) { const a = r() * Math.PI * 2, rx = r() * 44, ry = r() * 16, x = cx + Math.cos(a) * rx, y = cy - 4 + Math.sin(a) * ry; fur += `M${f1(x)} ${f1(y)} l${f1((r() - .5) * 2.4)} ${f1(.8 + r() * 1.6)} `; }
  // big hooked claws, five on each paw, ivory going dark at the root
  let claws = ''; [[-48.6, -14.6, -1, -1], [-47.8, 11.6, -1, 1], [48.6, -14.6, 1, -1], [47.8, 11.6, 1, 1]].forEach(([dx, dy, sx, sy]) => { for (let k = 0; k < 4; k++) { const x0 = cx + dx + sx * .2, y0 = cy + dy - 2.7 + k * 1.8;
    claws += `M${f1(x0)} ${f1(y0)} c${f1(sx * 1.8)} ${f1(-.5)} ${f1(sx * 3.6)} ${f1(.2)} ${f1(sx * 4.2)} ${f1(1.8)} `; } });
  // the head stands up off the floor, mouth wide open in a roar: heavy brow, pale muzzle, black nose, two pairs of
  // long fangs over a dark throat and tongue, small round ears laid back, eyes catching the firelight
  const H = (dx, dy) => `${f1(cx + dx)} ${f1(cy + dy)}`;
  const head = `M${H(-11, 3)} C${H(-14, 9)} ${H(-12, 16)} ${H(-8, 20)} C${H(-5, 23)} ${H(5, 23)} ${H(8, 20)} C${H(12, 16)} ${H(14, 9)} ${H(11, 3)} C${H(6, -.6)} ${H(-6, -.6)} ${H(-11, 3)}Z`;
  const ears = `M${H(-10, 3.4)} C${H(-15, 1)} ${H(-14, -4)} ${H(-9.4, -2.4)} C${H(-8.4, -1)} ${H(-8.6, 1)} ${H(-10, 3.4)}Z M${H(10, 3.4)} C${H(15, 1)} ${H(14, -4)} ${H(9.4, -2.4)} C${H(8.4, -1)} ${H(8.6, 1)} ${H(10, 3.4)}Z`;
  const muzzle = `M${H(-5.4, 9.4)} C${H(-6.4, 13)} ${H(-5.6, 15.6)} ${H(-4.6, 16.4)} L${H(4.6, 16.4)} C${H(5.6, 15.6)} ${H(6.4, 13)} ${H(5.4, 9.4)} C${H(3, 8)} ${H(-3, 8)} ${H(-5.4, 9.4)}Z`;
  const mouth = `M${H(-5, 15.6)} C${H(-5.6, 19)} ${H(-4, 23.6)} ${H(0, 24.6)} C${H(4, 23.6)} ${H(5.6, 19)} ${H(5, 15.6)} C${H(2, 16.6)} ${H(-2, 16.6)} ${H(-5, 15.6)}Z`;
  const fangs = `M${H(-4.2, 15.8)} L${H(-3.2, 20.6)} L${H(-2.2, 16.2)}Z M${H(4.2, 15.8)} L${H(3.2, 20.6)} L${H(2.2, 16.2)}Z M${H(-3.8, 23.4)} L${H(-3, 19.8)} L${H(-2, 23.9)}Z M${H(3.8, 23.4)} L${H(3, 19.8)} L${H(2, 23.9)}Z M${H(-1.4, 16.5)} l.4 1 l.4 -1 M${H(.6, 16.5)} l.4 1 l.4 -1`;
  const brows = `M${H(-7.6, 5)} C${H(-5.6, 4.2)} ${H(-3.6, 5)} ${H(-2.4, 6.6)} M${H(7.6, 5)} C${H(5.6, 4.2)} ${H(3.6, 5)} ${H(2.4, 6.6)}`;
  return `<g transform="translate(${f1(-cx * .14)} ${f1(-cy * .14)}) scale(1.14)">
   <path d="${hide}" fill="#0d0603" stroke="none" opacity=".3" transform="translate(1 1.6)"/>
   <path d="${hide}" stroke="#6e1c14" stroke-width="5"/><path d="${hide}" stroke="#a0322a" stroke-width="3.6" stroke-dasharray=".1 2.6"/>   <path d="${hide}" fill="#24150b" stroke-width=".9"/><path d="${tufts}" stroke="#24150b" stroke-width=".9"/><path d="${tufts}" stroke="#3e2816" stroke-width=".35"/>
   <path d="${hide}" fill="none" stroke="#4a3018" stroke-width=".5" transform="translate(${cx * .04} ${cy * .03}) scale(.96 .97)" opacity=".7"/>
   <path d="M${H(0, -19)} C${H(.6, -11)} ${H(-.6, -3)} ${H(0, 4)}" stroke="#1a0f07" stroke-width="3" opacity=".5"/>
   <clipPath id="bearC"><path d="${hide}"/></clipPath><g clip-path="url(#bearC)"><path d="${fur}" stroke="#4e3420" stroke-width=".45"/></g><path d="${claws}" stroke="${K}" stroke-width="1.5"/><path d="${claws}" stroke="#ece2c8" stroke-width=".9"/>
   <path d="${head}" fill="#0d0603" stroke="none" opacity=".4" transform="translate(.8 1.6)"/>
   <path d="${ears}" fill="#20120a" stroke-width=".7"/><path d="M${H(-11.4, 1.6)} C${H(-12.4, .2)} ${H(-11.6, -1.4)} ${H(-10, -.8)} M${H(11.4, 1.6)} C${H(12.4, .2)} ${H(11.6, -1.4)} ${H(10, -.8)}" stroke="#5a3a22" stroke-width=".5"/>
   <path d="${head}" fill="#2e1c0f" stroke-width=".9"/><path d="M${H(-9, 4)} C${H(-4, 1.6)} ${H(4, 1.6)} ${H(9, 4)}" stroke="#4a301a" stroke-width="1.4" opacity=".8"/>
   <path d="${muzzle}" fill="#6a4a2c" stroke-width=".6"/><path d="${mouth}" fill="#2a0c08" stroke-width=".7"/><path d="M${H(-2.6, 21)} C${H(-1, 19.6)} ${H(1, 19.6)} ${H(2.6, 21)} C${H(1.6, 23)} ${H(-1.6, 23)} ${H(-2.6, 21)}Z" fill="#8a3a34" stroke="none"/>
   <path d="${fangs}" fill="#f2ead2" stroke-width=".3"/>
   <path d="M${H(-2.4, 10.4)} C${H(-1.2, 9.2)} ${H(1.2, 9.2)} ${H(2.4, 10.4)} C${H(2, 12.2)} ${H(1, 12.8)} ${H(0, 13)} C${H(-1, 12.8)} ${H(-2, 12.2)} ${H(-2.4, 10.4)}Z" fill="#0d0805" stroke-width=".4"/><path d="M${H(-1, 10.2)} h1" stroke="#7a6a5a" stroke-width=".35"/>
   <path d="${brows}" stroke="${K}" stroke-width=".9"/>
   <circle cx="${f1(cx - 4.6)}" cy="${f1(cy + 7.6)}" r="1.1" fill="#3a1a08" stroke-width=".3"/><circle cx="${f1(cx + 4.6)}" cy="${f1(cy + 7.6)}" r="1.1" fill="#3a1a08" stroke-width=".3"/>
   <circle cx="${f1(cx - 4.9)}" cy="${f1(cy + 7.2)}" r=".35" fill="#ffd88a" stroke="none"/><circle cx="${f1(cx + 4.3)}" cy="${f1(cy + 7.2)}" r=".35" fill="#ffd88a" stroke="none"/>
  </g>`; };

function room() {
  const r = rng(41);
  let s = `<svg viewBox="${XL} ${f1(YT)} ${XR - XL} ${f1(YB - YT)}" xmlns="http://www.w3.org/2000/svg" stroke="${K}" stroke-linecap="round" stroke-linejoin="round" fill="none">
  <defs>
   <filter id="lo" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation=".28"/><feColorMatrix type="saturate" values=".5"/><feComponentTransfer><feFuncR type="linear" slope=".72"/><feFuncG type="linear" slope=".68"/><feFuncB type="linear" slope=".6"/></feComponentTransfer></filter>
   <radialGradient id="glow" cx="50%" cy="74%" r="64%"><stop offset="0" stop-color="#ffb055" stop-opacity=".62"/><stop offset=".35" stop-color="#ff9a3c" stop-opacity=".3"/><stop offset=".75" stop-color="#ff8a30" stop-opacity=".08"/><stop offset="1" stop-color="#ff8a30" stop-opacity="0"/></radialGradient>
   <radialGradient id="dark" cx="50%" cy="72%" r="72%"><stop offset="0" stop-color="#0d0603" stop-opacity="0"/><stop offset=".34" stop-color="#0d0603" stop-opacity=".1"/><stop offset=".64" stop-color="#0d0603" stop-opacity=".4"/><stop offset="1" stop-color="#0d0603" stop-opacity=".7"/></radialGradient>
   <radialGradient id="floorlight" cx="50%" cy="15%" r="70%"><stop offset="0" stop-color="#ffb055" stop-opacity=".6"/><stop offset="1" stop-color="#ffb055" stop-opacity="0"/></radialGradient>
   <radialGradient id="candle" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd27a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
   <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16223f"/><stop offset="1" stop-color="#2c3d60"/></linearGradient>
  </defs>`;
  // back wall: dark stacked logs with pale chinking between, a little uneven
  s += `<rect x="${XL}" y="${f1(YT)}" width="${XR - XL}" height="${f1(182 - YT)}" fill="#3a2716" stroke="none"/>`;
  let logs = '', grain = '';
  for (let y = 12 - 11 * Math.ceil(PY / 11); y < 182; y += 11) {
    const top = y + .7 + (r() - .5) * .5, bot = y + 10.3;   // logs sit close, so the chinking between them is only a dark seam
    logs += `<path d="${hl(r, XL, top, XR, top + (r() - .5) * .6, .8)} L${XR} ${f1(bot)} ${hl(r, XR, bot, XL, bot + (r() - .5) * .5, .8).slice(1)}Z" fill="${['#6a4426', '#5e3c21', '#704829', '#634024'][Math.floor(r() * 4)]}" stroke-width=".7"/>`;
    logs += `<path d="${hl(r, XL, bot - 1.6, XR, bot - 1.4, .6)}" stroke="#2b190c" stroke-width="1.4" opacity=".55"/>`;   // shadow under each log
    for (let k = 0; k < 9; k++) { const x = XL + r() * (XR - XL), yy = y + 3 + r() * 5, L = 8 + r() * 18; grain += `M${f1(x)} ${f1(yy)} q${f1(L / 2)} ${f1((r() - .5) * 1.2)} ${f1(L)} ${f1((r() - .5) * .8)} `; }
  }
  s += logs + `<path d="${grain}" stroke="#3e2613" stroke-width=".45" opacity=".8"/>`;
  // waist-high stone wall along both sides, the same cut stone as the chimney, with a wooden cap
  s += `<path d="M${XL} 150 H62 V182 H${XL}Z M138 150 H${XR} V182 H138Z" fill="#5e4f3a" stroke="none"/>` + ashlar(rng(51), XL, 66, 150, 182, null, 0, 10.6) + ashlar(rng(52), 134, XR, 150, 182, null, 0, 10.6);
  s += `<path d="M${XL} 147 H63 V151.5 H${XL}Z M137 147 H${XR} V151.5 H137Z" fill="#5a3a20" stroke-width=".7"/>`;
  // floor: dark planks, the firelight pooled on them
  s += `<path d="M${XL} 182 H${XR} V${f1(YB)} H${XL}Z" fill="#4e321c" stroke="none"/><path d="${hl(r, XL, 182, XR, 182, .5)}" stroke-width="1.1"/>`;
  let planks = ''; for (let y = 189; y < YB; y += 8) planks += hl(r, XL, y, XR, y, .6) + ' ';
  for (let i = 0; i < 18; i++) { const y = 182 + Math.floor(r() * 8) * 8, x = XL + r() * (XR - XL); planks += `M${f1(x)} ${y} l${f1((r() - .5) * .8)} 8 `; }
  s += `<path d="${planks}" stroke="#2b1a0d" stroke-width=".6"/><ellipse cx="100" cy="198" rx="92" ry="30" fill="url(#floorlight)" stroke="none"/>`;
  // a rack of three fishing rods on the left wall, on wooden pegs (each rod in ink, then its colour on top)
  s += `<path d="M5 118 v6 h3 v-6Z M50 118 v6 h3 v-6Z" fill="#3e2614" stroke-width=".5"/>`;
  [[119.5, '#c9b07a', '#a8483a'], [125, '#9fb2b8', '#3f6a86'], [130.5, '#d4a96a', '#c79a4a']].forEach(([y, rod, wrap], i) => {
    s += `<path d="M1 ${y} L58 ${f1(y - 1.2)}" stroke="${K}" stroke-width="1.9"/><path d="M1 ${y} L58 ${f1(y - 1.2)}" stroke="${rod}" stroke-width="1"/><path d="M8 ${y} h7" stroke="${K}" stroke-width="3"/><path d="M8 ${y} h7" stroke="#b08a5a" stroke-width="2"/><path d="M${18 + i * 3} ${f1(y - .2)} h3" stroke="${wrap}" stroke-width="1.8"/>
      <circle cx="${16 + i * 2}" cy="${f1(y + 2.2)}" r="1.8" fill="#9a9a96" stroke-width=".45"/>`; });
  // ---- the fireplace: rough-cut stone blocks to the ceiling, a stone arch over the fire ----
  s += `<path d="M62 10 H138 V182 H62Z" fill="#5e4f3a" stroke="none"/>` + ashlar(rng(9), 62, 138, 10, 182, (x, y) => y > 132 && x > 76 && x < 124);
  // the arch: wedge-shaped stones fanned over the opening
  let arch = ''; const ar = rng(21);
  for (let k = 0; k <= 8; k++) { const a0 = Math.PI * (1 - k / 9), a1 = Math.PI * (1 - (k + 1) / 9), R0 = 20, R1 = 28, ox = 100, oy = 150;
    const p = (a, R) => `${f1(ox + Math.cos(a) * R + (ar() - .5) * .8)} ${f1(oy - Math.sin(a) * R + (ar() - .5) * .8)}`;
    arch += `<path d="M${p(a0 + .01, R0)} L${p(a0 + .01, R1)} L${p(a1 - .01, R1)} L${p(a1 - .01, R0)}Z" fill="${TAN[Math.floor(ar() * TAN.length)]}" stroke-width=".6"/>`; }
  s += `<path d="M64 182 V150 C64 126 136 126 136 150 V182Z" fill="#5e4f3a" stroke="none"/>` + ashlar(rng(31), 64, 136, 150, 182, (x, y) => x > 80 && x < 120) + arch;
  // firebox: dark inside, sooty, with the fire
  s += `<path d="M80 182 V150 C80 138 90 130 100 130 C110 130 120 138 120 150 V182Z" fill="#140d09" stroke-width="1"/>`;
  s += `<path d="M82 180 C88 174 112 174 118 180Z" fill="#2a1d15" stroke="none"/><path d="M86 136 C94 132 106 132 114 136" stroke="#3a2a1e" stroke-width="2" opacity=".6"/>`;
  s += `<g id="fire"></g>`;
  // logs in the fire, andirons
  s += `<path d="M84 177 C92 172 104 171 116 175 L115 179 C104 176 93 177 85 180Z" fill="#4a2e18" stroke-width=".7"/><path d="M87 172 C96 175 106 176 114 172 L115 176 C105 179 95 178 86 176Z" fill="#5e3c21" stroke-width=".7"/>
   <circle cx="85.5" cy="178.4" r="1.6" fill="#ff9a3c" stroke-width=".5"/><circle cx="114.2" cy="172.2" r="1.5" fill="#ff9a3c" stroke-width=".5"/>
   <path d="M83 181 V170 M117 181 V170 M81 170 h4 M115 170 h4" stroke="#1a1410" stroke-width="1.2"/>`;
  // a raised hearth: a cut-stone cap you could sit on, over a course of the chimney's stone
  s += `<path d="M52 183.6 H148 V191 H52Z" fill="#5e4f3a" stroke-width=".9"/>` + ashlar(rng(61), 52, 148, 183.8, 191, null, 0, 7.2);
  s += `<path d="M53 180.6 H147 C148 181.4 148 183.4 147 184.2 H53 C52 183.4 52 181.4 53 180.6Z" fill="#b39a70" stroke-width=".7"/>`;
  [71, 93, 112, 131].forEach(x => s += `<path d="M${x} 180.8 l${f1((r() - .5) * .8)} 3.2" stroke-width=".45"/>`);
  // the mantel: one thick hewn log, end grain showing, books at each end
  s += `<path d="M56 116 H144 C146 118 146 125 144 127 H56 C54 125 54 118 56 116Z" fill="#6e4524" stroke-width=".9"/><path d="${hl(r, 60, 119.5, 140, 119.2, .5)} ${hl(r, 62, 123.4, 138, 123.6, .5)}" stroke="#3e2613" stroke-width=".45"/>
   <ellipse cx="56.4" cy="121.5" rx="2.2" ry="5.4" fill="#a8783e" stroke-width=".6"/><ellipse cx="56.4" cy="121.5" rx="1" ry="2.8" stroke="#6e4524" stroke-width=".4"/>
   <ellipse cx="143.6" cy="121.5" rx="2.2" ry="5.4" fill="#a8783e" stroke-width=".6"/><ellipse cx="143.6" cy="121.5" rx="1" ry="2.8" stroke="#6e4524" stroke-width=".4"/>`;
  let books = ''; [[60, '#7e3328'], [63, '#2f4654'], [66, '#5a6a3a'], [69, '#a8803a'], [126, '#3a3a5a'], [129, '#7e3328'], [132, '#2f4654'], [135.5, '#6a5a3a'], [138.5, '#4a5a4a']].forEach(([x, c], i) => {
    const h = 8 + (i * 7 % 4); books += `<path d="M${x} 116 V${116 - h} H${x + 2.8} V116Z" fill="${c}" stroke-width=".45"/><path d="M${x + .6} ${116 - h + 2} h1.6" stroke="#d9c79a" stroke-width=".35"/>`; });
  s += books + `<path d="M141.6 116 L141 106.4 L144 104.6" stroke-width=".5"/>`;
  // ---- heavy log beams overhead, braced into the walls, and a twig chandelier with candles ----
  // the ceiling: dark boards above a heavy log beam, braced down into each wall, and log rafters running back
  s += `<path d="M${XL} ${f1(YT)} H${XR} V7 H${XL}Z" fill="#2e1d10" stroke="none"/>`;
  let rafters = ''; for (let x = XL + 8; x < XR; x += 34) rafters += `<path d="M${x} ${f1(YT)} L${x + 3} 7 L${x + 11} 7 L${x + 8} ${f1(YT)}Z" fill="#4a2e18" stroke-width=".6"/>`;
  s += rafters;
  s += `<path d="M${XL - 2} 6 C60 4.6 140 4.6 ${XR + 2} 6 L${XR + 2} 15 C140 16.6 60 16.6 ${XL - 2} 15Z" fill="#7a5030" stroke-width=".9"/><path d="${hl(r, XL + 2, 9.6, XR - 2, 9.4, .6)} ${hl(r, XL + 4, 12.8, XR - 4, 13, .6)}" stroke="#4b2f19" stroke-width=".45"/>`;
  s += `<path d="M${XL} 38 L${XL + 26} 15 L${XL + 32} 15 L${XL + 4} 42Z M${XR} 38 L${XR - 26} 15 L${XR - 32} 15 L${XR - 4} 42Z" fill="#6e4524" stroke-width=".8"/>`;
  // chandelier: a chain, a ring of bent branches and little antlers, five candles with small steady flames
  s += `<path d="M100 15 V24" stroke-width=".6"/><ellipse cx="100" cy="31" rx="16" ry="3.4" stroke="#5a3a20" stroke-width="1.6"/><ellipse cx="100" cy="31" rx="16" ry="3.4" stroke-width=".5"/>
   <path d="M100 24 L86 31 M100 24 L114 31 M100 24 L100 34 M100 24 L92 33 M100 24 L108 33" stroke="#5a3a20" stroke-width=".9"/>
   <path d="M86 31 C83 28 82 26 84 24 M114 31 C117 28 118 26 116 24 M90 34 C88 36 88 38 90 39 M110 34 C112 36 112 38 110 39" stroke="#e9dfc6" stroke-width=".7"/>`;
  [84, 92, 100, 108, 116].forEach((x, i) => { const y = i % 2 ? 29.4 : 30.2;
    s += `<circle cx="${x}" cy="${y - 4}" r="5" fill="url(#candle)" stroke="none"/><path d="M${x - .9} ${y} V${y - 3} H${x + .9} V${y}Z" fill="#efe6cf" stroke-width=".35"/><path d="M${x} ${y - 3.2} C${x - .8} ${y - 4} ${x - .3} ${y - 5.4} ${x} ${y - 6} C${x + .3} ${y - 5.4} ${x + .8} ${y - 4} ${x} ${y - 3.2}Z" fill="#ffcf5a" stroke-width=".3"/>`; });
  // two little framed pictures: a pine-and-mountain painting, and an old photo of a big fish held up (spread round the walls with the two paintings like a gallery wall: the mountain one low on the left above the rods, the fish photo to the right of the coat)
  s += `<g transform="translate(-17 14)"><rect x="44" y="70" width="22" height="17" fill="#3a2412" stroke-width=".6"/><rect x="46.5" y="72.5" width="17" height="12" fill="#c9b98f" stroke-width=".4"/>
   <path d="M46.5 82 L51 76 L54 79.5 L57.5 74 L63.5 82Z" fill="#6e7f86" stroke-width=".4"/><path d="M48.5 84.5 L50 80 L51.5 84.5Z M59 84.5 L60.5 80.5 L62 84.5Z" fill="#3f5a3a" stroke-width=".35"/></g>`;
  s += `<g transform="translate(67 52)"><rect x="135" y="66" width="18" height="22" fill="#2a1a0e" stroke-width=".6"/><rect x="137.5" y="68.5" width="13" height="17" fill="#d8ccb0" stroke-width=".4"/>
   <circle cx="144" cy="72.6" r="1.6" fill="#7a6a58" stroke="none"/><path d="M141.6 84 V77 C141.6 75.4 146.4 75.4 146.4 77 V84Z" fill="#7a6a58" stroke="none"/><path d="M138.6 79 C141 78.2 147 78.2 149.6 79.4 C147 80.4 141 80.4 138.6 79Z" fill="#5e6a5a" stroke-width=".3"/></g>`;
  // on the far walls: an old canoe paddle hung low on the left, a crossed pair of snowshoes on the right
  s += `<path d="M${XL + 8} 90 L${XL + 9} 112 C${XL + 2} 117 ${XL + 2} 134 ${XL + 9.4} 145 C${XL + 17} 134 ${XL + 17} 117 ${XL + 10.6} 112 L${XL + 11} 90Z" fill="#b08a5a" stroke-width=".8"/>
   <path d="M${XL + 7.6} 90 h4 v5 h-4Z" fill="#7e3328" stroke-width=".5"/><path d="M${XL + 9.8} 116 V141" stroke="#7a5a34" stroke-width=".5"/><path d="M${XL + 6} 126 h7.6 M${XL + 6.4} 131 h6.8" stroke="#3f6a86" stroke-width="1"/>`;
  const shoe = (cx, cy, rot) => `<g transform="rotate(${rot} ${cx} ${cy})"><path d="M${cx} ${cy - 30} C${cx + 9} ${cy - 30} ${cx + 10} ${cy - 10} ${cx + 8} ${cy + 6} C${cx + 6} ${cy + 18} ${cx + 2} ${cy + 26} ${cx} ${cy + 32} C${cx - 2} ${cy + 26} ${cx - 6} ${cy + 18} ${cx - 8} ${cy + 6} C${cx - 10} ${cy - 10} ${cx - 9} ${cy - 30} ${cx} ${cy - 30}Z" fill="none" stroke="#3a2412" stroke-width="2.4"/>
     <path d="M${cx} ${cy - 30} C${cx + 9} ${cy - 30} ${cx + 10} ${cy - 10} ${cx + 8} ${cy + 6} C${cx + 6} ${cy + 18} ${cx + 2} ${cy + 26} ${cx} ${cy + 32} C${cx - 2} ${cy + 26} ${cx - 6} ${cy + 18} ${cx - 8} ${cy + 6} C${cx - 10} ${cy - 10} ${cx - 9} ${cy - 30} ${cx} ${cy - 30}Z" fill="none" stroke="#b08a5a" stroke-width="1.3"/>
     <path d="M${cx - 7} ${cy - 18} L${cx + 7} ${cy - 6} M${cx + 7} ${cy - 18} L${cx - 7} ${cy - 6} M${cx - 7} ${cy - 12} H${cx + 7} M${cx - 6} ${cy + 4} L${cx + 6} ${cy + 16} M${cx + 6} ${cy + 4} L${cx - 6} ${cy + 16} M${cx - 8} ${cy - 1} H${cx + 8}" stroke="#d9c79a" stroke-width=".4"/></g>`;
  s += shoe(XR - 13, 77, -14) + shoe(XR - 7, 81, 12);
  // where the window was: a peg rail with a red plaid wool jacket and a knit hat hung on it (nudged right, clear of the mantel)
  s += `<g transform="translate(7 0)">`;
  s += `<path d="M144 100 H194 V104 H144Z" fill="#5a3a20" stroke-width=".7"/><path d="M152 102 v4 M170 102 v4 M186 102 v4" stroke="#3a2412" stroke-width="1.6"/>`;
  const jk = 'M152 106 C146 108 143 112 142 120 L140 142 L146 143 L147 126 L148 144 H160 L160 126 L162 143 L167 142 L164 120 C163 112 160 108 154 106Z';
  let plaidL = ''; for (let k = 0; k < 6; k++) plaidL += `M${142 + k * 4.2} 108 V145 `; for (let k = 0; k < 8; k++) plaidL += `M140 ${110 + k * 4.4} H166 `;
  s += `<clipPath id="jacket"><path d="${jk}"/></clipPath><path d="${jk}" fill="#8e2a22" stroke-width=".8"/>
   <g clip-path="url(#jacket)"><path d="${plaidL}" stroke="#2a1410" stroke-width="1.3" opacity=".7"/><path d="${plaidL}" stroke="#d9a63e" stroke-width=".3" opacity=".6" transform="translate(1.6 1.6)"/></g>
   <path d="M154 106 L152 116 L154 128 M150 108 L154 114 L158 108" stroke-width=".6"/><circle cx="153.6" cy="118" r=".6" fill="#d9c79a" stroke="none"/><circle cx="153.8" cy="124" r=".6" fill="#d9c79a" stroke="none"/>`;
  s += `<path d="M170 106 C164 108 163 116 164 120 H176 C177 116 176 108 170 106Z" fill="#3f5c6e" stroke-width=".7"/><path d="M163.6 118 H176.4 V123 H163.6Z" fill="#c7a25a" stroke-width=".6"/>
   <path d="M166 108 V118 M170 106.6 V118 M174 108 V118" stroke="#2f4654" stroke-width=".5"/><circle cx="170" cy="106" r="2.2" fill="#d9c79a" stroke-width=".5"/>
   <path d="M186 106 V114" stroke="#5a3a20" stroke-width=".7"/><circle cx="186" cy="118" r="4" fill="#a8803a" stroke-width=".6"/><circle cx="186" cy="118" r="2.2" fill="#ffcf73" stroke-width=".4"/></g>`;
  // ---- in front of the fire: the bear skin rug, and two red leather wingbacks turned toward it ----
  s += bearRug(100, 206);
  // a dog asleep on each chair, curled up facing the fire
  s += clubChair(XL + 3, 1, true, sleepingDog('tan', XL + 3 + 32, 192.4, 1, 1.05)) + clubChair(XR - 3, -1, false, sleepingDog('beagle', XR - 3 - 32, 192.4, -1, 1.05));
  return s;
}

// ---- the mounts: a fish on a shaped board with a brass plaque under it; the deer's skull on a shield ----
const MOUTH = {};   // id -> [x, y, which way the fish faces (-1 left, 1 right), lure size]
// the lure each fish was caught on, hanging from its mouth on a short leader (only in the close-up)
const LURE = { musky: 'bucktail', walleye: 'jig', bass: 'crank', trout: 'spoon' };
// How a lure hangs on a real mount: one of its own hooks is caught over the fish's lower jaw, and the lure dangles
// below from that hook (so a bucktail or spoon hangs upside down, a crankbait hangs at an angle by its front treble).
// Everything is drawn around the hook point at the mouth (mx, my), in units of k.
function lure(id) { const m = MOUTH[id], kind = LURE[id]; if (!m || !kind) return '';
  const [mx, my, dir, u] = m, k = u / 10 * 1.7;
  // crank and spoon hang a little lower: their treble sits just under the jaw, with one prong going up into it
  const oy = kind === 'crank' || kind === 'spoon' ? 1.4 : 0;
  const Q = (dx, dy) => `${f1(mx + dx * k)} ${f1(my + (dy + oy) * k)}`, C = (dx, dy) => { const [a, b] = Q(dx, dy).split(' '); return `cx="${a}" cy="${b}"`; };
  const steel = '#b9b9b3', wire = w => `stroke="${steel}" stroke-width="${f1(w * k)}" fill="none"`;
  const ink = w => `stroke="#1d1812" stroke-width="${f1(w * k)}" fill="none"`;
  // a treble hook hanging point-up from the jaw: the shank runs down to the eye at the bottom; at the top the three
  // bends curve over (the front one over the jaw) and their points come back down, each with a little barb
  // (len < 0 draws it the other way up: hanging from its eye with the bends at the bottom, like a lure's rear treble)
  const treble = (ex, ey, len, size = 1, hooked = len > 0) => { const sg = len > 0 ? 1 : -1, top = ey - len;
    const tq = (dx, dy) => Q(ex + dx * size, top + dy * size * sg);
    const prong = s => `M${tq(0, .4)} C${tq(s * .2, -1.3)} ${tq(s * 1.7, -1.4)} ${tq(s * 1.8, -.2)} L${tq(s * 1.7, .9)} M${tq(s * 1.7, .9)} l${f1(-s * .45 * k * size)} ${f1(-.35 * k * size * sg)}`;
    // hooked: the bend over the jaw shows, its point goes into the jaw (drawn behind the fish)
    const bendIn = `M${tq(0, .4)} C${tq(dir * .2, -1.3)} ${tq(dir * 1.7, -1.4)} ${tq(dir * 1.8, -.2)} L${tq(dir * 1.78, .05)}`;
    const pointIn = `M${tq(dir * 1.78, -.05)} L${tq(dir * 1.7, .9)} l${f1(-dir * .45 * k * size)} ${f1(-.35 * k * size * sg)}`;
    const d = `M${Q(ex, ey)} L${tq(0, .4)} ${prong(-dir)} ` + (hooked ? bendIn : prong(dir));
    // the middle prong, coming toward us: a short curl over the top
    const mid = `M${tq(0, .4)} C${tq(dir * .3, -1.9)} ${tq(dir * 1, -1.6)} ${tq(dir * .9, -.6)}`;
    if (hooked) back += `<path d="${pointIn}" ${ink(.65 * size)}/><path d="${pointIn}" ${wire(.38 * size)}/>`;    // sunk into the jaw: the fish covers its point
    return `<path d="${d} ${mid}" ${ink(.65 * size)}/><path d="${d} ${mid}" ${wire(.38 * size)}/><circle ${C(ex, ey + .45 * size)} r="${f1(.42 * k * size)}" ${ink(.45 * size)}/><circle ${C(ex, ey + .45 * size)} r="${f1(.42 * k * size)}" ${wire(.25 * size)}/>`; };
  // a treble caught by one prong: the eye at the bottom, two prongs curling up beside the jaw with their barbs showing,
  // and the third prong rising into the jaw (the mouth is at dy = -oy); past the jaw line it's drawn behind the fish
  const trebleIn = () => { const J = -oy, side = `M${Q(0, 2.2)} L${Q(0, .4)} ${prongAt(-1)} ${prongAt(1)}`;
    const up = `M${Q(0, .4)} C${Q(0, -.4)} ${Q(dir * .2, J + .6)} ${Q(dir * .35, J - .15)}`, inJaw = `M${Q(dir * .35, J - .15)} C${Q(dir * .45, J - .8)} ${Q(dir * .4, J - 1.4)} ${Q(dir * .1, J - 1.6)}`;
    back += `<path d="${inJaw}" ${ink(.65)}/><path d="${inJaw}" ${wire(.38)}/>`;
    return `<path d="${side} ${up}" ${ink(.65)}/><path d="${side} ${up}" ${wire(.38)}/><circle ${C(0, 2.65)} r="${f1(.42 * k)}" ${ink(.45)}/><circle ${C(0, 2.65)} r="${f1(.42 * k)}" ${wire(.25)}/>`; };
  const prongAt = s => `M${Q(0, .4)} C${Q(s * .2, -1.3)} ${Q(s * 1.7, -1.4)} ${Q(s * 1.8, -.2)} L${Q(s * 1.7, .9)} M${Q(s * 1.7, .9)} l${f1(-s * .45 * k)} ${f1(-.35 * k)}`;
  const ring = (x, y, r = .55) => `<circle ${C(x, y)} r="${f1(r * k)}" ${ink(.45)}/><circle ${C(x, y)} r="${f1(r * k)}" ${wire(.25)}/>`;
  let g = '', back = '';   // back: the part of the hook that's in the jaw, drawn behind the fish so only its start shows
  if (kind === 'bucktail') {
    // hooked by its dressed treble: the bucktail hair wraps the treble at the jaw and falls down along the lure;
    // below it the beads, the gold blade on its clevis, and the line-tie loop at the very bottom
    g += treble(0, 2.2, 2.2);
    const hair = []; for (let i = -4; i <= 4; i++) hair.push(`M${Q(i * .25, 2.6)} C${Q(i * .6, 4.6)} ${Q(i * .9, 7)} ${Q(i * .75 + (i % 2) * .3, 9.4)}`);
    g += `<path d="${hair.join(' ')}" stroke="#1d1812" stroke-width="${f1(.7 * k)}" fill="none"/><path d="${hair.filter((_, i) => i % 2).join(' ')}" stroke="#d0682a" stroke-width="${f1(.55 * k)}" fill="none"/>`;
    g += `<path d="M${Q(0, 2.6)} L${Q(0, 15.4)}" ${ink(.6)}/><path d="M${Q(0, 2.6)} L${Q(0, 15.4)}" ${wire(.35)}/>`;
    g += `<circle ${C(0, 10)} r="${f1(.75 * k)}" fill="#c9442d" ${ink(.3).replace('fill="none"', '')}/><circle ${C(0, 11.4)} r="${f1(.6 * k)}" fill="#d8b040" ${ink(.3).replace('fill="none"', '')}/>`;
    g += `<path d="M${Q(.2, 12.2)} C${Q(dir * 3, 12.6)} ${Q(dir * 3.4, 16.4)} ${Q(dir * .6, 17)} C${Q(dir * .2, 15.6)} ${Q(dir * .1, 13.6)} ${Q(.2, 12.2)}Z" fill="#d9b24a" ${ink(.35).replace('fill="none"', '')}/><path d="M${Q(dir * 1, 13.4)} L${Q(dir * 2, 15.6)}" stroke="#fff3c2" stroke-width="${f1(.35 * k)}"/>`;
    g += ring(0, 16.1, .6);
  }
  if (kind === 'jig') {
    // a single jig hook through the lower jaw: the shank rises from the jig into the jaw and the jaw hides the rest (the
    // bend and the point, curving up into the head, are drawn behind the fish); the soft twister tail on the shank and
    // the round jig head hanging at the bottom with its eye
    const bend = `M${Q(0, -.15)} L${Q(0, -1)} C${Q(0, -2.4)} ${Q(-dir * 1.6, -2.4)} ${Q(-dir * 1.6, -1.2)} l${f1(dir * .45 * k)} ${f1(-.35 * k)}`;
    back += `<path d="${bend}" ${ink(.7)}/><path d="${bend}" ${wire(.4)}/>`;
    g += `<path d="M${Q(0, 7.4)} L${Q(0, -.15)}" ${ink(.7)}/><path d="M${Q(0, 7.4)} L${Q(0, -.15)}" ${wire(.4)}/>`;
    g += `<path d="M${Q(-.7, 7)} C${Q(-.9, 5)} ${Q(-.6, 3.2)} ${Q(0, 1.6)} C${Q(.6, 3.2)} ${Q(.9, 5)} ${Q(.7, 7)}Z" fill="#f2ece0" ${ink(.35).replace('fill="none"', '')}/>`;
    g += `<path d="M${Q(0, 1.8)} C${Q(-1.8, .6)} ${Q(-3.4, 2)} ${Q(-2.6, 3.6)} C${Q(-2, 4.6)} ${Q(-.8, 3.8)} ${Q(-1.4, 3)}" stroke="#1d1812" stroke-width="${f1(1.3 * k)}" fill="none"/><path d="M${Q(0, 1.8)} C${Q(-1.8, .6)} ${Q(-3.4, 2)} ${Q(-2.6, 3.6)} C${Q(-2, 4.6)} ${Q(-.8, 3.8)} ${Q(-1.4, 3)}" stroke="#f2ece0" stroke-width="${f1(.85 * k)}" fill="none"/>`;
    g += `<circle ${C(0, 8.7)} r="${f1(1.6 * k)}" fill="#cfd93a" ${ink(.4).replace('fill="none"', '')}/><circle ${C(dir * .5, 8.3)} r="${f1(.45 * k)}" fill="#1d1812" stroke="none"/>` + ring(0, 10.7, .45);
  }
  if (kind === 'crank') {
    // hooked by its front treble: the treble's eye hangs on a split ring from the belly hanger; the hard body hangs at an
    // angle below, lip at the top, and the rear treble dangles from the tail
    g += trebleIn() + ring(0, 3.4);
    const B = (a, b) => Q(-dir * .4 + a, 6.2 + b);   // body centre
    g += `<path d="M${B(-1.4, -2.6)} C${B(-2.6, -1)} ${B(-1.6, 3.4)} ${B(.6, 4.8)} C${B(2.4, 5.8)} ${B(3.2, 3.4)} ${B(2.4, 1)} C${B(1.6, -1.6)} ${B(.2, -3.4)} ${B(-1.4, -2.6)}Z" fill="#e2b83a" ${ink(.4).replace('fill="none"', '')}/>`;
    g += `<path d="M${B(-1.4, -.6)} l${f1(2.6 * k)} ${f1(-.4 * k)} M${B(-1.2, 1.2)} l${f1(3.2 * k)} ${f1(-.2 * k)} M${B(-.4, 3)} l${f1(3 * k)} 0" stroke="#3f6a2a" stroke-width="${f1(.6 * k)}"/><circle ${C(-dir * .4 - .4, 5.2)} r="${f1(.5 * k)}" fill="#1d1812" stroke="none"/>`;
    g += `<path d="M${B(-1.2, -2.8)} L${B(-2.2, -5)} L${B(-.2, -3.6)}Z" fill="#e9e4d4" fill-opacity=".85" ${ink(.3).replace('fill="none"', '')}/>`;   // the lip
    g += ring(-dir * .4 + .8, 6.2 + 4.8 + .6, .45) + treble(-dir * .4 + .8, 6.2 + 4.8 + 1.1, -2.2, .8);
  }
  if (kind === 'spoon') {
    // hooked by the treble at its wide end: the spoon hangs below it, wide end up, red and white, with the split ring
    // at its narrow end at the bottom
    g += trebleIn() + ring(0, 3.4);
    g += `<path d="M${Q(0, 3.9)} C${Q(-2.4, 4.6)} ${Q(-2.4, 8.6)} ${Q(0, 11.4)} C${Q(2.4, 8.6)} ${Q(2.4, 4.6)} ${Q(0, 3.9)}Z" fill="#c9442d" ${ink(.4).replace('fill="none"', '')}/>`;
    g += `<path d="M${Q(-.6, 5)} C${Q(-1.5, 6.8)} ${Q(-1.1, 8.8)} ${Q(0, 10.2)}" stroke="#f4efe0" stroke-width="${f1(.9 * k)}" fill="none"/>` + ring(0, 11.9, .5);
  }
  return { front: `<g class="lure">${g}</g>`, back: `<g class="lure-in">${back}</g>` }; }
function board(id, x, y, w, h, img, flip) {
  const r = rng(x * 7 + y), px = x + w / 2;
  const shape = `M${x} ${y + h / 2} C${x} ${y + 2} ${x + 6} ${y} ${x + w * .25} ${y} H${x + w * .75} C${x + w - 6} ${y} ${x + w} ${y + 2} ${x + w} ${y + h / 2} C${x + w} ${y + h - 2} ${x + w - 6} ${y + h} ${x + w * .75} ${y + h} H${x + w * .25} C${x + 6} ${y + h} ${x} ${y + h - 2} ${x} ${y + h / 2}Z`;
  const fn = typeof img === 'function', fw = w * (fn ? .97 : .88), fh = fn ? h * .97 : fw * .49, fx = x + (w - fw) / 2, fy = y + (h - fh) / 2 - 1;
  // where the fish's mouth is, for hanging the lure from in the close-up: the drawn musky's mouth tip (in its 100 x 36
  // box), or the nose end of a pond-fish picture (they face left; flipped ones face right)
  // (a drawn fish notes its own mouth; for a picture, measured: the nose is 16% in from the picture's edge, about halfway down)
  if (typeof img !== 'function') { const ny = id === 'bass' ? .42 : .49; MOUTH[id] = [flip ? fx + fw * .8 : fx + fw * .19, fy + fh * ny, flip ? 1 : -1, fw / 9]; }
  return `<g class="mount" data-a="${id}">
   <path d="${shape}" fill="#5e3a1e" stroke-width=".8" transform="translate(.8 1.2)" opacity=".35" stroke="none"/>
   <path d="${shape}" fill="#7a4b26" stroke-width=".8"/><path d="${hl(r, x + 6, y + h * .3, x + w - 6, y + h * .32, .5)} ${hl(r, x + 5, y + h * .7, x + w - 7, y + h * .68, .5)}" stroke="#5a3519" stroke-width=".4"/>
   ${typeof img === 'function' ? img(fx, fy, fw, fh) : `<image href="${img}" x="${f1(fx)}" y="${f1(fy)}" width="${f1(fw)}" height="${f1(fh)}" ${flip ? `transform="translate(${f1(2 * px)} 0) scale(-1 1)"` : ''}/>`}
   ${plaque(px, y + h + 1.2)}</g>`;
}
// ---- the walleye, smallmouth and rainbow trout, drawn here (crisp at any size, room or close-up) ----
// Each is drawn in a 100 x 38 box facing right (snout at the right, about x 100), in the same hand as the musky: fins
// behind the body, the body in a top-dark/belly-pale wash, its markings clipped to it, then gill plate, mouth and eye.
const SPECIES = {
  walleye: {   // long and round, olive-gold with dark saddles, two dorsals (spiny one with a black spot at its rear), big glassy eye, white tip on the lower tail lobe
    body: 'M14 17 C24 13 40 10 58 9.6 C72 9.4 84 11 92 14 C96 15.6 99 17.6 100 19.6 C98.6 21.6 96 23 92 24.4 C82 27.6 68 29.4 54 29.4 C38 29.2 24 26 14 23Z',
    tail: 'M14.6 17 C11 13.6 6 8.6 1.4 4.4 C2 9 4.4 14.6 8.6 20 C4.4 25.4 2 31 1.4 35.6 C6 31.4 11 26.4 14.6 23Z',
    fins: 'M50 10.2 L51.4 2.6 Q53 4.8 54.6 1.4 Q56.4 4 58.4 1.2 Q60.2 3.8 62.2 1.8 Q64 4.4 66 3 Q67.6 5.4 69.4 5.2 L71 9.8Z M27 13.4 C28.4 7.4 32 5 37.6 5 C41 6 43 8.4 44.4 10.8Z M30 26.4 C31 31 34 33.4 38.4 33.4 C41 31.4 42 29.6 42.4 28.4Z M64 28.8 C64 32.4 66 35 69 35.4 C70 32.6 70 30.4 69.4 28.8Z',
    rays: 'M53 9.8 L53.4 3 M57 9.6 L57.6 2 M61 9.6 L61.4 2.4 M65 9.6 L65.4 3.6 M31 11 L32 6.4 M35 10.4 L36.4 5.4 M39 10.2 L40.4 6',
    pec: 'M79 21 C75 23 71 26.4 69 29.4 C73 29 77 26.4 80 23.6Z',
    grad: [['0', '#423f1e'], ['.3', '#7e7032'], ['.55', '#b49e58'], ['.8', '#e0d4ac'], ['1', '#f2ecdc']], fin: '#a08a4e', finDark: '#4a3a18',
    marks: rr => { let g = ''; for (const bx of [28, 38.6, 49.4, 60, 70.4, 80]) { const w = 3 + rr() * 2; g += `<path d="M${f1(bx - w)} 8 C${f1(bx - w - 1)} 13 ${f1(bx - 1)} ${f1(18 + rr() * 3)} ${f1(bx + .6)} ${f1(20 + rr() * 2)} C${f1(bx + w)} 17 ${f1(bx + w + 1)} 12 ${f1(bx + w)} 8Z" fill="#2a2510" opacity=".42" stroke="none"/>`; }
      for (let k = 0; k < 40; k++) g += `<circle cx="${f1(22 + rr() * 66)}" cy="${f1(12 + rr() * 11)}" r="${f1(.25 + rr() * .3)}" fill="#e8c860" opacity=".5" stroke="none"/>`;
      return g + '<path d="M20 25.4 C40 29.6 66 30 90 24" stroke="#f6f1e2" stroke-width="1.6" opacity=".5"/>'; },
    over: '<path d="M50.6 9.6 C51 6.6 53.4 5.6 55 6.4 C55.4 8 54 9.6 50.6 9.6Z" fill="#14100a" stroke="none"/><path d="M1 35 C2 32.6 3 31 4.4 30 C4.8 31.6 3.4 33.6 1 35Z" fill="#f4efe0" stroke="none"/>',
    finSpots: [[34, 8, 5], [58, 4.4, 6], [8, 12, 5], [8, 26, 5]],
    gill: 'M83 12.2 C87.6 17 87.6 23 82.6 27', mouthLine: 'M100 19.6 C96.6 20.6 93 21 89.4 20.4',
    eye: [92, 15.6, 2.6, '#cfc8a0', '#3a3a2a'], teeth: 'M96 20.6 l.4 1.4 l.5 -1.3 M93.4 20.9 l.4 1.2 l.5 -1.1', mouth: [95.2, 20.8],
  },
  bass: {   // a deep, heavy smallmouth: bronze with faint dark vertical bars, a long jaw back under the eye, red eye, dark streaks back from it
    body: 'M14 16 C24 10 38 5.4 54 5 C66 4.8 78 7.2 86 10.8 C92 13.2 97 16 99.4 19 C98 21.4 95 23.2 91 24.8 C82 28.4 70 32 56 32.4 C40 32.6 26 28 14 23Z',
    tail: 'M14.6 16 C11 12.4 6.4 8.6 2 6.4 C3 11 5.6 15.6 8 19.6 C5.6 23.6 3 28.4 2 33 C6.4 30.4 11 26.6 14.6 23Z',
    fins: 'M80 9 L78.4 2.6 Q76.6 4.2 75 1.2 Q73 3.4 71 .8 Q69 3.2 67 1 Q65 3.4 63 1.6 Q61 4.2 59 2.8 Q57.6 5 56 5.2Z M56 5.2 C51 .4 43 -.6 37 1.2 C32.6 3 30 6 29 9.6Z M30 27.4 C32 33 36 35.4 41 35.4 C44 33.4 45 31.4 45 30Z M70 31 C70 35 72 37.4 75 37.6 C76 35 76 32.4 75 30.6Z',
    rays: 'M60 4.4 L60.6 3 M64 4.2 L65 1.8 M68 4.4 L69.2 1.2 M72 5 L73.6 1.4 M76 6.6 L77.6 2.6 M33 8 L35 3 M38 6.2 L39.6 1.4 M43 5.4 L44 .8 M48 5 L48.6 .6',
    pec: 'M81 20 C77 22 73.6 25 71.4 28.4 C75.6 28 79.4 25.4 82 22.6Z',
    grad: [['0', '#3a2e1a'], ['.3', '#6a5430'], ['.55', '#a2844a'], ['.8', '#d6c494'], ['1', '#eee4c8']], fin: '#8e6c36', finDark: '#3e2c14',
    marks: rr => { let g = ''; for (let bx = 24; bx < 86; bx += 5.6 + rr() * 1.6) g += `<path d="M${f1(bx)} 5 C${f1(bx + 1.6)} 12 ${f1(bx - 1)} 19 ${f1(bx + .6)} ${f1(26 + rr() * 3)}" stroke="#2e2210" stroke-width="${f1(1.8 + rr() * 1.2)}" opacity=".34"/>`;
      return g + '<path d="M20 25 C40 31 64 32 88 25" stroke="#f6efd8" stroke-width="1.6" opacity=".45"/><path d="M22 10.6 C40 6 62 5.6 80 9" stroke="#20180a" stroke-width="2" opacity=".35"/><path d="M89.6 14.6 L82.4 16.6 M90 17 L83 21.4 M90.4 12.4 L84.4 11.6" stroke="#2a1e0e" stroke-width="1.1" opacity=".6"/>'; },
    over: '', finSpots: [[44, 3, 4], [9, 12, 3], [9, 26, 3]],
    gill: 'M84.4 10.6 C89 16 89 23 83.4 28.4', mouthLine: 'M99.4 19 C95 19.6 90 19.8 86.4 18.6',
    eye: [92.4, 13.6, 2.1, '#b8422a', '#120a06'], teeth: '', mouth: [95.3, 19.6],
  },
  trout: {   // a rainbow: green-olive back peppered with black spots (spots on the dorsal and tail too), a pink stripe down the side and a pink cheek, silver belly, the little adipose fin
    body: 'M14 16.6 C24 12.6 40 10 56 9.4 C70 9 82 10.4 90 13 C95 14.6 98.6 17 100 19.4 C98.4 21.8 95 23.4 90 25 C80 28 66 29.8 52 29.6 C36 29.4 24 26.4 14 23Z',
    tail: 'M14.6 16.6 C10.4 13 6 9.6 1.4 7.6 C2.6 12 4.6 16.6 5.6 19.8 C4.6 23 2.6 27.6 1.4 32 C6 30 10.4 26.6 14.6 23Z',
    fins: 'M44 10 C46 4 50 2 54 2 C57 3.6 58 6.6 58.6 9.4Z M26 12.6 C27 9.6 29.8 9 30.8 11.8Z M30 26.6 C31 31 33.6 33.4 37 33.4 C39 31.4 40 29.4 40 28.6Z M58 29.6 C58 33 60 35.4 63 35.6 C64 33 63.6 31 63 29.6Z',
    rays: 'M47 9.6 L48.4 4 M51 9.4 L51.8 2.6 M55 9.4 L55.2 3',
    pec: 'M80 21 C76 23 72 26 70 28.6 C74 28.4 78 26 81 23.4Z',
    grad: [['0', '#3e4a30'], ['.28', '#76845a'], ['.5', '#b8b89a'], ['.72', '#dcdad0'], ['1', '#f4f2ea']], fin: '#a8986a', finDark: '#2a2a1a',
    marks: rr => { let g = '<path d="M14 20 C34 20.8 60 20.8 88 18.6" stroke="#c24e68" stroke-width="6" opacity=".42"/><path d="M16 20 C36 20.6 60 20.6 86 18.8" stroke="#d86a80" stroke-width="2.6" opacity=".4"/>';
      g += '<path d="M82.4 12.4 C87.6 16 88 23 82.6 27 C86.6 26 90 23 91.6 19.4 C90.6 15.6 87 13 82.4 12.4Z" fill="#c24e68" opacity=".5" stroke="none"/>';
      for (let k = 0; k < 70; k++) { const x = 15 + rr() * 72, top = 10 + (x - 15) * .0, y = top + rr() * (x > 70 ? 6 : 10); g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(.35 + rr() * .45)}" fill="#14100a" stroke="none"/>`; }
      return g + '<path d="M20 25.4 C40 29.4 66 29.8 90 24.4" stroke="#fbfaf4" stroke-width="1.6" opacity=".55"/>'; },
    over: (() => { const rr = rng(616); let g = ''; for (let k = 0; k < 30; k++) { const tail = k < 18, x = tail ? 2 + rr() * 11 : 46 + rr() * 11, y = tail ? 9 + rr() * 22 : 3.6 + rr() * 5.4; g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(.3 + rr() * .3)}" fill="#14100a" stroke="none"/>`; }
      return g + '<circle cx="28.4" cy="11" r=".4" fill="#14100a" stroke="none"/><path d="M33.8 33.2 C35.4 33.6 36.6 33.4 37 33.4 M60.4 35.4 C61.6 35.6 62.4 35.6 63 35.6" stroke="#f4f0e2" stroke-width="1.1"/>'; })(),
    finSpots: [],
    gill: 'M83 12.4 C87.6 17 87.6 23 82.6 27', mouthLine: 'M100 19.4 C96.6 20.4 93.4 20.8 90.4 20.2',
    eye: [92.2, 15.8, 2, '#c9c4ae', '#120a06'], teeth: '', mouth: [95.2, 20.6],
  },
};
// the picture function a board takes: fits the fish into the board, facing right (or left with flip), and notes
// where its lower jaw is for the lure in the close-up
const fishArt = (id, flip) => (fx, fy, fw, fh) => { const S = SPECIES[id], s = Math.min(fw / 100, fh / 38), ox = fx + (fw - 100 * s) / 2, oy = fy + (fh - 38 * s) / 2, G = 'fa' + id, rr = rng(id.length * 131 + 7);
  MOUTH[id] = [flip ? ox + (100 - S.mouth[0]) * s : ox + S.mouth[0] * s, oy + S.mouth[1] * s, flip ? -1 : 1, s * 100 / 9.4];
  let finSpots = ''; S.finSpots.forEach(([cx, cy, n]) => { for (let k = 0; k < n; k++) finSpots += `<circle cx="${f1(cx + (rr() - .5) * 7)}" cy="${f1(cy + (rr() - .5) * 4)}" r="${f1(.35 + rr() * .35)}"/>`; });
  const [ex, ey, er, iris, pupil] = S.eye;
  return `<defs><clipPath id="${G}c"><path d="${S.body}"/></clipPath><linearGradient id="${G}g" x1="0" y1="0" x2="0" y2="1">${S.grad.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs>
   <g transform="translate(${f1(flip ? ox + 100 * s : ox)} ${f1(oy)}) scale(${flip ? -s.toFixed(4) : s.toFixed(4)} ${s.toFixed(4)})" stroke-width="${f1(.72 / s)}">
    <g transform="translate(2 2.6)" fill="#0d0603" opacity=".34" stroke="none"><path d="${S.body}"/><path d="${S.tail}"/><path d="${S.fins}"/></g>
    <path d="${S.fins}" fill="${S.fin}"/><path d="${S.tail}" fill="${S.fin}"/><path d="${S.rays}" stroke="${S.finDark}" stroke-width="${f1(.35 / s)}" opacity=".7"/>
    <g fill="${S.finDark}" stroke="none" opacity=".6">${finSpots}</g>
    <path d="${S.body}" fill="url(#${G}g)"/>
    <g clip-path="url(#${G}c)" stroke-linecap="round">${S.marks(rr)}<path d="M18 19.4 C40 18.4 66 17.6 86 16.4" stroke="#2a2614" stroke-width="${f1(.3 / s)}" stroke-dasharray="1 1.6" opacity=".55"/></g>
    ${S.over}
    <path d="${S.pec}" fill="${S.fin}" stroke-width="${f1(.5 / s)}" opacity=".92"/>
    <path d="${S.gill}" stroke-width="${f1(.6 / s)}"/><path d="${S.mouthLine}" stroke-width="${f1(.55 / s)}"/>${S.teeth ? `<path d="${S.teeth}" fill="#efe6cf" stroke-width="${f1(.2 / s)}"/>` : ''}
    <circle cx="${ex}" cy="${ey}" r="${er}" fill="${iris}" stroke-width="${f1(.5 / s)}"/><circle cx="${ex + .1}" cy="${ey + .1}" r="${f1(er * .52)}" fill="${pupil}" stroke="none"/><circle cx="${f1(ex - er * .3)}" cy="${f1(ey - er * .35)}" r="${f1(er * .18)}" fill="#fbf6e6" stroke="none"/>
   </g>`; };
const plaque = (cx, y) => `<rect x="${f1(cx - 9)}" y="${f1(y)}" width="18" height="5" rx=".8" fill="#c9a24c" stroke-width=".5"/><path d="M${f1(cx - 6)} ${f1(y + 1.8)} h12 M${f1(cx - 4.5)} ${f1(y + 3.3)} h9" stroke="#6b5323" stroke-width=".4"/>`;
// a big, heavy tiger musky, drawn here rather than borrowed from the pond: a deep, full belly, a broad head with the
// long duck-bill jaw, dorsal and anal fins set far back by the tail, reddish fins, dark tiger bars down olive sides
// and a pale belly. Drawn in a 100 x 36 box, facing left, then fitted to (x, y, w, h).
// the tiger musky as a skin mount, hung straight on the logs (no board), like a real trophy: a long, powerful body with
// a gentle curve (tail lifted, head raised), facing right, the jaw open on a row of teeth, the fins set far back and
// orange, soft tiger bars over an olive back and a pale belly, a soft shadow on the wall behind. Drawn in a 120 x 44
// box, then scaled to width w at (x, y).
function skinMusky(id, x, y, w) { const s = w / 120, G = 'smk';
  // the jaws hang open: the upper jaw runs out to a point, the lower jaw drops away below it, and between them the mouth
  // is dark, lined top and bottom with sharp teeth (the biggest near the front)
  const body = 'M16 12 C30 12 45 10.4 60 9.6 C78 8.8 92 8.2 102 8.4 C109 8.6 115 8.4 120 9.6 C117 10.8 112 12.6 104.6 16.6 C111 18.4 115.6 20.6 118.8 23.8 C112 25.4 104 29.6 86 32.6 C70 35 52 35.6 38 31.6 C28 28.6 20 23.6 16 20.6Z';
  const mouth = 'M120 9.6 C117 10.8 112 12.6 104.6 16.6 C111 18.4 115.6 20.6 118.8 23.8 C120.6 19 120.8 14 120 9.6Z';
  const tail = 'M16.4 12 C12 9 6 4 1.6 .4 C3.6 6 5.8 11.6 7.4 16.2 C5.8 21 3.8 26.6 2.2 32.4 C7 28.4 12 23.6 16.4 20.6Z';
  const fins = 'M30 11.6 C31 6 33 2 35.4 .6 C40.4 4 43.4 8 45.4 10.8Z M32 29.8 C32.4 34.6 33.6 38 35.6 39.6 C40.4 36.4 43.2 33.4 45.2 31.8Z M58 35 C57.6 38.4 58.4 41.4 60.6 43 C63.4 40.6 64.4 38 64.6 35.2Z M94 27.6 C90.4 30.6 88 34 87.6 37.2 C91.6 36 95 33 97.4 29.4Z';
  // tiger bars: narrow and wavy, often broken into pieces, a little different each one
  const rr = rng(808); let bars = '';
  for (let bx = 21; bx < 97; bx += 4.6 + rr() * 2.2) { let yy = 7 + rr() * 2;
    while (yy < 34) { const L = 4 + rr() * 8, x0 = bx + (yy - 7) * .06, wob = (rr() - .5) * 2.4;
      bars += `<path d="M${f1(x0)} ${f1(yy)} C${f1(x0 + 1.6 + wob)} ${f1(yy + L * .35)} ${f1(x0 - 1 - wob)} ${f1(yy + L * .7)} ${f1(x0 + .6)} ${f1(yy + L)}" stroke-width="${f1((1.4 + rr() * 1.4) / s)}"/>`;
      yy += L + 1 + rr() * 2.6; } }
  let spots = ''; for (let k = 0; k < 16; k++) spots += `<circle cx="${f1(26 + rr() * 62)}" cy="${f1(25 + rr() * 6)}" r="${f1(.5 + rr() * .6)}"/>`;
  let finSpots = ''; [[37, 6, 3], [40, 9, 2], [36, 34, 3], [39, 33, 2], [8, 10, 4], [9, 22, 4], [5, 5, 2], [5, 28, 2], [91, 33, 2], [60.6, 39, 2]].forEach(([cx, cy, n]) => { for (let k = 0; k < n; k++) finSpots += `<circle cx="${f1(cx + (rr() - .5) * 4)}" cy="${f1(cy + (rr() - .5) * 4)}" r="${f1(.45 + rr() * .4)}"/>`; });
  let rays = ''; [[33, 2, 39, 11.4], [37, 2.8, 42, 11], [34, 38.4, 38, 30.6], [38, 37.4, 41.6, 31.4], [6, 5, 13, 13.6], [5, 28, 13, 19.6], [90, 35, 94, 29], [59.6, 41, 61, 35.4]].forEach(([a, b, c, d]) => rays += `M${a} ${b} L${c} ${d} `);
  // teeth: along the underside of the upper jaw (pointing down) and the top of the lower jaw (pointing up)
  let teeth = ''; const tooth = (x0, y0, nx, ny, len) => { const hw = .28 + len * .17, tx = -ny * hw, ty = nx * hw; /* bigger fangs are wider at the base */ teeth += `M${f1(x0 - tx)} ${f1(y0 - ty)} L${f1(x0 + nx * len)} ${f1(y0 + ny * len)} L${f1(x0 + tx)} ${f1(y0 + ty)}Z `; };
  // like a real musky: the upper jaw shows only a few small teeth; the lower jaw carries the fangs, spaced out, big and
  // small mixed, the biggest toward the front, leaning a little back toward the throat
  for (const [t, len] of [[.36, .7], [.56, .9], [.74, .8], [.9, 1.1]]) tooth(104.6 + 15.4 * t, 16.6 - 7 * t + Math.sin(t * Math.PI) * .9, .1, 1, len);
  for (const [t, len] of [[.18, 1], [.3, 1.9], [.42, 1.1], [.54, 2.6], [.65, 1.3], [.77, 3.1], [.88, 1.6], [.95, 2.2]]) tooth(104.6 + 14.2 * t, 16.6 + 7.2 * t - Math.sin(t * Math.PI) * .6, -.22, -1, len);
  MOUTH[id] = [x + 113.2 * s, y + 20.2 * s, 1, s * 9];   // the treble hook goes through the lower jaw
  return `<g class="mount" data-a="${id}">
   <defs><clipPath id="${G}c"><path d="${body}"/></clipPath>
    <linearGradient id="${G}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3e432c"/><stop offset=".3" stop-color="#6c704c"/><stop offset=".55" stop-color="#a19e78"/><stop offset=".78" stop-color="#d4cdb3"/><stop offset="1" stop-color="#ece7d8"/></linearGradient>
    <linearGradient id="${G}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8653a"/><stop offset="1" stop-color="#8e4424"/></linearGradient></defs>
   <g transform="translate(${f1(x)} ${f1(y)}) scale(${s.toFixed(3)})" stroke-width="${f1(.72 / s)}">
    <g transform="translate(3 4)" fill="#0d0603" opacity=".36" stroke="none"><path d="${body}"/><path d="${tail}"/><path d="${fins}"/><path d="${mouth}"/></g>
    <path d="${fins}" fill="url(#${G}f)"/><path d="${tail}" fill="url(#${G}f)"/><path d="${rays}" stroke="#6e341a" stroke-width="${f1(.4 / s)}"/>
    <g fill="#3a2314" stroke="none" opacity=".55">${finSpots}</g>
    <path d="M1.6 .4 C3.6 6 5.8 11.6 7.4 16.2 C5.8 21 3.8 26.6 2.2 32.4" stroke="#5a2412" stroke-width="${f1(1 / s)}"/>
    <path d="${mouth}" fill="#1a110b"/><path d="${teeth}" fill="#ece4cf" stroke="#3a2a1a" stroke-width="${f1(.18 / s)}"/>
    <path d="${body}" fill="url(#${G}g)"/>
    <g clip-path="url(#${G}c)"><g stroke="#2a2c1b" fill="none" opacity=".58">${bars}</g><g fill="#2a2c1b" stroke="none" opacity=".35">${spots}</g>
     <path d="M20 27.4 C40 34.2 66 35 92 28.4" stroke="#f4efe0" stroke-width="${f1(1.3 / s)}" opacity=".4"/><path d="M24 12.6 C46 10.6 74 9.2 100 9.8" stroke="#22261a" stroke-width="${f1(1.6 / s)}" opacity=".35"/>
     <path d="M98 12 C102 13.6 106 13.4 110 11.6 M99 17 C102.6 18.6 105 19.4 107 21 M97.6 22 C100.4 23.6 102.4 25.4 103.4 27.4" stroke="#2a2c1b" stroke-width="${f1(.5 / s)}" opacity=".5"/></g>
    <path d="M120 9.6 C117 10.8 112 12.6 104.6 16.6 C111 18.4 115.6 20.6 118.8 23.8" stroke-width="${f1(.6 / s)}"/>
    <path d="M118.8 23.8 C112.6 24.6 106.6 24 99.6 25.6" stroke="#3a3a26" stroke-width="${f1(.45 / s)}"/>
    <path d="M97.4 10 C101.6 16 101.4 23 96.4 29" stroke-width="${f1(.65 / s)}"/><path d="M94.2 11.4 C97 17 96.8 23 93.8 27.4" stroke="#3a3f28" stroke-width="${f1(.35 / s)}"/>
    <circle cx="105" cy="12.2" r="1.7" fill="#b89a4c"/><circle cx="105.2" cy="12.3" r="1" fill="#120a06" stroke="none"/><circle cx="104.7" cy="11.8" r=".3" fill="#f4efe0" stroke="none"/>
   </g>${plaque(x + w * .52, y + 44 * s + 2)}</g>`; }
let muskyN = 0;
function heavyMusky(x, y, w, h) { const id = 'mk' + (muskyN++), s = Math.min(w / 100, h / 36), ox = x + (w - 100 * s) / 2, oy = y + (h - 36 * s) / 2;
  const body = 'M1 15.6 C5 11.6 13 8.4 24 6.6 C40 3.8 58 3.6 72 6.8 C78 8.4 82 10.6 85 13 L97 3.6 C98.6 9 97 13.4 93.6 16.4 C97 19.4 98.6 23.6 97 29 L85 19.6 C80 24 70 31 56 33 C40 34.6 25 32.4 15 26.4 C9 23 4.4 19.2 1 15.6Z';
  let bars = ''; for (const bx of [30, 36.5, 43, 49.5, 56, 62.5, 69, 75]) bars += `M${bx} 4 C${bx + 2.6} 10 ${bx - 1.4} 16 ${bx + 1.6} 21 C${bx + 2.4} 24 ${bx + 1} 27 ${bx + 1.8} 30 `;
  let scales = ''; for (let k = 0; k < 40; k++) { const sx = 26 + (k * 37 % 54), sy = 9 + (k * 13 % 19); scales += `M${sx} ${sy} q1 .8 2 0 `; }
  return `<defs><clipPath id="${id}"><path d="${body}"/></clipPath>
    <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55602c"/><stop offset=".45" stop-color="#8d9a50"/><stop offset=".72" stop-color="#b9b67a"/><stop offset="1" stop-color="#ece2bd"/></linearGradient></defs>
   <g transform="translate(${f1(ox)} ${f1(oy)}) scale(${s.toFixed(3)})" stroke-width="${f1(.9 / s)}">
    <path d="M64 7 C67 0.4 74 -1 81 1.4 L80 9.6Z" fill="#a8583a"/><path d="M66 29 C70 35.4 76 36 82 31.6 L81 22.6Z" fill="#a8583a"/>
    <path d="${body}" fill="url(#${id}g)"/>
    <g clip-path="url(#${id})"><path d="${bars}" stroke="#2f3a1a" stroke-width="${f1(2.6 / s)}" opacity=".62"/><path d="${scales}" stroke="#3f4a22" stroke-width="${f1(.4 / s)}" opacity=".5"/>
     <path d="M18 25 C36 31.6 58 32.4 82 21" stroke="#f4efd8" stroke-width="${f1(1.6 / s)}" opacity=".45"/><path d="M14 9 C30 4.6 54 3.6 74 6.6" stroke="#2a3214" stroke-width="${f1(1.4 / s)}" opacity=".45"/></g>
    <path d="M85 13 L97 3.6 C98.6 9 97 13.4 93.6 16.4 C97 19.4 98.6 23.6 97 29 L85 19.6Z" fill="#a8583a"/><path d="M87 15 L95 7 M87 18 L95 26 M88 16.4 L96 16.4" stroke="#6e2a18" stroke-width="${f1(.5 / s)}"/>
    <path d="M24 20 C28 24.6 31 27.6 29 29.6 C25.4 28 23 24.6 22.6 21Z" fill="#c06a40"/><path d="M46 32 C48.6 36 53 36.4 54.6 34.4 L52.6 32Z" fill="#c06a40"/>
    <path d="M1.4 15.8 C7 16.6 12.4 16.8 18.6 16.2" stroke-width="${f1(.8 / s)}"/><path d="M2 15.2 C6 13 10 12.4 14 12.6" stroke="#2a3214" stroke-width="${f1(.5 / s)}"/>
    <path d="M22.6 8.6 C26 13.6 26 19 21.6 23.6" stroke-width="${f1(.75 / s)}"/><path d="M19.6 10 C22 13.6 22 18 19.4 21.6" stroke="#3f4a22" stroke-width="${f1(.45 / s)}"/>
    <circle cx="14" cy="11.4" r="1.9" fill="#e8d27a"/><circle cx="14.2" cy="11.5" r="1" fill="#120a06" stroke="none"/><circle cx="13.7" cy="11" r=".35" fill="#fff" stroke="none"/>
   </g>`; }
function deer(id, cx, y) {
  // a big old buck, European mount: a heavy, wide 12-point rack (thick dark beams with gnarly burrs at the base, long
  // tines bleaching to ivory at the tips, a drop tine and a sticker on one side for character), on a real skull (wide
  // brain case, deep eye sockets out at the sides, a long narrow nose with its cavities), hung on a dark walnut shield
  const P = (dx, dy) => `${f1(cx + dx)} ${f1(y + dy)}`;
  const sh = `M${P(-15, -1)} C${P(-6, -3)} ${P(6, -3)} ${P(15, -1)} C${P(16.4, 10)} ${P(13, 23)} ${P(0, 33)} C${P(-13, 23)} ${P(-16.4, 10)} ${P(-15, -1)}Z`;
  const skull = `M${P(-6.6, 3)} C${P(-7, -1)} ${P(7, -1)} ${P(6.6, 3)} C${P(7.8, 6)} ${P(8.4, 9)} ${P(7.2, 11.4)} C${P(5.6, 13)} ${P(4, 14)} ${P(3.2, 16)} C${P(2.8, 20)} ${P(2.6, 24)} ${P(1.8, 27.6)} C${P(1.2, 29.4)} ${P(-1.2, 29.4)} ${P(-1.8, 27.6)} C${P(-2.6, 24)} ${P(-2.8, 20)} ${P(-3.2, 16)} C${P(-4, 14)} ${P(-5.6, 13)} ${P(-7.2, 11.4)} C${P(-8.4, 9)} ${P(-7.8, 6)} ${P(-6.6, 3)}Z`;
  const beam = m => `M${P(m * 4.4, 1.4)} C${P(m * 12, -1)} ${P(m * 21, -4)} ${P(m * 24, -13)} C${P(m * 26, -21)} ${P(m * 22, -29)} ${P(m * 13, -32)}`;
  const tines = m => `M${P(m * 7.4, .2)} C${P(m * 6.8, -5)} ${P(m * 5.8, -8)} ${P(m * 4.6, -11)}
     M${P(m * 13.6, -2.2)} C${P(m * 13.4, -10)} ${P(m * 12.4, -17)} ${P(m * 10.2, -24)}
     M${P(m * 19.6, -5.4)} C${P(m * 19.8, -13)} ${P(m * 19, -21)} ${P(m * 17.4, -29)}
     M${P(m * 23.8, -15)} C${P(m * 26, -21)} ${P(m * 26.6, -26)} ${P(m * 26, -32)}
     M${P(m * 24.8, -20)} C${P(m * 28, -22)} ${P(m * 29.6, -24)} ${P(m * 30.4, -27)}`;
  const extra = `M${P(-22.4, -8.4)} C${P(-24.4, -4)} ${P(-24.6, 0)} ${P(-23, 4)} M${P(16.8, -3.6)} C${P(18.6, -2.4)} ${P(20, -1.4)} ${P(21.6, -1.6)}`;   // drop tine (left), sticker (right)
  const rack = `${beam(1)} ${beam(-1)}`, pts = `${tines(1)} ${tines(-1)} ${extra}`;
  // the tips bleach out: the last stretch of each beam and tine drawn again in ivory
  const tip = (x, yy) => `M${P(x[0], x[1])} L${P(yy[0], yy[1])}`;
  const tips = [[[13.8, -31.6], [13, -32]], [[4.9, -10], [4.6, -11]], [[10.6, -22.6], [10.2, -24]], [[17.7, -27.4], [17.4, -29]], [[26.2, -30.4], [26, -32]], [[30.1, -26], [30.4, -27]]].map(([a, b]) => tip(a, b) + ' ' + tip([-a[0], a[1]], [-b[0], b[1]])).join(' ');
  let burr = ''; for (const m of [1, -1]) for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; burr += `<circle cx="${f1(cx + m * 4.6 + Math.cos(a) * 1.9)}" cy="${f1(y + 1.2 + Math.sin(a) * 1.5)}" r=".75"/>`; }
  return `<g class="mount" data-a="${id}">
   <path d="${sh}" fill="#0d0603" stroke="none" opacity=".4" transform="translate(1 1.6)"/><path d="${sh}" fill="#3e2412" stroke-width=".9"/>
   <path d="M${P(-12.6, 1.4)} C${P(-5, -.4)} ${P(5, -.4)} ${P(12.6, 1.4)} C${P(13.6, 10)} ${P(10.6, 21)} ${P(0, 29.6)} C${P(-10.6, 21)} ${P(-13.6, 10)} ${P(-12.6, 1.4)}Z" stroke="#6e4524" stroke-width=".6"/>
   <g transform="translate(1.2 1.8)" stroke="#0d0603" opacity=".35"><path d="${rack}" stroke-width="3.4"/><path d="${pts}" stroke-width="2.4"/></g>
   <path d="${rack}" stroke="${K}" stroke-width="3.6"/><path d="${pts}" stroke="${K}" stroke-width="2.6"/>
   <path d="${rack}" stroke="#8a7452" stroke-width="2.5"/><path d="${pts}" stroke="#a8946c" stroke-width="1.6"/>
   <path d="${rack}" stroke="#d6c69e" stroke-width=".7" opacity=".7" transform="translate(-.3 -.4)"/><path d="${tips}" stroke="#f2ead4" stroke-width="1.3"/>
   <g fill="#6e5a3c" stroke-width=".35">${burr}</g>
   <path d="${skull}" fill="#ece3cc" stroke-width=".75"/>
   <path d="M${P(-3, 14.4)} C${P(-2.4, 20)} ${P(-1.8, 24)} ${P(-1.2, 27)} M${P(3, 14.4)} C${P(2.4, 20)} ${P(1.8, 24)} ${P(1.2, 27)}" stroke="#b5a582" stroke-width="1.2" opacity=".6"/>
   <path d="M${P(-7.2, 6)} C${P(-5, 5)} ${P(-3.4, 7)} ${P(-3.8, 9.6)} C${P(-4.6, 11.6)} ${P(-7, 11.4)} ${P(-7.8, 9.4)} C${P(-8, 8)} ${P(-7.8, 7)} ${P(-7.2, 6)}Z M${P(7.2, 6)} C${P(5, 5)} ${P(3.4, 7)} ${P(3.8, 9.6)} C${P(4.6, 11.6)} ${P(7, 11.4)} ${P(7.8, 9.4)} C${P(8, 8)} ${P(7.8, 7)} ${P(7.2, 6)}Z" fill="#1a110a" stroke-width=".45"/>
   <path d="M${P(0, 1)} V${P(0, 15).split(' ')[1]} M${P(-5.4, 3)} C${P(-3, 4.4)} ${P(3, 4.4)} ${P(5.4, 3)} M${P(-3.4, 13.6)} C${P(-1.4, 14.6)} ${P(1.4, 14.6)} ${P(3.4, 13.6)}" stroke="#8a7a5c" stroke-width=".35"/>
   <path d="M${P(-1.3, 21)} C${P(-1.8, 23.6)} ${P(-1.4, 26.4)} ${P(-.3, 27.4)} L${P(-.3, 21.6)}Z M${P(1.3, 21)} C${P(1.8, 23.6)} ${P(1.4, 26.4)} ${P(.3, 27.4)} L${P(.3, 21.6)}Z" fill="#2a1c12" stroke="none"/>
   ${plaque(cx, y + 34.5)}</g>`;
}
// ---- two little paintings of the two of them (loose painted takes on two photos: no names, no faces in detail) ----
// Each is painted in a 100 x 68 box, then hung in a dark wooden frame; tap one to see it up close.
// his head, for both paintings (drawn where it sits in the wedding painting; the trail one scales it up): a short full beard round the jaw that joins a moustache round the mouth, a warm smile
// (grin: teeth showing, as on the trail). q thins the lines when it's scaled up.
const hisHead = (grin, q, hair = true) => { const w = v => f1(v * q);
  let s = `<ellipse cx="61.6" cy="18.4" rx="6" ry="7.6" fill="#e6aa88" stroke-width="${w(.6)}"/>`;
  // his hair, after the photos: short on the sides, pushed up and back on top with some volume, swept a little to
  // one side, the forehead showing; strands drawn light and dark so it reads as hair, not a cap
  if (hair) s += `<path d="M55.6 16.4 C55 14 55.2 12 55.6 10.6 L54.6 9.2 L56.6 8.8 L56.2 6.6 L58.4 6.8 L58.8 4.6 L60.8 5.8 L62.2 3.8 L63.6 5.4 L65.6 4.2 L66.2 6 L68.4 5.4 L68 7.6 L69.8 8.4 L68.8 10.2 C69.2 11.6 68.8 13.6 67.8 16.4 C67.6 14.4 67 13 66.2 12.4 C64.8 11.8 63 12.2 61.6 11.8 C60 11.4 58.4 11.8 57.4 12.6 C56.6 13.4 56 14.8 55.6 16.4Z" fill="#7e5434" stroke-width="${w(.5)}"/>`;
  if (hair) s += `<path d="M58 11.6 C58.4 9.2 60.4 7.2 63.4 6.6 M60.6 11.6 C61.2 9.2 63.2 7.6 66.2 7.4 M63.6 12 C64.6 10 66.2 9 68.2 9.4" stroke="#b08452" stroke-width="${w(.45)}"/><path d="M59.2 11.6 C59.8 9.4 61.6 7.8 64.4 7 M62.2 11.8 C63 9.8 64.8 8.4 67.4 8.2 M56.6 12.6 C56.8 10.8 57.6 9.4 59 8.4 M65 11.6 C66 10.4 67.4 10 68.6 10.4 M57.8 11.4 L56.8 9.6" stroke="#5a3820" stroke-width="${w(.4)}"/><path d="M61.4 11.8 C61 12.6 60.6 13.2 60.6 13.8 M63.8 12.1 C64 12.8 64.4 13.2 64.6 13.6" stroke="#7e5434" stroke-width="${w(.45)}"/>`;
  if (hair) s += `<path d="M65.6 12.2 C67.2 12.8 68.2 14.6 67.9 16.6 C67.5 17.6 66.4 17.6 66.2 16.4 C66.2 15 66 13.6 65.6 12.2Z" fill="#7e5434" stroke="none"/><path d="M55.7 15 C55.5 16.4 55.6 17.6 55.9 18.6 M67.7 15 C67.9 16.4 67.8 17.6 67.5 18.6" stroke="#6e4428" stroke-width="${w(.7)}"/>`;
  // the beard: from the sideburns down round the jaw to the chin, open over the cheeks, up to the moustache
  s += `<path d="M55.6 16.6 C55.2 23 57.6 27.9 61.6 27.9 C65.6 27.9 68 23 67.6 16.6 L66.8 17.2 C66.8 20.4 66 22.4 64.4 23 C63.8 22.1 62.7 21.6 61.6 21.6 C60.5 21.6 59.4 22.1 58.8 23 C57.2 22.4 56.4 20.4 56.4 17.2Z" fill="#8a5a36" stroke="none" opacity=".88"/>`;
  s += `<path d="M57 22 l.4 1.2 M58.4 25.4 l.4 .8 M61.6 26.6 v.8 M64.6 25.4 l-.4 .8 M66.2 22 l-.4 1.2" stroke="#5e3a20" stroke-width="${w(.35)}"/>`;
  s += grin ? `<path d="M59.2 23.6 C60.4 26 62.8 26 64 23.6Z" fill="#fbf6ea" stroke="#5a2a1a" stroke-width="${w(.35)}"/>`
            : `<path d="M59.4 23.7 C60.6 25 62.6 25 63.8 23.7 C62.6 24.3 60.6 24.3 59.4 23.7Z" fill="#c07868" stroke="none"/><path d="M59.3 23.6 C60.5 25.2 62.7 25.2 63.9 23.6" stroke="#3a1a10" stroke-width="${w(.35)}"/>`;
  s += `<path d="M58.5 23.4 C59.4 21.9 60.9 21.8 61.6 22.5 C62.3 21.8 63.8 21.9 64.7 23.4 C63.5 23 62.5 23.2 61.6 23.7 C60.7 23.2 59.7 23 58.5 23.4Z" fill="#6e4428" stroke="none"/>`;
  s += `<path d="M57.6 15.6 q1.3 -.7 2.6 0 M62.8 15.6 q1.3 -.7 2.6 0" stroke="#5a3a20" stroke-width="${w(.5)}"/><path d="M58.4 17.8 q1 -.8 2 0 M62.8 17.8 q1 -.8 2 0" stroke="#2a1a12" stroke-width="${w(.5)}"/><path d="M61.9 18.6 q.6 1.8 -.4 2.2" stroke="#b07a5a" stroke-width="${w(.4)}"/>`;
  return s; };const ART = {
  // the wedding day: a warm, dim hall, a lit doorway and black-framed glass doors behind, the red EXIT sign, a stone
  // column on the right; her in a white lace dress with long brown waves, him in a tan suit with an orange flower,
  // both smiling and holding up the signed certificate between them
  wed: { cap: 'Wedding day', art: () => {
    let s = `<rect x="0" y="0" width="100" height="68" fill="#3e2a1a" stroke="none"/>`;
    s += `<rect x="0" y="12" width="18" height="56" fill="#e8cf9c" stroke="none"/><path d="M4 30 h8 v30 h-8Z" fill="#b8a07a" stroke="none" opacity=".7"/><path d="M5 34 C5 30 11 30 11 34 V52 H5Z" fill="#8e7a64" stroke="none" opacity=".6"/>`;
    s += `<rect x="18" y="12" width="32" height="56" fill="#c49a62" stroke="#1d1410" stroke-width="1.6"/><path d="M26 12 V68 M34 12 V68 M42 12 V68 M18 24 H50 M18 36 H50 M18 48 H50" stroke="#1d1410" stroke-width=".9"/>`;
    s += `<circle cx="30" cy="30" r="3" fill="#ffe2a0" stroke="none" opacity=".8"/><path d="M38 40 C40 34 46 34 48 40" stroke="#5a3a20" stroke-width="1.2" opacity=".7"/>`;
    s += `<rect x="14" y="1.4" width="11" height="5" rx=".6" fill="#2a1a12" stroke-width=".5"/><rect x="15.2" y="2.4" width="8.6" height="3" fill="#e8402a" stroke="none"/><circle cx="19.5" cy="4" r="5" fill="#ff5a3a" stroke="none" opacity=".18"/>`;
    s += `<path d="M84 0 H100 V68 H86 Z" fill="#a8885e" stroke-width=".6"/><path d="M80 6 C82 3 98 3 100 4 V12 H82 C80 11 79.6 8 80 6Z" fill="#b8986c" stroke-width=".6"/><path d="M86 24 H100 M86 40 H100 M86 56 H100 M93 12 V24 M90 40 V56" stroke="#6e5638" stroke-width=".5"/>`;
    // her: hair falling behind, the dress, shoulders, face
    s += `<path d="M27 22 C26 13 31 8.6 36.4 8.6 C42 8.6 45.6 13 45 22 C45.6 31 47 40 44.4 47 L28.4 47 C26 40 26.4 31 27 22Z" fill="#5a3820" stroke-width=".6"/>`;
    s += `<path d="M30.4 36 C31 33 33.4 32 36.4 32 C39.4 32 42 33 42.4 36 L41 39 L31.6 39Z" fill="#e4ad8c" stroke-width=".5"/>`;
    s += `<path d="M30 38.6 C31 37.6 41 37.6 42.6 38.6 L47 68 L25 68Z" fill="#f3eee2" stroke-width=".6"/>`;
    let lace = ''; const lr = rng(5150); for (let k = 0; k < 40; k++) lace += `M${f1(27 + lr() * 18)} ${f1(42 + lr() * 25)} l${f1((lr() - .5) * 1.6)} ${f1(.8 + lr())} `;
    s += `<path d="${lace}" stroke="#c9c0ac" stroke-width=".45"/>`;
    s += `<path d="M35 27.4 h2.8 v4.8 h-2.8Z" fill="#e8b493" stroke="none"/><path d="M34.8 31 C35.6 33.2 37.2 33.2 38 31" stroke="#d9b24a" stroke-width=".3"/>`;
    s += `<path d="M31.4 20.4 C31.4 15.6 33.6 14.2 36.4 14.2 C39.2 14.2 41.4 15.6 41.4 20.4 C41.4 24.6 39 28.2 36.4 28.2 C33.8 28.2 31.4 24.6 31.4 20.4Z" fill="#f0c2a2" stroke-width=".55"/>`;
    // her hair: parted to one side, soft volume on top, long waves down past her shoulders
    s += `<path d="M30.4 22 C29.4 14 32.6 10.4 37 10.6 C41.6 10.8 43.6 14.6 42.6 21 C41.6 17 39.6 15.2 37.4 15.2 C35.4 15.6 33.6 16.6 32.4 18.4 C31.6 19.4 31 20.6 30.4 22Z" fill="#5e3a22" stroke-width=".5"/>`;
    s += `<path d="M31.2 18.6 C29.2 22.6 31.6 26 30 30 C29 33 30.6 35.4 29.6 38.6 M41.8 18.6 C43.8 22.6 41.6 26 43.2 30 C44.2 33 42.6 35.4 43.6 38.6" stroke="#5e3a22" stroke-width="2.3"/><path d="M33.4 12.6 C35.6 11.6 38.4 11.6 40.6 13 M30.6 24 C30 27 31.2 29 30.4 32 M42.4 24 C43 27 41.8 29 42.6 32" stroke="#9a6a40" stroke-width=".45"/>`;
    // a soft, pretty face: brows, dark eyes with a flick of lashes, a touch of blush, a closed smile
    s += `<path d="M33 18.6 q1.2 -.7 2.4 -.2 M37.6 18.4 q1.2 -.5 2.4 .2" stroke="#5e3a22" stroke-width=".4"/><ellipse cx="34.3" cy="20.6" rx=".55" ry=".72" fill="#2a1a12" stroke="none"/><ellipse cx="38.5" cy="20.6" rx=".55" ry=".72" fill="#2a1a12" stroke="none"/><path d="M33.6 20.2 l-.5 -.4 M39.2 20.2 l.5 -.4" stroke="#2a1a12" stroke-width=".3"/>`;
    s += `<circle cx="33.6" cy="23.2" r="1.1" fill="#e8907a" stroke="none" opacity=".45"/><circle cx="39.2" cy="23.2" r="1.1" fill="#e8907a" stroke="none" opacity=".45"/><path d="M36.6 21.4 q.4 1.2 -.3 1.6" stroke="#c48a6a" stroke-width=".3"/>`;
    s += `<path d="M34.8 24.7 C35.8 25.9 37.1 25.9 38.1 24.7 C37.1 25.1 35.8 25.1 34.8 24.7Z" fill="#c8606a" stroke="none"/><path d="M34.5 24.6 C35.6 26.1 37.3 26.1 38.4 24.6" stroke="#8a3a3a" stroke-width=".3"/>`;
    // him: jacket, open white collar, the flower, head and hair, short beard
    s += `<path d="M46 68 L47.4 40 C48 33.6 52.6 30.4 58 29.6 L66 29.6 C72 30.4 76.4 33.6 77.6 40 L80 68Z" fill="#cdb48f" stroke-width=".7"/>`;
    s += `<path d="M57 29.8 L61.6 45 L66.4 29.8Z" fill="#f6f2e8" stroke-width=".5"/><path d="M57 29.8 L60 38 L56.4 35Z M66.4 29.8 L63.4 38 L67 35Z" fill="#b89e78" stroke-width=".45"/>`;
    s += `<path d="M70 40 l4 -6" stroke="#6e8a5a" stroke-width=".8"/><circle cx="71" cy="39.6" r="2" fill="#e8763a" stroke-width=".45"/><path d="M70 39.4 q1 -.8 2 0" stroke="#b84a1e" stroke-width=".4"/>`;
    s += `<path d="M59.6 25 h4 v5.4 h-4Z" fill="#e0a283" stroke="none"/>${hisHead(false, 1)}`;
    // the certificate held up between them (blank lines only), and their hands on it
    s += `<g transform="rotate(-3 48 51)"><rect x="37.6" y="41" width="21" height="19" fill="#f8f6ee" stroke-width=".55"/><path d="M41 43.6 h8 M39.6 46.4 h18 M39.6 48.8 h18 M39.6 51.2 h18 M39.6 53.6 h18 M39.6 56.4 h9 M50 57 c1 -1 2 1 3 0 s2 -1 3 0" stroke="#9a948a" stroke-width=".4"/><circle cx="41" cy="51" r="1.1" fill="none" stroke="#9a948a" stroke-width=".35"/></g>`;
    s += `<ellipse cx="38.6" cy="56" rx="2.2" ry="2.8" fill="#ebb896" stroke-width=".45"/><ellipse cx="57.6" cy="45.6" rx="2.6" ry="3" fill="#e6aa88" stroke-width=".45"/><path d="M56.4 46.8 h2" stroke="#d9a63e" stroke-width=".6"/>`;
    return s; } },
  // on the trail: the two of them close up in the sun, him big in the left of the frame with his pack strap, her
  // cheek on his shoulder in a faded cap, a tall pine and a bright lake far below
  trail: { cap: 'On the trail', art: () => {
    let s = `<rect x="0" y="0" width="100" height="68" fill="#b9d4e2" stroke="none"/><circle cx="84" cy="4" r="20" fill="#fff6d8" stroke="none" opacity=".75"/><circle cx="84" cy="4" r="9" fill="#fffdf2" stroke="none" opacity=".8"/>`;
    s += `<path d="M0 26 C18 22 36 25 56 21 C74 18 90 23 100 22 V44 H0Z" fill="#7690a6" stroke="none"/><path d="M0 34 C30 32 60 33 100 31 V68 H0Z" fill="#a9c6d6" stroke="none"/>`;
    s += `<ellipse cx="72" cy="42" rx="20" ry="4" fill="#f6faf8" stroke="none" opacity=".85"/><ellipse cx="80" cy="50" rx="12" ry="2.4" fill="#f6faf8" stroke="none" opacity=".6"/>`;
    s += `<path d="M62 36 C68 33 78 34 86 37 C80 39 70 39 62 36Z" fill="#4e6a44" stroke="none"/>`;
    // a tall white pine, like the one behind them: a thin, slightly crooked trunk, and soft flat sprays of needles
    // held out in uneven tiers (longer on one side, gaps of sky between), each spray dark underneath and sunlit on top
    const pr = rng(7272); let pine = `<path d="M57 68 C57.6 52 57.2 34 58.2 18 C58.6 10 59 5 58.8 0 L59.8 0 C60 6 59.8 12 59.6 18 C59.4 34 60.2 52 60.8 68Z" fill="#3e3226" stroke="none"/>`;
    for (const [y, side, len] of [[2.4, 1, 5], [7, -1, 9], [11, 1, 14], [17.4, 1, 20], [21.6, -1, 7], [28, 1, 23], [33.4, -1, 12], [39, 1, 15], [45.6, -1, 16], [51, 1, 8]]) {
      const tip = 59 + side * len, bend = (pr() - .5) * 2;
      pine += `<path d="M59 ${f1(y + 1.2)} C${f1(59 + side * len * .4)} ${f1(y + .4 + bend)} ${f1(59 + side * len * .7)} ${f1(y + bend)} ${f1(tip)} ${f1(y - .6 + bend)}" stroke="#3e3226" stroke-width=".55"/>`;
      let dark = '', mid = '', light = ''; const n = 3 + Math.round(len / 4);
      for (let i = 0; i <= n; i++) { const t = i / n, x = 59 + side * (len * t - 1.2), yy = y + bend * t + (pr() - .5) * .8, rx = 1.6 + pr() * 1.8 - t * .5, ry = .8 + pr() * .6; if (pr() < .22) continue;
        dark += blob(pr, x, yy + .7, rx, ry) + ' '; mid += blob(pr, x + side * .3, yy, rx * .9, ry * .85) + ' '; if (pr() < .7) light += blob(pr, x + side * .5, yy - .5, rx * .5, ry * .45) + ' '; }
      if (len > 10) { mid += blob(pr, tip, y + bend - 1.4, 1.6, 1) + ' '; light += blob(pr, tip + side * .3, y + bend - 2, .8, .5) + ' '; }
      pine += `<path d="${dark}" fill="#2c4428" stroke="none"/><path d="${mid}" fill="#40603a" stroke="none"/><path d="${light}" fill="#6e8e52" stroke="none" opacity=".85"/>`; }
    s += pine;
    s += `<path d="M86 68 C84 58 90 50 100 48 V68Z" fill="#5e7a46" stroke="none"/><path d="M0 4 C6 2 12 8 10 14 C4 16 0 12 0 4Z" fill="#4e6e3e" stroke="none" opacity=".8"/>`;
    // her, behind his shoulder: dark hair, a faded olive cap, a big smile, her arm round him
    s += `<g transform="translate(-3.6 1.4) rotate(-14 49 46)"><path d="M41 44 C38.6 52 40 62 43 68 L58 68 C60 60 59 50 57.4 44Z" fill="#4a2e1c" stroke-width=".5"/>`;
    s += `<ellipse cx="49.4" cy="46" rx="7.2" ry="8.6" fill="#e6ad8c" stroke-width=".6"/>`;
    s += `<path d="M41.6 41.4 C41 34.6 45 31.2 49.8 31.2 C54.8 31.2 58.2 34.6 57.6 41.4Z" fill="#9c9a78" stroke-width=".6"/><circle cx="49.8" cy="31.4" r=".7" fill="#7e7c5e" stroke-width=".35"/><path d="M45.6 32.6 C44.6 36 44.6 39 45 41 M54 32.6 C55 36 55 39 54.6 41" stroke="#7e7c5e" stroke-width=".4"/>`;
    s += `<path d="M41 41 C45.6 39.6 53.6 39.6 58.4 41 C57 45.6 43 45.6 41 41Z" fill="#84826a" stroke-width=".55"/><path d="M43 41.6 C47 40.8 52 40.8 56.4 41.6" stroke="#b8b494" stroke-width=".45" opacity=".8"/>`;
    s += `<path d="M42.2 44 C41 48 41.6 53 43 56" stroke="#4a2e1c" stroke-width="1.8"/>`;
    s += `<path d="M45.6 46.6 q1.2 -1 2.4 0 M51 46.6 q1.2 -1 2.4 0" stroke="#2a1a12" stroke-width=".55"/><path d="M45.4 50 C47.4 53.4 52 53.4 54 50Z" fill="#fbf6ea" stroke="#7a3a2a" stroke-width=".45"/></g>`;
    s += `<path d="M38 68 C40 62 46 58 54 58 C58 58 60 60 60 63 L60 68Z" fill="#e6ad8c" stroke-width=".55"/>`;
    // him: up close on the left, dark green tee, the red-brown pack strap, short beard, big grin
    s += `<path d="M0 68 V50 C4 45 12 43.4 22 44 C31 44.6 38 47 41 53 L43 68Z" fill="#2e4a3a" stroke-width=".7"/>`;
    s += `<path d="M3 46 C7 52 8 60 6.4 68 M35 46.4 C33 54 33.6 62 35.6 68" stroke="${K}" stroke-width="3.6"/><path d="M3 46 C7 52 8 60 6.4 68 M35 46.4 C33 54 33.6 62 35.6 68" stroke="#a8482a" stroke-width="2.6"/>`;
    s += `<path d="M16 40 h12 v6 h-12Z" fill="#d99674" stroke="none"/><g transform="translate(22 29.8) scale(2.16) translate(-61.6 -18.4)">${hisHead(true, 1 / 2.16, false)}</g>`;
    // his hair up close: short, messy and spiky, the forehead showing under a ragged fringe
    s += `<path d="M9.6 24 C9 20 9.2 17 10 15 L7.6 13.2 L10.8 12.2 L9.8 9.2 L13.4 9.8 L13.4 6.4 L16.6 8.2 L18 4.6 L20.4 7.4 L22.6 3.8 L24.4 7 L27.4 4.4 L28.2 7.8 L31.6 6.2 L31.2 9.6 L34.8 9.4 L33.4 12.2 L36.6 13.6 L34 15 C34.8 17.6 34.8 21 34.4 24 L33.2 19.6 L31.6 17.8 L30.2 18.8 L28.6 16.4 L26.6 17.6 L24.8 15.8 L22.6 17.2 L20.6 15.6 L18.4 17.2 L16.4 16 L14.6 18 L12.6 17.4 L11 20Z" fill="#7e5434" stroke-width=".55"/>`;
    s += `<path d="M13.6 14.6 l-1.4 -4 M17.2 13.6 l.2 -4.6 M20.8 13.2 l1.4 -5 M24.6 13.4 l2 -4.6 M28 13.8 l2.8 -4 M31 15 l3 -2.6" stroke="#b08452" stroke-width=".6"/><path d="M15.4 14.4 l-.6 -3.6 M19 13.6 l.8 -4.2 M22.8 13.4 l1.6 -4.4 M26.4 13.8 l2.2 -3.8 M29.6 14.6 l2.6 -3" stroke="#5a3820" stroke-width=".5"/>`;
    s += `<rect x="0" y="0" width="100" height="68" fill="#fff4d0" stroke="none" opacity=".08"/>`;   // the sun washing over it all
    return s; } },
};
// a painting hung on the logs: a dark wooden frame with a pale mat line, the painting clipped inside it
function painting(id, x, y, w, h) { const b = 1.6, iw = w - b * 2, ih = h - b * 2, s = iw / 100, G = 'pt' + id;
  return `<g class="mount pic" data-a="${id}"><defs><clipPath id="${G}"><rect x="0" y="0" width="100" height="${f1(ih / s)}"/></clipPath></defs>
   <rect x="${f1(x + .6)}" y="${f1(y + 1)}" width="${w}" height="${h}" fill="#0d0603" stroke="none" opacity=".35"/>
   <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#3a2412" stroke-width=".6"/><rect x="${f1(x + .5)}" y="${f1(y + .5)}" width="${f1(w - 1)}" height="${f1(h - 1)}" fill="none" stroke="#6e4524" stroke-width=".4"/>
   <g class="lo" filter="url(#lo)"><g transform="translate(${f1(x + b)} ${f1(y + b)}) scale(${s.toFixed(4)})" stroke-width="${f1(.5 / s)}"><g clip-path="url(#${G})">${ART[id].art()}</g></g></g>
   <rect x="${f1(x + b)}" y="${f1(y + b)}" width="${f1(iw)}" height="${f1(ih)}" fill="none" stroke="#d9c79a" stroke-width=".35"/></g>`; }
function mounts() {
  // sized like the real fish next to each other: the musky (about 50") is the big one, the walleye (about 30") next,
  // then the trout and the smallmouth
  return `<g filter="url(#mix)">` + skinMusky('musky', XL + 1, 16, 84) +
    board('walleye', 147, 21, 58, 21, fishArt('walleye')) +
    board('bass', -20, 68, 44, 17, fishArt('bass')) +
    board('trout', 149, 68, 48, 18, fishArt('trout', true)) +
    deer('deer', 100, 73) + painting('wed', 34.4, 50.4, 19, 14) + painting('trail', 149.4, 49, 19, 14) + '</g>';
}

// ---- the fire: four drawings of the flames, swapped on the app's beat ----
function flames() { let out = '';
  for (let f = 0; f < 4; f++) { const r = rng(300 + f * 17); let g = '';
    const tongue = (x, w, h, c) => { const lean = (r() - .5) * 5, tip = [x + lean, 176 - h];
      return `<path d="M${f1(x - w)} 177 C${f1(x - w)} ${f1(170 - h * .3)} ${f1(tip[0] - w * .6)} ${f1(tip[1] + h * .45)} ${f1(tip[0])} ${f1(tip[1])} C${f1(tip[0] + w * .7)} ${f1(tip[1] + h * .5)} ${f1(x + w)} ${f1(170 - h * .3)} ${f1(x + w)} 177Z" fill="${c}" stroke-width=".55"/>`; };
    [[92, 5, 18], [100, 7, 27], [108, 5.5, 20], [96, 3.6, 12], [104, 4, 15]].forEach(([x, w, h]) => g += tongue(x + (r() - .5) * 2, w, h * (.8 + r() * .4), '#f08a2c'));
    [[94, 3.4, 11], [100, 4.4, 17], [106, 3.4, 12]].forEach(([x, w, h]) => g += tongue(x + (r() - .5) * 1.6, w, h * (.8 + r() * .4), '#ffcc4d'));
    g += tongue(100 + (r() - .5) * 2, 2.4, 8 + r() * 4, '#fff1b8');
    for (let k = 0; k < 3; k++) g += `<circle cx="${f1(90 + r() * 20)}" cy="${f1(142 + r() * 14)}" r=".5" fill="#ffcc4d" stroke="none"/>`;   // sparks
    out += `<g class="flame${f ? '' : ' on'}">${g}</g>`; }
  return out; }


// ---- the page ----
// the plaque close-up and its dark veil live on the body (over the page and the menu), made once
const NAMES = { musky: 'Tiger musky', walleye: 'Walleye', deer: 'Whitetail, European mount', bass: 'Smallmouth bass', trout: 'Rainbow trout' };
const wait = ms => new Promise(r => setTimeout(r, ms));
let plq, veil, page, fireTimer = 0;
// the close-up: the mount itself, zoomed in on a patch of the log wall, with the lure it was caught on hanging from
// its mouth, then its brass plaque big enough to read (a painting: just the painting, with its caption)
async function show(id) { const n = awards({ tasks: cached('tasks.md'), habits: cachedJSON('habits/app.json'), cong: cachedJSON('congregation/app.json'), today: ymd() })[id];
  const a = ACH[id] && { ...ACH[id], num: n ?? ACH[id].num }, P = ART[id], m = page.querySelector(`.mount[data-a="${id}"]`), bb = m.getBBox(), L = lure(id);
  const padX = bb.width * .08, padT = bb.height * .1, padB = L ? bb.height * .3 : bb.height * .1;
  // every close-up shows at least 74 units of wall across, so the mounts all come up at about the same zoom: the lines,
  // ink texture and detail read the same weight on each, and the smaller fish look smaller, as they are (only the big
  // musky needs a wider frame); a painting fills the close-up
  const fw = P ? bb.width * 1.16 : Math.max(bb.width + padX * 2, 74), ex = (fw - bb.width) / 2;
  const vb = [bb.x - ex, bb.y - padT, fw, bb.height + padT + padB].map(v => v.toFixed(1)).join(' ');
  plq.innerHTML = `<div class="zoom"><svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" stroke="${K}" stroke-linecap="round" stroke-linejoin="round" fill="none">
      ${L ? L.back : ''}<g filter="url(#mix)">${P ? m.innerHTML.replace('filter="url(#lo)"', '') : m.innerHTML}</g>${L ? L.front : ''}</svg></div>
    ${P ? `<div class="mt">${P.cap}</div>` : `<div class="brass"><div class="what">${a.what}</div><div class="num">${a.num}</div><div class="sub">${a.sub}</div></div><div class="mt">${NAMES[id]}</div>`}`;
  veil.classList.add('on'); for (const s of ['s1', 's2', 's3']) { plq.className = 'cplq ' + s; await wait(125); } }
async function hide() { for (const s of ['s2', 's1']) { plq.className = 'cplq ' + s; await wait(125); } plq.className = 'cplq'; veil.classList.remove('on'); }

// draw the cabin into el. onBack: go back out to Home.
export function renderCabin(el, { onBack } = {}) {
  if (!plq) { veil = document.createElement('div'); veil.className = 'cveil'; plq = document.createElement('div'); plq.className = 'cplq';
    plq.setAttribute('role', 'dialog'); plq.setAttribute('aria-label', 'Plaque'); document.body.append(veil, plq);
    veil.addEventListener('click', hide); plq.addEventListener('click', hide); }
  // the room and mounts get the app's ink texture (#mix); the fire is left out of it because it moves
  const s = room(), i = s.indexOf('<g id="fire">'), j = s.indexOf('</g>', i) + 4, open = s.indexOf('>', s.indexOf('<svg')) + 1;
  const head = s.slice(0, open) + '<g filter="url(#mix)">' + s.slice(open, i) + '</g>' + s.slice(i, j), rest = '<g filter="url(#mix)">' + s.slice(j) + '</g>';
  // over everything: the dark falling off toward the corners (still), then the fire's warm light, which breathes with
  // the flames every beat (so it sits outside the textured groups)
  const BOX = `x="${XL}" y="${f1(YT)}" width="${XR - XL}" height="${f1(YB - YT)}"`;
  const DARK = `<rect ${BOX} fill="url(#dark)" stroke="none" pointer-events="none"/>`, GLOW = `<rect id="glowR" ${BOX} fill="url(#glow)" stroke="none" opacity=".8" pointer-events="none"/>`;
  el.innerHTML = `<div class="cab"><h1 class="title">The cabin</h1><div class="photo">${head}${rest}${mounts()}${DARK}${GLOW}</svg></div>
    <button type="button" class="back">‹ Back outside</button></div>`;
  page = el.firstElementChild;
  page.querySelector('#fire').innerHTML = flames();
  // the fire on the app's beat (6 a second): next flame drawing, and the glow breathes; stops once the page is gone
  const fl = [...page.querySelectorAll('.flame')], glow = page.querySelector('#glowR'); let fi = 0;
  clearInterval(fireTimer);
  fireTimer = setInterval(() => { if (!page.isConnected) return clearInterval(fireTimer);
    fl[fi].classList.remove('on'); fi = (fi + 1 + (Math.random() < .3 ? 1 : 0)) % fl.length; fl[fi].classList.add('on'); glow.setAttribute('opacity', [.72, .86, .78, .92][fi]); }, 167);
  page.addEventListener('click', e => { const m = e.target.closest('.mount'); if (m) return show(m.dataset.a); if (e.target.closest('.back')) onBack?.(); });
}
