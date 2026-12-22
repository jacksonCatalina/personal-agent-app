// A small painting kit (canvas), used two ways: tools/violet/ bakes the big backgrounds with it once, and the apps use it
// live for the small things that move (fish, flowers, the fishermen). Everything is seeded, so it paints the same each time.
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const hashText = t => [...t].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7) >>> 0;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rgb = c => { if (Array.isArray(c)) return c; if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
export const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
export const css = (c, a = 1) => { c = rgb(c); return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; };
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// a gradient by stops [[at, colour]...]
export const ramp = stops => { const S = stops.map(([p, c]) => [p, rgb(c)]); return t => { if (t <= S[0][0]) return S[0][1]; for (let i = 1; i < S.length; i++) if (t <= S[i][0]) return mix(S[i - 1][1], S[i][1], (t - S[i - 1][0]) / (S[i][0] - S[i - 1][0])); return S.at(-1)[1]; }; };

// ---- noise ----
export function noise(seed) { const r = rng(seed), P = new Float32Array(65536); for (let i = 0; i < 65536; i++) P[i] = r();
  const n = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), g = (a, b) => P[((a & 255) << 8) | (b & 255)];
    return lerp(lerp(g(xi, yi), g(xi + 1, yi), u), lerp(g(xi, yi + 1), g(xi + 1, yi + 1), u), v); };
  n.fbm = (x, y, o = 4) => { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += a * n(x, y); t += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= .5; } return s / t; };
  n.ridge = (x, y, o = 5) => { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += a * (1 - Math.abs(n(x, y) * 2 - 1)); t += a; x = x * 2.03 + 5.3; y = y * 2.03 + 3.1; a *= .5; } return s / t; };
  return n; }
// paint every pixel of a box: fn(x, y) → [r, g, b, a 0..1] or null; laid over what's there
export function pixels(ctx, x0, y0, w, h, fn) { x0 |= 0; y0 |= 0; w |= 0; h |= 0; const im = ctx.getImageData(x0, y0, w, h), d = im.data;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const c = fn(x + x0, y + y0); if (!c) continue; const a = c[3] ?? 1; if (a <= 0) continue; const b = d[i + 3] / 255, o = a + b * (1 - a);
    for (let k = 0; k < 3; k++) d[i + k] = (c[k] * a + d[i + k] * b * (1 - a)) / o; d[i + 3] = o * 255; }
  ctx.putImageData(im, x0, y0); }

// ---- sky things ----
// big summer clouds: heaps of balls, each pixel lit by the ball it's on, edges broken up with noise
export function cloud(ctx, { x, y, w, h, seed, lit, mid, shade, sun = [-.5, -.75], alpha = 1, puffs = 90, soft = 1 }) {
  const r = rng(seed), N = noise(seed + 5), B = [];
  for (let i = 0; i < puffs; i++) { const u = r(), px = (u - .5) * w, env = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u - .5) * 2, 1.7)), .8) * (.55 + .45 * N(u * 5, 3)), t = Math.pow(r(), .75), rad = h * lerp(.26, .09, t) * (.7 + r() * .6) * (.55 + env * .6);
    B.push([x + px, y - env * h * t * .95 - rad * .2, rad, r() * rad]); }
  B.sort((a, b) => a[1] - b[1]);
  const x0 = Math.max(0, Math.floor(x - w * .62)), x1 = Math.min(ctx.canvas.width, Math.ceil(x + w * .62)), y0 = Math.max(0, Math.floor(y - h * 1.35)), y1 = Math.min(ctx.canvas.height, Math.ceil(y + h * .3)), W = x1 - x0, H = y1 - y0; if (W < 2 || H < 2) return;
  const Z = new Float32Array(W * H).fill(-1e9), L = new Float32Array(W * H), A = new Float32Array(W * H), sl = Math.hypot(sun[0], sun[1], .55), S = [sun[0] / sl, sun[1] / sl, .55 / sl], f = 1 / Math.max(16, h * .13);
  const DX = new Float32Array(W * H), DY = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const X = i + x0, Y = j + y0; DX[j * W + i] = (N.fbm(X * f, Y * f, 4) - .5) * h * .2 * soft; DY[j * W + i] = (N.fbm(X * f + 40, Y * f + 9, 4) - .5) * h * .2 * soft; }
  for (const [bx, by, br, bz] of B) { const R = br * 1.25, m = h * .12; for (let j = Math.max(0, (by - R - m - y0) | 0); j < Math.min(H, by + R + m - y0); j++) for (let i = Math.max(0, (bx - R - m - x0) | 0); i < Math.min(W, bx + R + m - x0); i++) { const k = j * W + i, dx = (i + x0 + DX[k] - bx) / br, dy = (j + y0 + DY[k] - by) / br, q = dx * dx + dy * dy; if (q >= 1) continue;
      const nz = Math.sqrt(1 - q), z = bz + nz * br, a = smooth(0, .16, 1 - q); if (a > A[k]) A[k] = a; if (z > Z[k]) { Z[k] = z; L[k] = dx * S[0] + dy * S[1] + nz * S[2]; } } }
  const cl = rgb(lit), cm = rgb(mid), cs = rgb(shade);
  pixels(ctx, x0, y0, W, H, (X, Y) => { const k = (Y - y0) * W + X - x0; if (A[k] <= 0) return null; const t = clamp((Y - (y - h)) / (h * 1.12)), g = N.fbm(X * f * 1.6, Y * f * 1.6, 3) - .5;
    const v = L[k] * .62 + .5 - t * .52 + g * .34, c = v > .5 ? mix(cm, cl, smooth(.5, .82, v)) : mix(cs, cm, smooth(.12, .5, v)); return [c[0], c[1], c[2], A[k] * alpha * (1 - smooth(.78, 1.1, t))]; }); }
