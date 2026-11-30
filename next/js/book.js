// The front cover: when the app opens, it starts on the closed journal (rough, mottled brown leather like the app
// icon, a creased spine, cream saddle stitching around the top, right and bottom, like Jackson's real one) and the
// cover swings open on its spine onto Home. It shows from the very first moment and stays shut until Home is ready
// (picture and fisherman loaded), so nothing pops in late.
// STYLE MOCKUP (2026-11-29): the leather is painted on a canvas at startup so the look can be tuned; once it's settled
// it gets baked into an image like the paper.
// The swing: 8 drawings at 8 a second, slow to lift, quicker through the middle, easing flat. As it lifts, light
// spills onto the page and the cover's shadow sweeps across it. Only finished layers move (no redrawing).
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

  // 1. mottled leather: blotchy darks and lights like watercolor on the icon, warm brown with a little red in places
  const sw = Math.ceil(W / 5), sh = Math.ceil(H / 5), small = document.createElement('canvas'); small.width = sw; small.height = sh;
  const sg = small.getContext('2d'), img = sg.createImageData(sw, sh), n1 = valueNoise(3), n2 = valueNoise(7), n3 = valueNoise(19);
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
    const v = n1(x / 26, y / 26) * .55 + n1(x / 11 + 40, y / 11) * .3 + n1(x / 4.5 + 90, y / 4.5) * .15;   // 0..1 blotches
    const red = n2(x / 30, y / 30), dark = Math.max(0, n3(x / 18, y / 18) - .62) * 2.2;                     // reddish wash, dark stains
    const t = Math.min(1, Math.max(0, (v - .3) / .45));
    let R = 58 + t * 62, G = 34 + t * 34, B = 22 + t * 22;          // dark #3a2216 .. light #784430
    R += (red - .5) * 26; G -= (red - .5) * 6;
    R *= 1 - dark * .35; G *= 1 - dark * .4; B *= 1 - dark * .4;
    const i = (y * sw + x) * 4; img.data[i] = R; img.data[i + 1] = G; img.data[i + 2] = B; img.data[i + 3] = 255; }
  sg.putImageData(img, 0, 0);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(small, 0, 0, CW, CH);
  g.scale(dpr, dpr);

  // 2. rough grain: a fine speckle over everything (soft light), plus pores
  const tile = document.createElement('canvas'); tile.width = tile.height = 96; const tg = tile.getContext('2d'), ti = tg.createImageData(96, 96);
  for (let i = 0; i < ti.data.length; i += 4) { const v = 128 + (r() - .5) * 150; ti.data[i] = ti.data[i + 1] = ti.data[i + 2] = v; ti.data[i + 3] = 255; }
  tg.putImageData(ti, 0, 0);
  g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .5; g.fillStyle = g.createPattern(tile, 'repeat'); g.fillRect(0, 0, W, H); g.restore();
  g.fillStyle = 'rgba(20,9,4,.35)'; for (let i = 0; i < W * H / 260; i++) { g.fillRect(r() * W, r() * H, .8, .8); }

  // 3. wear: light scuffs and fine scratches, a few darker creases
  g.lineCap = 'round';
  for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H, a = r() * Math.PI, L = 6 + r() * 30;
    g.strokeStyle = `rgba(235,200,165,${(.05 + r() * .12).toFixed(2)})`; g.lineWidth = .5 + r() * .9;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * .5 + (r() - .5) * 6, y + Math.sin(a) * L * .5 + (r() - .5) * 6, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  for (let i = 0; i < 14; i++) { const x = r() * W, y = r() * H, a = r() * Math.PI, L = 20 + r() * 50;
    g.strokeStyle = 'rgba(18,8,4,.22)'; g.lineWidth = .8 + r() * .8;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * .5 + (r() - .5) * 10, y + Math.sin(a) * L * .5 + (r() - .5) * 10, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }

  // 4. light and shade: a soft dull shine, darker toward the edges, the spine darker still with a crease
  let gr = g.createRadialGradient(W * .32, H * .56, 0, W * .32, H * .56, W * .7);
  gr.addColorStop(0, 'rgba(255,220,190,.12)'); gr.addColorStop(1, 'rgba(255,220,190,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  gr = g.createRadialGradient(W * .5, H * .5, Math.min(W, H) * .45, W * .5, H * .5, Math.hypot(W, H) * .6);
  gr.addColorStop(0, 'rgba(14,6,3,0)'); gr.addColorStop(1, 'rgba(14,6,3,.55)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  gr = g.createLinearGradient(0, 0, 34, 0); gr.addColorStop(0, 'rgba(12,5,2,.7)'); gr.addColorStop(1, 'rgba(12,5,2,0)'); g.fillStyle = gr; g.fillRect(0, 0, 34, H);
  const crease = (x, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= H; y += 24) g.lineTo(x + (r() - .5) * 1.2, y); g.stroke(); };
  crease(23, 'rgba(10,4,2,.55)', 1.6); crease(25, 'rgba(225,185,150,.10)', 1.2);

  // 5. stitching: short slanted cream stitches set into the leather (a groove, a shadow under each, a hole between)
  const m = Math.round(Math.min(W, H) * .05), rad = 26, x0 = 34, x1 = W - m, y0 = m, y1 = H - m, pts = [];
  const seg = (ax, ay, bx, by) => { const L = Math.hypot(bx - ax, by - ay); for (let s = 0; s < L; s += 1) pts.push([ax + (bx - ax) * s / L, ay + (by - ay) * s / L]); };
  const arc = (cx, cy, a0, a1) => { const n = Math.ceil(rad * Math.abs(a1 - a0)); for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]); } };
  seg(x0, y0, x1 - rad, y0); arc(x1 - rad, y0 + rad, -Math.PI / 2, 0); seg(x1, y0 + rad, x1, y1 - rad); arc(x1 - rad, y1 - rad, 0, Math.PI / 2); seg(x1 - rad, y1, x0, y1);
  g.strokeStyle = 'rgba(12,5,2,.35)'; g.lineWidth = 3.2; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();   // the groove
  const ST = 7.5, GAP = 4.2;
  for (let s = 0; s + ST < pts.length; s += Math.round(ST + GAP)) {
    const [ax, ay] = pts[s], [bx, by] = pts[Math.min(pts.length - 1, s + Math.round(ST))], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const sl = 1.6, j = (r() - .5) * .8;   // each stitch leans a little (saddle stitch), and sits a hair off the line
    const sx = ax - nx * sl + nx * j, sy = ay - ny * sl + ny * j, ex = bx + nx * sl + nx * j, ey = by + ny * sl + ny * j;
    g.fillStyle = 'rgba(8,3,1,.7)'; g.beginPath(); g.arc(ax - dx / L * 2, ay - dy / L * 2, .9, 0, 7); g.fill();          // the hole
    g.strokeStyle = 'rgba(10,4,2,.55)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(sx + .6, sy + 1.1); g.lineTo(ex + .6, ey + 1.1); g.stroke();   // shadow
    g.strokeStyle = `rgb(${222 + (r() * 14 | 0)},${204 + (r() * 12 | 0)},${166 + (r() * 12 | 0)})`; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo((sx + ex) / 2 + nx * .5, (sy + ey) / 2 + ny * .5, ex, ey); g.stroke(); }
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
