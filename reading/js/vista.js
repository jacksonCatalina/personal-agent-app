// The big scenes at the top of every page. Each painting is cut into layers (sky, distance, near ground) with plants, snow,
// beach grass or books growing up in front of it from behind the page's torn edge. When a page opens the layers stand up one
// behind another; as the page scrolls, far things fall behind slower than near ones. Movement of its own never passes 20
// drawings a second; the layers follow the scroll itself, so they stay locked to the page under your thumb.
import { stairs } from '../../ve-core/beat.js';
import { calm, livePlate } from './live.js';
import { fitKind } from './fitness.js';
const A = 'assets/';
// lag: how much each layer falls behind the page (0 = moves with it). drop: how far the front row sits below the edge.
export const NOOK = { base: 'nook', lag: [.34, .13, .04], alt: 'Reading in the window seat with the dogs asleep', mood: 'indoor', motes: 1 };
export const calVista = m => { const s = m < 2 || m === 11 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn'; return { base: 'garden-' + s, last: 'garden-room', lag: [.4, .06], grow: { winter: 'front-winter', autumn: 'front-autumn' }[s] || 'front-plants', alt: `The garden through the library window in ${s}`, mood: 'midday', outside: { winter: 'snow', spring: 'petal', summer: 'petal', autumn: 'leaf' }[s] }; };
const hour = (d = new Date()) => { const h = d.getHours() + d.getMinutes() / 60; return h < 6 || h >= 20.5 ? 'night' : h < 8 || h >= 17.5 ? 'sunset' : 'midday'; }, season = (m = new Date().getMonth()) => m < 2 || m === 11 ? 'winter' : 'summer';
export const VISTAS = {
  todos: () => ({ base: 'chair', lag: [.3, .08], alt: 'Reading in the green armchair, dogs asleep', mood: 'indoor', motes: 1 }),
  theo: () => ({ base: 'glass', lag: [.27, .15, .05], alt: 'A glass garden room full of plants and books', mood: 'indoor', motes: 1 }),
  money: () => ({ base: 'desk', lag: [.36, .14, .06], alt: 'The writing desk by lamplight', mood: 'indoor' }),
  habits: () => ({ base: 'shelf', lag: [.26, .06], alt: 'Shelves of houseplants', mood: 'indoor', motes: 1 }),
  // Workouts is outside, playing fetch; Diet is the kitchen end of the garden room
  fit: () => fitKind() === 'workout' ? ({ base: 'fetch', lag: [.27, .13, .05], alt: 'Playing fetch by the lake while the beagle sniffs the grass', mood: 'midday', drift: 'petal' }) : ({ base: 'fit', lag: [.27, .13, .05], alt: 'A yoga mat in the garden room, and two dogs ready to play', mood: 'indoor', motes: 1 }),
  // the cabin by the lake, in today's season and hour. Tap the house to go in.
  settings: () => { const s = season(), t = hour(); return { base: `home-${s}-${t}`, from: '../wild/assets/', lag: [.46, .34, .12], front: `front-${s}${t === 'midday' ? '' : '-' + t}`, drop: s === 'winter' ? 26 : 34, alt: 'The cabin by the lake', mood: t, drift: s === 'winter' ? 'snow' : 'petal', herd: s === 'winter' ? [{ n: 'buck', x: 730, y: 742, k: .44 }] : [{ n: 'buck', x: 930, y: 756, k: .42, p: 1 }, { n: 'doe', x: 752, y: 772, k: .45, p: 0 }, { n: 'fawn', x: 850, y: 784, k: .35, p: 2 }] }; } };
// the page's torn edge, lying over the foot of the scene (drawn once, the same every time)
const TEAR = (() => { let s = 11, d = 'M0 90V11'; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let x = 0; x <= 390; x += 5) d += `L${x} ${(10 + Math.sin(x * .021) * 4 + Math.sin(x * .07 + 2) * 1.8 + (r() - .5) * 2.6).toFixed(1)}`; return d + 'V90Z'; })();
export const lip = `<svg class="tear" viewBox="0 0 390 20" preserveAspectRatio="none" aria-hidden="true"><path d="${TEAR}" fill="#5a2f4a" opacity=".16" transform="translate(0 -5)"/><path d="${TEAR}" fill="#5a2f4a" opacity=".2" transform="translate(2 -2.6)"/><path d="${TEAR}" fill="#fffaf0" stroke="#c9a68a" stroke-width=".7" transform="translate(0 -1.4)"/><path d="${TEAR}" fill="#fbeed3" transform="translate(0 1.6)"/></svg>`;
const near = P => P.lag.length - 1;
export const vistaHTML = (P, extra = '', cls = '') => `<figure class="vista ${cls} v-${P.base.split('-')[0]}"><div class="deep">${P.lag.map((g, i) => `<div class="lay" style="--lag:${g}"><div class="up"><img src="${P.from || A}${P.last && i === near(P) ? P.last : `${P.base}-${i}`}.webp" alt="${i ? '' : P.alt || ''}" decoding="sync" draggable="false">${i === near(P) ? '<canvas aria-hidden="true"></canvas>' : P.outside && i === 0 ? '<canvas class="out" aria-hidden="true"></canvas>' : ''}</div></div>`).join('')}${P.front ? `<div class="lay fr" style="--lag:-.05;--drop:${P.drop}"><div class="up"><img src="${P.from || A}${P.front}.webp" alt="" decoding="sync" draggable="false"></div></div>` : ''}</div>${lip}${extra}</figure>`;
// loaded, and drawn once behind the scenes if that's quick (never waits more than half a second for it)
const loaded = async i => { if (!i.complete) await new Promise(ok => { i.addEventListener('load', ok, { once: true }); i.addEventListener('error', ok, { once: true }); }); await Promise.race([i.decode().catch(() => {}), new Promise(r => setTimeout(r, 500))]); };
export const ready = fig => Promise.race([Promise.all([...fig.querySelectorAll('.lay img')].map(loaded)), new Promise(r => setTimeout(r, 2500))]);
// stand the layers up, back to front
export function rise(fig, delay = 120) { fig.classList.remove('wait'); if (calm) return; fig.querySelectorAll('.up').forEach((u, i, all) => { const front = u.parentElement.classList.contains('fr'), ms = i ? 900 : 600;
  u.animate(i ? [{ transform: `rotateX(-84deg)`, opacity: 0 }, { opacity: 1, offset: .22 }, { transform: 'rotateX(7deg)', offset: .7 }, { transform: 'rotateX(-1.5deg)', offset: .87 }, { transform: 'rotateX(0)', opacity: 1 }] : [{ opacity: 0, transform: 'translateY(5%)' }, { opacity: 1, transform: 'none' }], { duration: ms, delay: delay + i * 170 + (front ? 60 : 0), easing: stairs(ms, 'cubic-bezier(.3,.7,.3,1)'), fill: 'backwards' }); }); }
// phones that can't tie the layers to the scroll in CSS get it done here
const CSS_OK = CSS.supports('animation-timeline', 'scroll()');
export function follow(fig) { if (CSS_OK) return; const box = fig.closest('.sheet') || document.getElementById('content'), L = [...fig.querySelectorAll('.lay')].map(l => [l, +l.style.getPropertyValue('--lag')]); let t = 0; const move = () => { t = 0; if (!fig.isConnected) return box.removeEventListener('scroll', on); const y = box.scrollTop; if (y < 620) for (const [l, g] of L) l.style.transform = `translate3d(0,${(y * g).toFixed(1)}px,0)`; }, on = () => { t ||= requestAnimationFrame(move); }; box.addEventListener('scroll', on, { passive: true }); move(); }
// put a page's scene to work: wait for the pictures, stand them up, then let things live in it
export async function wake(fig, P, { again = false, delay } = {}) { follow(fig); if (!again && !calm) fig.classList.add('wait'); await ready(fig); if (!fig.isConnected) return; if (!again) rise(fig, delay); if (P.live !== false) livePlate(fig, P); }
