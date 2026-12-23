// The big scenes at the top of every page. Each painting is cut into layers (sky, distance, near ground) with plants, snow,
// beach grass or books growing up in front of it from behind the page's torn edge. When a page opens the layers stand up one
// behind another; as the page scrolls, far things fall behind slower than near ones. Movement of its own never passes 20
// drawings a second; the layers follow the scroll itself, so they stay locked to the page under your thumb.
import { stairs } from '../../ve-core/beat.js';
import { calm, livePlate } from './live.js';
const A = 'assets/', hour = t => t === 'midday' ? '' : '-' + t;
// lag: how much each layer falls behind the page (0 = moves with it). drop: how far the front plants sit below the edge.
const HOME = (season, time) => ({ base: `home-${season}-${time}`, lag: [.46, .34, .12], front: `front-${season}${hour(time)}`, mood: time, drop: season === 'winter' ? 26 : 34 });
export const calVista = m => { const s = m < 2 || m === 11 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn';
  return { key: 'valley-' + s, base: 'valley-' + s, lag: [.46, .35, .12], front: { winter: 'front-winter', spring: 'front-violets', summer: 'front-summer', autumn: 'front-autumn' }[s], drop: 17, alt: `The river valley in ${s}`, mood: 'midday', drift: { winter: 'snow', spring: 'petal', autumn: 'leaf' }[s], geese: m > 4 && m < 11 }; };
const L = ([x, y]) => [x * 1.024, y * 1.024 + 248.4];   // spots on the library table, measured on the older, shorter crop
export const VISTAS = {
  todos: () => ({ base: 'library', lag: [.42, .24, .14], front: 'front-library', drop: 0, alt: 'A sunlit library', mood: 'indoor', motes: 1, stand: [{ n: 'sq-sit-acorn', eats: 1, x: 485, y: 767.6, h: 102, over: [[414, 520], [416, 500], [444, 489], [527, 490], [531, 500], [530, 520]].map(L) }] }),
  theo: () => ({ base: 'meadow', lag: [.46, .36, .12], front: 'front-violets', drop: 12, alt: 'A violet meadow under an old oak', mood: 'midday', drift: 'petal', herd: [{ n: 'buck', x: 640, y: 652, k: .6, p: 1 }, { n: 'doe', x: 330, y: 672, k: .62, p: 0 }, { n: 'fawn', x: 492, y: 684, k: .5, p: 2 }] }),
  money: () => ({ base: 'sea', lag: [.46, .36, .22, .1], front: 'front-coast', drop: 14, alt: 'A tall ship on the sea at sunset', mood: 'dusk', ship: { x: 330, y: 690, h: 330 } }),
  habits: () => ({ base: 'habits', lag: [.46, .36, .12], front: 'front-violets', drop: 14, alt: 'Violets by the lake', mood: 'midday', drift: 'petal' }),
  settings: s => ({ ...HOME(s?.season || 'summer', 'night'), alt: 'The house at night' }) };
export const homeVista = HOME;
// the page's torn edge, lying over the foot of the scene (drawn once, the same every time)
const TEAR = (() => { let s = 11, d = 'M0 90V11'; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let x = 0; x <= 390; x += 5) d += `L${x} ${(10 + Math.sin(x * .021) * 4 + Math.sin(x * .07 + 2) * 1.8 + (r() - .5) * 2.6).toFixed(1)}`; return d + 'V90Z'; })();
export const lip = `<svg class="tear" viewBox="0 0 390 20" preserveAspectRatio="none" aria-hidden="true"><path d="${TEAR}" fill="#5a2f4a" opacity=".16" transform="translate(0 -5)"/><path d="${TEAR}" fill="#5a2f4a" opacity=".2" transform="translate(2 -2.6)"/><path d="${TEAR}" fill="#fffaf0" stroke="#c9a68a" stroke-width=".7" transform="translate(0 -1.4)"/><path d="${TEAR}" fill="#fbeed3" transform="translate(0 1.6)"/></svg>`;
const near = P => P.lag.length - 1;
export const vistaHTML = (P, extra = '', cls = '') => `<figure class="vista ${cls} v-${P.base.split('-')[0]}"><div class="deep">${P.lag.map((g, i) => `<div class="lay" style="--lag:${g}"><div class="up"><img src="${A}${P.base}-${i}.webp" alt="${i ? '' : P.alt || ''}" decoding="sync" draggable="false">${i === near(P) || (P.ship && i === 1) ? '<canvas aria-hidden="true"></canvas>' : ''}</div></div>`).join('')}<div class="lay fr" style="--lag:-.05;--drop:${P.drop}"><div class="up"><img src="${A}${P.front}.webp" alt="" decoding="sync" draggable="false"></div></div></div>${lip}${extra}</figure>`;
// loaded, and drawn once behind the scenes if that's quick (never waits more than half a second for it)
const loaded = async i => { if (!i.complete) await new Promise(ok => { i.addEventListener('load', ok, { once: true }); i.addEventListener('error', ok, { once: true }); }); await Promise.race([i.decode().catch(() => {}), new Promise(r => setTimeout(r, 500))]); };
export const ready = fig => Promise.race([Promise.all([...fig.querySelectorAll('.lay img')].map(loaded)), new Promise(r => setTimeout(r, 2500))]);
// stand the layers up, back to front
export function rise(fig, delay = 120) { fig.classList.remove('wait'); if (calm) return; fig.querySelectorAll('.up').forEach((u, i, all) => { const front = i === all.length - 1, ms = i ? 900 : 600;
  u.animate(i ? [{ transform: `rotateX(-84deg)`, opacity: 0 }, { opacity: 1, offset: .22 }, { transform: 'rotateX(7deg)', offset: .7 }, { transform: 'rotateX(-1.5deg)', offset: .87 }, { transform: 'rotateX(0)', opacity: 1 }] : [{ opacity: 0, transform: 'translateY(5%)' }, { opacity: 1, transform: 'none' }], { duration: ms, delay: delay + i * 170 + (front ? 60 : 0), easing: stairs(ms, 'cubic-bezier(.3,.7,.3,1)'), fill: 'backwards' }); }); }
// phones that can't tie the layers to the scroll in CSS get it done here
const CSS_OK = CSS.supports('animation-timeline', 'scroll()');
export function follow(fig) { if (CSS_OK) return; const box = fig.closest('.sheet') || document.getElementById('content'), L = [...fig.querySelectorAll('.lay')].map(l => [l, +l.style.getPropertyValue('--lag')]); let t = 0; const move = () => { t = 0; if (!fig.isConnected) return box.removeEventListener('scroll', on); const y = box.scrollTop; if (y < 620) for (const [l, g] of L) l.style.transform = `translate3d(0,${(y * g).toFixed(1)}px,0)`; }, on = () => { t ||= requestAnimationFrame(move); }; box.addEventListener('scroll', on, { passive: true }); move(); }
// put a page's scene to work: wait for the pictures, stand them up, then let things live in it
export async function wake(fig, P, { again = false, delay } = {}) { follow(fig); if (!again && !calm) fig.classList.add('wait'); await ready(fig); if (!fig.isConnected) return; if (!again) rise(fig, delay); if (P.live !== false) livePlate(fig, P); }
