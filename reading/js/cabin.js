// The cabin: an Easter egg behind the house in Home's painting (tap the house to go in). A firelit log room with the two
// dogs asleep in their chairs and pictures of the two of them on the wall, all in the same anime style (no photos in
// the app). Tap a frame to see it up close. Only the fire and its light move. The numbers are real (js/awards.js).
import { awards } from './awards.js';
import { list } from './store.js';
import { cached, cachedJSON, ymd } from './data.js';
import { every } from '../../ve-core/beat.js';
import { canvas, glow } from '../../ve-core/paint.js';
import { calm } from './live.js';
import { lip, follow, rise } from './vista.js';
// where each frame's picture sits in the painting: x, y, width, height (parts of the whole)
const FRAMES = { wedding: [.0333, .1551, .2069, .0949], trail: [.7523, .1551, .2105, .0949], pup: [.0253, .2888, .0911, .0527], meadow: [.1534, .2888, .0839, .0527], lake: [.7574, .2888, .0897, .0532], beagle: [.8854, .2882, .0839, .055] };
// the dogs' backs, which rise and fall as they breathe
const BREATH = [[.035, .622, .2, .078], [.79, .622, .2, .078]];
const DRAWN = ['wedding', 'trail', 'pup', 'beagle'], PLAIN = { wedding: 'Wedding day', trail: 'On the trail', pup: 'Asleep on the blanket', beagle: 'Nap time', meadow: 'The old oak', lake: 'The mountains' };
const LINES = [['musky', 'To-dos finished', "X'd out since day one"], ['walleye', 'Longest habit streak', 'days in a row'], ['bass', 'Weeks without missing', 'weeks of daily Bible reading'], ['trout', 'Date nights', 'and counting'], ['deer', 'LDC days so far', 'days on Local Design/Construction']];
const lifetime = () => awards({ tasks: cached('tasks.md'), habits: cachedJSON('habits/app.json'), cong: { ldc: list('ldc').map(l => ({ ...l, accepted: l.status === 'accepted' })) }, today: ymd() });

// ---- up close ----
let veil, card; const wait = ms => new Promise(r => setTimeout(r, ms));
async function show(html) { card.innerHTML = html; veil.classList.add('on'); for (const s of ['s1', 's2', 's3']) { card.className = 'cplq ' + s; await wait(100); } }
async function hide() { for (const s of ['s2', 's1']) { card.className = 'cplq ' + s; await wait(100); } card.className = 'cplq'; veil.classList.remove('on'); }
const box = ([x, y, w, h]) => `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%`;