export function stars(ctx, { x = 0, y = 0, w, h, n, seed, max = 1.6, milky = false }) { const r = rng(seed), N = noise(seed);
  if (milky) pixels(ctx, x, y, w, h, (X, Y) => { const u = (X - x) / w, v = (Y - y) / h, d = v - (.9 - u * .85) + (N.fbm(u * 3, v * 3) - .5) * .18, b = Math.exp(-d * d * 42), k = b * (.25 + .75 * N.fbm(u * 9, v * 9, 5)) * (1 - .6 * smooth(.45, .62, N.fbm(u * 6 + 9, v * 7, 4)) * b); return [178, 176, 232, k * .5]; });
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const X = x + r() * w, Y = y + Math.pow(r(), 1.15) * h, b = Math.pow(r(), 6), s = .5 + b * max, c = r() < .2 ? [255, 218, 190] : r() < .5 ? [190, 208, 255] : [255, 255, 255];
    ctx.fillStyle = css(c, .35 + b * .65); ctx.beginPath(); ctx.arc(X, Y, s, 0, 7); ctx.fill();
    if (b > .45) { glow(ctx, X, Y, s * 9, c, .35 * b); ctx.strokeStyle = css(c, .4 * b); ctx.lineWidth = .8; const L = s * 7; ctx.beginPath(); ctx.moveTo(X - L, Y); ctx.lineTo(X + L, Y); ctx.moveTo(X, Y - L); ctx.lineTo(X, Y + L); ctx.stroke(); } }
  ctx.restore(); }
