// The painted sprites (ve-core/art/*.webp): loading them, washing them in the colour of the hour, and moving them.
// f = where the feet are, t = the rod's tip (or the fist, in "hold"), both in the sprite's own pixels.
import { canvas, css, tint } from './paint.js';
export const GUY_ART = {
  fly: { rest: { f: [389, 562], t: [1, 16] }, cast: { f: [190, 576], t: [392, 1] }, fight: { f: [355, 563], t: [0, 25] }, hold: { f: [237, 557], t: [18, 62] } },
  vest: { rest: { f: [389, 562], t: [1, 14] }, cast: { f: [180, 576], t: [367, 1] }, fight: { f: [362, 564], t: [1, 26] }, hold: { f: [237, 558], t: [18, 64] } },
  redneck: { rest: { f: [395, 563], t: [1, 10] }, cast: { f: [190, 576], t: [383, 1] }, fight: { f: [360, 570], t: [0, 26] }, hold: { f: [255, 565], t: [18, 72] } },
  vexilar: { rest: { f: [130, 443], t: [364, 198] }, cast: { f: [130, 488], t: [337, 1] }, fight: { f: [140, 446], t: [423, 132] }, hold: { f: [130, 448], t: [328, 62] } } };
// the other two winter fishermen sit in the same poses
GUY_ART.ice = GUY_ART.trapper = GUY_ART.vexilar;
const DIR = new URL('./art/', import.meta.url), raw = {}, done = {};
export const load = name => raw[name] ??= new Promise(ok => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = new URL(name + '.webp', DIR).href; });
export const url = name => new URL(name + '.webp', DIR).href;
// a sprite in the light of the hour: multiplied by the air's colour, with a rim of sun or moon on one side
const MOOD = { midday: { amb: null, rim: '#fff6d8', a: .3, dx: 2 }, sunset: { amb: '#ffc9ac', rim: '#ffcf86', a: .72, dx: 2.4 }, night: { amb: '#6f82c4', rim: '#cfe0ff', a: .6, dx: -2.4 } };
export async function sprite(name, time = 'midday') { const key = name + '|' + time; if (key in done) return done[key]; const im = await load(name); if (!im) return done[key] = null; const m = MOOD[time], w = im.naturalWidth, h = im.naturalHeight, c = canvas(w, h), g = c.getContext('2d'); g.drawImage(im, 0, 0); if (m.amb) tint(c, m.amb, .92);
  const e = canvas(w, h), x = e.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'destination-out'; x.drawImage(im, m.dx, 3); x.globalCompositeOperation = 'source-in'; x.fillStyle = css(m.rim, m.a); x.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-atop'; g.drawImage(e, 0, 0); return done[key] = c; }
export const ready = (name, time) => done[name + '|' + time] || null;
export const sprites = (names, time) => Promise.all(names.map(n => sprite(n, time)));
// a fish drawn in slices so its whole body bends as it swims. (x, y) = its middle, w = nose to tail, nose to the left
export function swim(g, sp, x, y, w, { flip = 1, rot = 0, wag = 0, alpha = 1, bend = 1 } = {}) { const k = w / sp.width, n = 22, sw = sp.width / n, amp = sp.width * .055 * bend; g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(rot); g.scale(k * flip, k); g.translate(-sp.width / 2, -sp.height / 2); for (let i = 0; i < n; i++) { const t = i / n, o = Math.sin(wag - t * 3) * Math.pow(t, 1.7) * amp; g.drawImage(sp, i * sw, 0, sw, sp.height, i * sw, o, sw + .7, sp.height); } g.restore(); }
