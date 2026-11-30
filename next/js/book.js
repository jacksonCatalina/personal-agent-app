// The front cover: when the app opens, it starts on the closed journal (rough, mottled brown leather like the app
// icon, cream saddle stitching along the top, right and bottom like the real book) and the cover bends open onto
// Home, the way the menu's page turns: the top-right corner lifts and folds back along a crease that sweeps left,
// showing the inside of the cover (the yellow card) on the part that's turned over, with the same ink edge, pen
// hatching and soft shadow as the page turn.
// It shows from the very first moment and stays shut until Home is ready (picture and fisherman loaded), so nothing
// pops in late. The leather is baked into assets/cover-front.jpg (tools/bake-cover.ps1).
// 9 drawings at 8 a second (like the Calendar's page turns), slow to lift and easing off. Only clip-paths and a
// transform change per drawing; the images are never redrawn.
const TURN = 125, STEPS = [.05, .12, .21, .32, .45, .59, .73, .87, 1];

const clipPoly = (poly, keep) => { const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ka = keep(a), kb = keep(b);
    if (ka) out.push(a); if (ka !== kb) { const fa = keep.f(a), fb = keep.f(b), t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out; };
const pts = p => p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
const poly = p => 'polygon(' + (p.length ? p : [[0, 0], [0, 0], [0, 0]]).map(q => q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px').join(',') + ')';
// the hand-drawn wobble on the ink edge (same as the page turn)
const nz = (x, y, sd) => Math.sin(x * .11 + y * .07 + sd) * .6 + Math.sin(x * .031 - y * .045 + sd * 1.7) * .9 + Math.sin(x * .27 + y * .19 + sd * 2.3) * .25;
const wob = (p, sd, amp) => { const out = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, n = Math.max(1, Math.ceil(L / 9)), ux = -dy / L, uy = dx / L;
    for (let j = 0; j < n; j++) { const t = j / n, x = a[0] + dx * t, y = a[1] + dy * t, o = j ? nz(x, y, sd) * amp : 0; out.push([x + ux * o, y + uy * o]); } } return out; };

export function initBook() {
  const book = document.getElementById('book'); if (!book) return { open: () => Promise.resolve() };
  // the pieces: the page in the cover's shade, the shadow the turned part throws, the turned part (inside of the
  // cover) and its ink edge and hatching
  const light = document.createElement('div'); light.className = 'book-light';
  const shadows = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); shadows.setAttribute('class', 'book-svg'); shadows.style.zIndex = 101;
  shadows.innerHTML = '<g fill="#1d1208"><polygon opacity=".07"/><polygon opacity=".07"/><polygon opacity=".08"/></g>';
  const flap = document.createElement('div'); flap.className = 'book-flap';
  const ink = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ink.setAttribute('class', 'book-svg'); ink.style.zIndex = 103;
  ink.innerHTML = '<defs><clipPath id="bk-clip"><polygon/></clipPath></defs><g clip-path="url(#bk-clip)"><path stroke="#5a4526" stroke-width="1" stroke-linecap="round" fill="none" opacity=".45"/></g>' +
    '<g fill="none" stroke="#1d1812" stroke-linecap="round" stroke-linejoin="round"><polygon stroke-width=".7" opacity=".35"/><polygon stroke-width="1.5"/></g>';
  book.before(light); book.after(shadows, flap, ink);
  // the cover keeps the size it had on the first frame for the second or so it's up (the screen height settling, or
  // Safari's bars moving, would otherwise stretch the picture)
  const W0 = innerWidth, H0 = book.offsetHeight || innerHeight;
  [book, light, shadows, flap, ink].forEach(el => { el.style.width = W0 + 'px'; el.style.height = H0 + 'px'; });
  const [sh1, sh2, sh3] = shadows.querySelectorAll('polygon'), clipP = ink.querySelector('clipPath polygon'), hatch = ink.querySelector('path'), [edge2, edge] = ink.querySelectorAll('g:last-child polygon');

  // turn the cover by k (0 shut .. 1 folded off the left edge)
  function fold(k) {
    const W = W0, H = H0, C = [W, 0];
    const P = [W - k * 2.1 * W, H * .3 * k * (1 - k)];                       // where the top-right corner is now
    const vx = P[0] - C[0], vy = P[1] - C[1], len = Math.hypot(vx, vy), nx = vx / len, ny = vy / len, M = [(C[0] + P[0]) / 2, (C[1] + P[1]) / 2], md = M[0] * nx + M[1] * ny;
    const f = X => X[0] * nx + X[1] * ny - md, rect = [[0, 0], [W, 0], [W, H], [0, H]];
    const keepFront = X => f(X) >= 0; keepFront.f = f; const keepFlap = X => f(X) < 0; keepFlap.f = X => -f(X);
    const fr = clipPoly(rect, keepFront), fl = clipPoly(rect, keepFlap);
    const a = 1 - 2 * nx * nx, b = -2 * nx * ny, d = 1 - 2 * ny * ny, e = 2 * md * nx, g = 2 * md * ny;
    const mir = fl.map(([x, y]) => [a * x + b * y + e, b * x + d * y + g]);
    book.style.clipPath = poly(fr);
    flap.style.display = 'block'; flap.style.transform = `matrix(${a},${b},${b},${d},${e},${g})`; flap.style.clipPath = poly(fl);
    [[-2, 3, sh1], [-4, 6, sh2], [-8, 11, sh3]].forEach(([ox, oy, el]) => el.setAttribute('points', pts(mir.map(([x, y]) => [x + ox, y + oy]))));
    edge.setAttribute('points', pts(wob(mir, 0, 1.3))); edge2.setAttribute('points', pts(wob(mir.map(([x, y]) => [x - 1.4, y + 1.1]), 4, 1.6)));
    clipP.setAttribute('points', pts(mir));
    // pen hatching along the crease on the turned part, short uneven strokes
    const tx = -ny, ty = nx, reach = Math.hypot(W, H); let h = '', s = 0;
    for (let q = -reach; q < reach; q += 3.5 + ((s % 7) * .6)) { s = (s * 9301 + 49297) % 233280; const r = s / 233280;
      const x0 = M[0] + tx * q, y0 = M[1] + ty * q, L = 5 + r * r * 22, lean = (r - .5) * 6 + 3;
      h += `M${x0.toFixed(1)} ${y0.toFixed(1)} l${(nx * L + tx * lean).toFixed(1)} ${(ny * L + ty * lean).toFixed(1)} `; }
    hatch.setAttribute('d', h);
    light.style.opacity = (.8 * (1 - k) * (1 - k)).toFixed(2);              // light spills onto the page as it opens
  }

  let opened = false;
  return {
    open: () => new Promise(done => { if (opened) return done(); opened = true; let i = -1;
      const step = () => {
        if (i >= STEPS.length) { [light, shadows, flap, ink, book].forEach(el => el.remove()); return done(); }
        if (i === 0) { document.documentElement.classList.remove('cover-up'); document.querySelector('meta[name="theme-color"]').content = '#ebdfbf'; }   // the page's colours again as it lifts
        if (i >= 0) fold(STEPS[i]);
        i++; setTimeout(step, i === 0 ? TURN * 2 : TURN); };   // a beat shut, then it bends open
      step(); }),
  };
}