export function renderCabin(el, { onBack, again = false } = {}) {
  if (!card) { veil = document.createElement('div'); veil.className = 'cveil'; card = document.createElement('div'); card.className = 'cplq'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Up close'); document.body.append(veil, card); veil.addEventListener('click', hide); card.addEventListener('click', hide); }
  const N = lifetime();
  el.innerHTML = `<div class="cab"><figure class="vista v-cabin"><div class="deep"><div class="lay" style="--lag:.3"><div class="up"><div class="room"><img src="../nature/assets/cabin.webp" width="1400" height="1750" alt="A firelit log cabin with two dogs asleep in the chairs">
    ${Object.entries(FRAMES).map(([k, b]) => `<button type="button" class="frame" data-pic="${k}" style="${box(b)}" aria-label="${PLAIN[k]}"></button>`).join('')}<button type="button" class="frame bare" data-deer style="${box([.36, .015, .27, .27])}" aria-label="LDC days so far"></button>${BREATH.map(([x, y, w, h]) => `<i class="breath" style="${box([x, y, w, h])};background-size:${100 / w}% ${100 / h}%;background-position:${x / (1 - w) * 100}% ${y / (1 - h) * 100}%"></i>`).join('')}<canvas width="585" height="731" aria-hidden="true"></canvas><div class="room-glow"></div></div></div></div></div>${lip}</figure><h1 class="title">The cabin</h1>
    <dl class="tally">${LINES.map(([k, t]) => `<div data-tally="${k}"><dt>${t}</dt><dd>${N[k] ?? '—'}</dd></div>`).join('')}</dl><button type="button" class="back">‹ Back to the library</button></div>`;
  const page = el.firstElementChild, fig = page.querySelector('.vista'); follow(fig); if (!again) rise(fig, 100);
  page.addEventListener('click', e => { const f = e.target.closest('[data-pic]'); if (e.target.closest('.back')) return onBack?.(); if (e.target.closest('[data-deer]')) return show(`<div class="brass"><div class="what">LDC days so far</div><div class="num">${N.deer ?? '—'}</div><div class="sub">days on Local Design/Construction</div></div><div class="mt">Whitetail, European mount</div>`); if (!f) return;
    const k = f.dataset.pic, own = DRAWN.includes(k), [x, y, w, h] = FRAMES[k]; show(`<div class="big-pic">${own ? `<img src="../nature/assets/pic-${k}.webp" alt="">` : `<div class="crop" style="aspect-ratio:${(w * 1400) / (h * 1750)};background-image:url(../nature/assets/cabin.webp);background-size:${100 / w}% auto;background-position:${x / (1 - w) * 100}% ${y / (1 - h) * 100}%"></div>`}</div><div class="mt">${PLAIN[k]}</div>`); });
  // the fire: tongues of light rising and fading, a few embers, the candles, and the room's glow breathing with them
  const cv = page.querySelector('canvas'), g = cv.getContext('2d'), gl = page.querySelector('.room-glow'), dogs = [...page.querySelectorAll('.breath')], dot = (c, r = 40) => { const k = canvas(r * 2, r * 2); glow(k.getContext('2d'), r, r, r, c, 1, null); return k; }, D = [dot('#ff6a1f'), dot('#ffa838'), dot('#ffe48a')], P = Array.from({ length: 96 }, (_, i) => ({ t: i / 96, s: Math.random() })), S = Array.from({ length: 10 }, () => ({ t: Math.random(), x: Math.random() })); let T = 0;
  const draw = dt => { T += dt; g.clearRect(0, 0, 585, 731); g.save(); g.globalCompositeOperation = 'lighter';
    for (const p of P) { p.t += dt * (.7 + p.s * .6); if (p.t > 1) { p.t = 0; p.s = Math.random(); } const u = (p.s * 7.3 % 1 - .5) * 2, x = 291 + u * 54 * (1 - p.t * .55) + Math.sin(T * 3.1 + p.s * 9) * 9 * p.t, h = (62 + (p.s * 13.7 % 1) * 46) * (1 - Math.abs(u) * .62), y = 446 - p.t * h, r = (1 - p.t) * 10 + 2.4, k = p.t < .3 ? D[2] : p.t < .62 ? D[1] : D[0]; g.globalAlpha = Math.sin(Math.min(1, p.t * 4) * 1.57) * (1 - p.t) * .13; g.drawImage(k, x - r, y - r * 2.2, r * 2, r * 4.4); }
    for (const s of S) { s.t += dt * .45; if (s.t > 1) { s.t = 0; s.x = Math.random(); } const x = 262 + s.x * 58 + Math.sin(T * 2 + s.x * 20) * 9 * s.t, y = 436 - s.t * 80; g.globalAlpha = (1 - s.t) * .8; g.drawImage(D[1], x - 2.2, y - 2.2, 4.4, 4.4); }
    for (const [x, y] of [[196, 208], [377, 208]]) { const r = 15 + Math.sin(T * 9 + x) * 2; g.globalAlpha = .5; g.drawImage(D[1], x - r, y - r, r * 2, r * 2); } g.restore(); g.globalAlpha = 1; dogs.forEach((d, i) => { d.style.transform = `scaleY(${(1 + (.5 + .5 * Math.sin(T * (i ? 1.7 : 2.1) + i * 2)) * .035).toFixed(4)})`; }); gl.style.opacity = (.6 + Math.sin(T * 7.3) * .07 + Math.sin(T * 13.1) * .05 + Math.sin(T * 3.7) * .08).toFixed(3); };
  draw(.4); if (!calm) every(cv, draw);
}