export function glow(ctx, x, y, r, c, a = 1, mode = 'lighter') { ctx.save(); if (mode) ctx.globalCompositeOperation = mode; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, css(c, a)); g.addColorStop(.35, css(c, a * .42)); g.addColorStop(.7, css(c, a * .1)); g.addColorStop(1, css(c, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }

// ---- land ----
// a mountain range: ridged noise lit from one side, snow up high, haze toward the foot
export function range(ctx, { x0 = 0, x1, base, top, seed, scale = .0032, lit, shade, snow, snowShade, haze, hazeAmt = .8, snowAt = .5, foot }) { const N = noise(seed), H = {}; const hAt = x => H[x] ??= base - (base - top) * Math.pow(N.ridge(x * scale, 2.2, 5), 1.7) * (.72 + .4 * N(x * scale * .5, 8));
  pixels(ctx, x0, top - 40, x1 - x0, foot - top + 40, (x, y) => { const h = hAt(x); if (y < h - .5) return null; const e = clamp(y - h + .5), d = (y - h) / (base - top), xs = x + (N.fbm(x * .02, y * .02) - .5) * 60;
    const s = N.ridge(xs * scale * 2.4 + y * .0016, y * scale * 1.1, 5) - N.ridge(xs * scale * 2.4 + .035 + y * .0016, y * scale * 1.1, 5), slope = hAt(Math.min(x1, Math.round(x + 5))) - hAt(Math.max(x0, Math.round(x - 5)));
    const v = clamp(.5 + s * 5.5 + slope * .012 * (1 - d)), sn = smooth(.0, .08, snowAt - (y - top) / (base - top) - (N.fbm(x * .03, y * .012, 4) - .5) * .5 + (v - .5) * .12);
    let c = mix(shade, lit, smooth(.25, .8, v)); c = mix(c, mix(snowShade, snow, smooth(.3, .66, v)), sn); c = mix(c, haze, clamp(hazeAmt * Math.pow(clamp((y - top) / (foot - top)), 1.2) + .1)); return [c[0], c[1], c[2], e]; }); }
// strokes of grass over a band (yAt(x) = where the ground starts)
export function grass(ctx, { x0 = 0, x1, yAt, y1, seed, n, cols, len = [6, 20], lean = .25, wide = 1.5, a = .9 }) { const r = rng(seed), N = noise(seed), C = cols.map(rgb), pts = [];
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), t = Math.pow(r(), .85), ya = yAt(x); pts.push([x, lerp(ya, y1, t), t]); } pts.sort((p, q) => p[1] - q[1]); ctx.save(); ctx.lineCap = 'round';
  for (const [x, y, t] of pts) { const g = clamp(N.fbm(x * .009, y * .02, 3) * 1.5 - .25 + (r() - .5) * .35), i = Math.min(C.length - 1.001, g * (C.length - 1)), c = mix(C[i | 0], C[(i | 0) + 1], i % 1), L = lerp(len[0], len[1], t) * (.6 + r() * .8), k = (lean + (r() - .5) * .7) * L;
    ctx.strokeStyle = css(c, a); ctx.lineWidth = wide * (.5 + t) * (.7 + r() * .6); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + k * .2, y - L * .6, x + k, y - L); ctx.stroke(); }
  ctx.restore(); }
// a mass of leaves: dabs in clumps, dark behind, light where the sun lands
export function leaves(ctx, { x, y, rx, ry, seed, dark, mid, light, n = 420, dab = 5, sun = [-.6, -.8], gap = .08 }) { const r = rng(seed), clumps = Array.from({ length: 13 }, () => { const a = r() * 6.283, d = Math.sqrt(r()) * .72; return [Math.cos(a) * d, Math.sin(a) * d, .28 + r() * .24]; }); ctx.save();
  const put = (c, X, Y, s, al, rot) => { ctx.fillStyle = css(c, al); ctx.beginPath(); ctx.ellipse(x + X * rx, y + Y * ry, s, s * .55, rot, 0, 7); ctx.fill(); };
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < n * [.8, 1, .75][pass]; i++) { const [cx, cy, cr] = clumps[r() * 13 | 0], a = r() * 6.283, d = Math.sqrt(r()) * cr * 1.15, X = cx + Math.cos(a) * d, Y = cy + Math.sin(a) * d; if (r() < gap) continue; const l = (Math.cos(a) * sun[0] + Math.sin(a) * sun[1]) * (d / cr) * .55 + (X * sun[0] + Y * sun[1]) * .35;
      if (pass === 1 && l < -.22) continue; if (pass === 2 && l < .16 + r() * .2) continue; const c = pass === 0 ? mix(dark, mid, r() * .35) : pass === 1 ? mix(dark, mid, .55 + r() * .5) : mix(mid, light, .45 + r() * .6); put(c, X, Y, dab * (.55 + r() * .9), pass === 0 ? .95 : .85, r() * 3.14); }
  ctx.restore(); }
export function trunk(ctx, x, y, h, w, dark, light, seed = 1, lean = 0) { const r = rng(seed), g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, css(light)); g.addColorStop(.45, css(mix(light, dark, .6))); g.addColorStop(1, css(dark)); ctx.save(); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w * .75, y); ctx.quadraticCurveTo(x - w * .4, y - h * .3, x - w * .3 + lean, y - h); ctx.lineTo(x + w * .3 + lean, y - h); ctx.quadraticCurveTo(x + w * .4, y - h * .3, x + w * .8, y); ctx.fill();
  ctx.strokeStyle = css(dark, .5); ctx.lineWidth = Math.max(.6, w * .08); for (let i = 0; i < 5; i++) { const u = (r() - .5) * w * .8; ctx.beginPath(); ctx.moveTo(x + u, y - r() * h * .3); ctx.lineTo(x + u * .6 + lean * .6, y - h * (.5 + r() * .4)); ctx.stroke(); } ctx.restore(); }
