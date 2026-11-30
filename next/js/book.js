// The front cover: when the app opens, it starts on the closed journal (rough, mottled brown leather like the app
// icon, rough cream stitching all the way round, the JH in dark ink) and the
// cover swings open on its spine onto Home. It shows from the very first moment and stays shut until Home is ready
// (picture and fisherman loaded), so nothing pops in late.
// STYLE MOCKUP (2026-11-29): the leather is painted on a canvas at startup so the look can be tuned; once it's settled
// it gets baked into an image like the paper.
// The swing: 8 drawings at 8 a second, slow to lift, quicker through the middle, easing flat. As it lifts, light
// spills onto the page and the cover's shadow sweeps across it. Only finished layers move (no redrawing).
import { JH_PATH } from './jh.js';
const TURN = 125, ANGLES = [5, 13, 26, 43, 60, 74, 84, 90];

// ---- painting the leather ----
function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function valueNoise(seed) { const r = rng(seed), P = new Float32Array(256 * 256); for (let i = 0; i < P.length; i++) P[i] = r();
  const g = (x, y) => P[(y & 255) * 256 + (x & 255)], sm = t => t * t * (3 - 2 * t);
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi);
    const a = g(xi, yi), b = g(xi + 1, yi), c = g(xi, yi + 1), d = g(xi + 1, yi + 1); return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf; }; }

function paintCover(cv, W, H) {
  const dpr = Math.min(2, devicePixelRatio || 1), CW = Math.round(W * dpr), CH = Math.round(H * dpr);
  cv.width = CW; cv.height = CH; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const g = cv.getContext('2d'), r = rng(11);

  // 1. mottled leather like the icon: red-brown lights, deep brown mids and near-black stains with an olive cast,
  //    in soft painterly blotches
  const sw = Math.ceil(W / 4), sh = Math.ceil(H / 4), small = document.createElement('canvas'); small.width = sw; small.height = sh;
  const sg = small.getContext('2d'), img = sg.createImageData(sw, sh), n1 = valueNoise(3), n2 = valueNoise(7), n3 = valueNoise(19);
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
    const v = n1(x / 30, y / 30) * .5 + n1(x / 13 + 40, y / 13) * .32 + n1(x / 5 + 90, y / 5) * .18;    // 0..1 blotches
    const red = n2(x / 34, y / 34), dark = Math.max(0, n3(x / 20, y / 20) - .55) * 2.2;                   // reddish wash, dark stains
    const t = Math.min(1, Math.max(0, (v - .28) / .44)), e = t * t * (3 - 2 * t);
    let R = 42 + e * 84, G = 26 + e * 44, B = 17 + e * 28;          // near-black brown #2a1a11 .. red-brown #7e462d
    R += (red - .5) * 26; G -= (red - .5) * 4;
    const k = Math.min(1, dark); R += (36 - R) * k * .75; G += (34 - G) * k * .7; B += (22 - B) * k * .7;   // olive-black stains
    const i = (y * sw + x) * 4; img.data[i] = R; img.data[i + 1] = G; img.data[i + 2] = B; img.data[i + 3] = 255; }
  sg.putImageData(img, 0, 0);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(small, 0, 0, CW, CH);
  g.scale(dpr, dpr);

  // 2. rough grain: a fine speckle over everything (soft light), plus pores
  const tile = document.createElement('canvas'); tile.width = tile.height = 96; const tg = tile.getContext('2d'), ti = tg.createImageData(96, 96);
  for (let i = 0; i < ti.data.length; i += 4) { const v = 128 + (r() - .5) * 160; ti.data[i] = ti.data[i + 1] = ti.data[i + 2] = v; ti.data[i + 3] = 255; }
  tg.putImageData(ti, 0, 0);
  g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .55; g.fillStyle = g.createPattern(tile, 'repeat'); g.fillRect(0, 0, W, H); g.restore();
  g.fillStyle = 'rgba(16,8,4,.35)'; for (let i = 0; i < W * H / 240; i++) { g.fillRect(r() * W, r() * H, .8, .8); }

  // 3. wear: light scuffs and fine scratches, a few darker creases
  g.lineCap = 'round';
  for (let i = 0; i < 50; i++) { const x = r() * W, y = r() * H, a = r() * Math.PI, L = 6 + r() * 26;
    g.strokeStyle = `rgba(235,195,160,${(.04 + r() * .10).toFixed(2)})`; g.lineWidth = .5 + r() * .8;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * .5 + (r() - .5) * 6, y + Math.sin(a) * L * .5 + (r() - .5) * 6, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  for (let i = 0; i < 10; i++) { const x = r() * W, y = r() * H, a = r() * Math.PI, L = 20 + r() * 50;
    g.strokeStyle = 'rgba(16,8,4,.22)'; g.lineWidth = .8 + r() * .8;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * .5 + (r() - .5) * 10, y + Math.sin(a) * L * .5 + (r() - .5) * 10, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }

  // 4. light and shade: a dull shine, and the edges darken into a band outside the stitching like the icon's
  let gr = g.createRadialGradient(W * .35, H * .5, 0, W * .35, H * .5, W * .75);
  gr.addColorStop(0, 'rgba(255,215,185,.10)'); gr.addColorStop(1, 'rgba(255,215,185,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const m = Math.round(Math.min(W, H) * .065), rad = 34;
  const band = (w, a) => { g.strokeStyle = `rgba(14,7,3,${a})`; g.lineWidth = w; g.beginPath(); g.roundRect(0, 0, W, H, rad + m); g.stroke(); };
  band(m * 2.4, .16); band(m * 1.7, .18); band(m * 1.1, .22);
  gr = g.createRadialGradient(W * .5, H * .5, Math.min(W, H) * .5, W * .5, H * .5, Math.hypot(W, H) * .62);
  gr.addColorStop(0, 'rgba(14,7,3,0)'); gr.addColorStop(1, 'rgba(14,7,3,.45)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);

  // 5. the JH, in dark ink like the icon: the same strokes as Jackson's own writing, gone over a few times so the
  //    edges are rough
  const jh = new Path2D(JH_PATH), s = W * .64 / 410, jx = W / 2 - 745 * s, jy = H * .42 - 1006 * s;
  g.save(); g.translate(jx, jy); g.scale(s, s); g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 6; i++) { g.save(); g.translate((r() - .5) * 5, (r() - .5) * 5); g.strokeStyle = `rgba(20,11,6,${i ? .3 : .85})`; g.lineWidth = 13 + r() * 6; g.stroke(jh); g.restore(); }
  g.translate(3, -3); g.strokeStyle = 'rgba(20,11,6,.6)'; g.lineWidth = 11; g.stroke(jh);
  g.restore();

  // 6. stitching like the icon: thick rough cream dashes running along a rounded line all the way round
  const pts = [], x0 = m, x1 = W - m, y0 = m, y1 = H - m;
  const seg = (ax, ay, bx, by) => { const L = Math.hypot(bx - ax, by - ay); for (let t = 0; t < L; t += 1) pts.push([ax + (bx - ax) * t / L, ay + (by - ay) * t / L]); };
  const arc = (cx, cy, a0) => { const n = Math.ceil(rad * Math.PI / 2); for (let i = 0; i < n; i++) { const a = a0 + Math.PI / 2 * i / n; pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]); } };
  seg(x0 + rad, y0, x1 - rad, y0); arc(x1 - rad, y0 + rad, -Math.PI / 2); seg(x1, y0 + rad, x1, y1 - rad); arc(x1 - rad, y1 - rad, 0);
  seg(x1 - rad, y1, x0 + rad, y1); arc(x0 + rad, y1 - rad, Math.PI / 2); seg(x0, y1 - rad, x0, y0 + rad); arc(x0 + rad, y0 + rad, Math.PI);
  const ST = 9, GAP = 5.5;
  for (let p = 0; p + ST < pts.length; p += Math.round(ST + GAP + (r() - .5) * 1.5)) {
    const len = ST + (r() - .5) * 2, [ax, ay] = pts[p], [bx, by] = pts[Math.min(pts.length - 1, p + Math.round(len))];
    const tw = (r() - .5) * .25, cx = (ax + bx) / 2, cy = (ay + by) / 2, dx = (bx - ax) / 2, dy = (by - ay) / 2;   // a slight twist
    const sx = cx - dx * Math.cos(tw) + dy * Math.sin(tw), sy = cy - dy * Math.cos(tw) - dx * Math.sin(tw), ex = cx + dx * Math.cos(tw) - dy * Math.sin(tw), ey = cy + dy * Math.cos(tw) + dx * Math.sin(tw);
    g.strokeStyle = 'rgba(10,5,2,.5)'; g.lineWidth = 3.8; g.beginPath(); g.moveTo(sx + .7, sy + 1.2); g.lineTo(ex + .7, ey + 1.2); g.stroke();   // shadow
    const c = `${214 + (r() * 16 | 0)},${196 + (r() * 14 | 0)},${158 + (r() * 14 | 0)}`;
    for (let k = 0; k < 3; k++) { const j1 = (r() - .5) * .9, j2 = (r() - .5) * .9;
      g.strokeStyle = `rgba(${c},${k ? .55 : .9})`; g.lineWidth = 2.4 + r() * 1.2; g.beginPath(); g.moveTo(sx + j1, sy + j2); g.lineTo(ex + j2, ey + j1); g.stroke(); } }
}

export function initBook() {
  const book = document.getElementById('book'); if (!book) return { open: () => Promise.resolve() };
  // under the cover: the page starts in its shade, and a shadow that sweeps across as the cover lifts
  const light = document.createElement('div'); light.className = 'book-light';
  const shadow = document.createElement('div'); shadow.className = 'book-shadow';
  book.before(light, shadow);
  const skin = document.createElement('canvas'); skin.className = 'book-skin'; book.prepend(skin);
  const draw = () => paintCover(skin, innerWidth, book.offsetHeight || innerHeight);
  draw(); addEventListener('resize', draw);
  let opened = false;
  return {
    // swing the cover open (once), then take it all away
    open: () => new Promise(done => { if (opened) return done(); opened = true; removeEventListener('resize', draw);
      const shade = book.querySelector('.book-shade'), W = innerWidth; let i = -1;
      const step = () => {
        if (i >= ANGLES.length) { book.remove(); light.remove(); shadow.remove(); return done(); }
        if (i >= 0) { const a = ANGLES[i], k = a / 90;
          book.style.transform = `perspective(1100px) rotateY(${-a}deg)`;
          shade.style.opacity = (k * .72).toFixed(2);                                    // the cover darkens as it turns away
          light.style.opacity = (.85 * (1 - k) * (1 - k)).toFixed(2);                        // light spills onto the page
          const edge = Math.max(0, book.getBoundingClientRect().right);                  // the cover's edge, as seen
          shadow.style.transform = `translateX(${edge.toFixed(0)}px)`; shadow.style.width = (W * .45).toFixed(0) + 'px';
          shadow.style.opacity = (Math.sin(k * Math.PI) * (1 - k * .5)).toFixed(2); }
        i++; setTimeout(step, i === 0 ? TURN * 2 : TURN); };
      step(); }),
  };
}