// a fir: tiers of drooping needle strokes, snow on top if asked
export function fir(ctx, { x, y, h, w, seed, dark, mid, light, snow, snowShade }) { const r = rng(seed); trunk(ctx, x, y, h * .2, w * .07, mix(dark, '#2a1a20', .5), mix(mid, '#7a5a50', .6), seed); ctx.save(); ctx.lineCap = 'round'; const tiers = Math.max(7, Math.round(h / 9));
  for (let i = 0; i < tiers; i++) { const t = i / (tiers - 1), yy = y - h * .1 - (1 - t) * 0 - h * .9 * t, half = w * .5 * Math.pow(1 - t, .85) * (.86 + r() * .28) + w * .015, n = Math.max(6, Math.round(half * 1.1)), droop = h * .055;
    for (let k = 0; k < n; k++) { const u = (k + r()) / n * 2 - 1, X = x + u * half, Y = yy + Math.abs(u) * droop + r() * h * .03, L = h * .05 * (.6 + r() * .7), v = -u * .42 + .45 + (r() - .5) * .5, c = v > .62 ? mix(mid, light, (v - .62) * 1.8) : mix(dark, mid, clamp(v * 1.5)); ctx.strokeStyle = css(c, .95); ctx.lineWidth = Math.max(1, h * .014) * (.7 + r() * .7); ctx.beginPath(); ctx.moveTo(X - u * L * .4, Y - L * .3); ctx.quadraticCurveTo(X + u * L * .25, Y, X + u * L * .75, Y + L * .55); ctx.stroke();
      if (snow && r() < .62) { ctx.strokeStyle = css(u < .1 ? snow : snowShade, .95); ctx.lineWidth = Math.max(1.2, h * .017); ctx.beginPath(); ctx.moveTo(X - u * L * .3, Y - L * .42); ctx.lineTo(X + u * L * .4, Y - L * .06); ctx.stroke(); } } }
  ctx.restore(); }

// ---- finishing ----
export function bloom(cv, amt = .35, r = 26, cut = 150) { const w = cv.width >> 1, h = cv.height >> 1, b = canvas(w, h), g = b.getContext('2d'); g.drawImage(cv, 0, 0, w, h); const im = g.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const l = (d[i] * .3 + d[i + 1] * .55 + d[i + 2] * .15 - cut) / (255 - cut), k = clamp(l); d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; } g.putImageData(im, 0, 0);
  const c = cv.getContext('2d'); c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = amt; c.filter = `blur(${r}px)`; c.drawImage(b, 0, 0, cv.width, cv.height); c.globalAlpha = amt * .6; c.filter = `blur(${r * .35}px)`; c.drawImage(b, 0, 0, cv.width, cv.height); c.restore(); }
export function grain(cv, amt = 5, seed = 9) { const c = cv.getContext('2d'), im = c.getImageData(0, 0, cv.width, cv.height), d = im.data, r = rng(seed); for (let i = 0; i < d.length; i += 4) { const n = (r() - .5) * amt; d[i] += n; d[i + 1] += n; d[i + 2] += n; } c.putImageData(im, 0, 0); }
// light along the edge of anything already drawn on its own layer: the anime rim light
export function rim(layer, dx, dy, c, a = .9, blur = 0) { const w = layer.width, h = layer.height, m = canvas(w, h), g = m.getContext('2d'); g.drawImage(layer, 0, 0); g.globalCompositeOperation = 'destination-out'; g.drawImage(layer, dx, dy); g.globalCompositeOperation = 'source-in'; g.fillStyle = css(c, a); g.fillRect(0, 0, w, h); const x = layer.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; if (blur) x.filter = `blur(${blur}px)`; x.drawImage(m, 0, 0); x.restore(); }
// tint a layer (multiply, keeping its shape)
export function tint(layer, c, a = 1) { const x = layer.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); const k = canvas(layer.width, layer.height); k.getContext('2d').drawImage(layer, 0, 0); x.globalCompositeOperation = 'multiply'; x.globalAlpha = a; x.fillStyle = css(c); x.fillRect(0, 0, layer.width, layer.height); x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.drawImage(k, 0, 0); x.restore(); }
export const poly = (ctx, p, fill, stroke, lw = 1) => { ctx.beginPath(); p.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } };
