// Lakeside Letters: the book. The page you're on is the right-hand page; the inside front cover (bookplate, contents,
// pockets) is hinged to it at the spine. Tap the emerald clasp, or drag from the spine, and the book opens to it.
// Going to another chapter turns the page.
import { startSync, isSetUp } from '../../ve-core/data.js';
import { openInbox, openRefs, newNote, saveToasts, sheetOpen, anim } from '../../ve-core/sheets.js';
import { inbox, inboxCount, esc, openTasks, homeLists } from '../../ve-core/model.js';
import { DEFS, brooch, seal, mark, pen, spray } from '../../ve-core/orn.js';
import { PAGES } from './pages.js';
import { stopLake } from './lake.js';
import { stairs, setStairs, held } from '../../ve-core/beat.js';
setStairs();
const $ = id => document.getElementById(id), sheet = $('sheet'), desk = $('desk'), page = $('page'), scroll = $('scroll');
document.body.insertAdjacentHTML('afterbegin', DEFS); $('brooch').innerHTML = brooch; $('pen').innerHTML = pen + '<span>Write a note</span>'; $('folio').innerHTML = '<span class="slip-in s3" style="--rc:#5b7fb0"></span><span class="slip-in s2" style="--rc:#c08a4a"></span><span class="slip-in s1"></span><span class="front"><b>References</b><small>cards to keep close</small></span>';

// ---- swinging the sheet aside: a spring, so it can be thrown, caught and dragged ----
let open = 0, goal = 0, vel = 0, raf = 0, drag = null, wide = matchMedia('(min-width: 900px)');
const place = () => { const k = open, w = sheet.offsetWidth; sheet.style.transform = k < .001 ? '' : `translate3d(${(k * w * .79).toFixed(1)}px,0,0)`; desk.style.setProperty('--k', k.toFixed(4)); };
let shown = 0; const step = now => { raf = 0; if (drag) return; if (now - shown < 48) { raf = requestAnimationFrame(step); return; } shown = now; for (let i = 0; i < 3; i++) { vel += (goal - open) * .055; vel *= .76; open += vel; } if (Math.abs(goal - open) < .0008 && Math.abs(vel) < .0008) { open = goal; vel = 0; place(); return settle(); } place(); raf = requestAnimationFrame(step); };
const settle = () => { const o = goal === 1; document.body.classList.toggle('menu-open', o); };
export function setOpen(o) { if (wide.matches) o = false; goal = o ? 1 : 0; $('brooch').setAttribute('aria-expanded', o); $('brooch').setAttribute('aria-label', o ? 'Close the menu' : 'Open the menu'); desk.inert = !o && !wide.matches; scroll.inert = o; if (o) { document.body.classList.add('menu-open'); drawDesk(); } if (!raf) raf = requestAnimationFrame(step); if (document.hidden) { open = goal; place(); settle(); } }
$('brooch').addEventListener('click', () => setOpen(goal !== 1)); addEventListener('keydown', e => { if (e.key === 'Escape' && goal === 1 && !sheetOpen()) setOpen(false); });
const down = e => { if (wide.matches || (e.pointerType === 'mouse' && e.button)) return; drag = { x: e.clientX, y: e.clientY, o: open, t: performance.now(), lx: e.clientX, v: 0, on: false }; };
$('edge').addEventListener('pointerdown', down); sheet.addEventListener('pointerdown', e => { if (goal === 1) down(e); }); addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (!drag.on && Math.abs(dx) < 7) return; if (!drag.on) { drag.on = true; document.body.classList.add('menu-open'); drawDesk(); } const now = performance.now(); drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.t); drag.lx = e.clientX; drag.t = now; open = Math.max(0, Math.min(1.06, drag.o + dx / (sheet.offsetWidth * .79))); placeHeld(); }); const placeHeld = held(place);
const up = () => { if (!drag) return; const d = drag; drag = null; if (d.on) { vel = d.v * .02; setOpen(d.v > .35 ? true : d.v < -.35 ? false : open > .5); } else if (goal === 1) setOpen(false); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
wide.addEventListener('change', () => { goal = open = 0; place(); desk.inert = !wide.matches; scroll.inert = false; });

// ---- the desk: contents, the letter tray, the pen, the reference folio ----
let current = 'today';
const MENU = [['today', 'Home', 'I'], ['todos', 'To-dos', 'II'], ['sched', 'Calendar', 'III'], ['theo', 'Theocratic', 'IV'], ['money', 'Finances', 'V'], ['habits', 'Habits', 'VI']], ORDER = ['today', 'cabin', 'todos', 'sched', 'theo', 'money', 'habits', 'settings'];
function counts() { const t = openTasks(), h = homeLists(); return { today: [...h.todos, ...h.habits].filter(i => !i.done).length + ' left', todos: t.length + ' open' }; }
function drawDesk() { const n = counts(); $('menu').innerHTML = MENU.map(([k, t, r], i) => `<li style="--i:${i}"><button type="button" data-go="${k}" ${k === current ? 'aria-current="page"' : ''}><i>${r}</i><b>${t}</b><u></u><em>${n[k] || ''}</em></button></li>`).join(''); drawTray(); }
function drawTray() { const n = inboxCount(), b = inbox(), top = b.filed ? 'Filed for you' : b.items[0]?.what || '', s = $('stack'); s.innerHTML = `${n > 2 ? '<span class="slip-in s3"></span>' : ''}${n > 1 ? '<span class="slip-in s2"></span>' : ''}<span class="slip-in s1">${n ? `<em>${esc(top)}</em>${seal()}` : ''}</span><span class="front"><b>Inbox</b><small>${n ? `${n} to sort` : 'all sorted'}</small></span>`; s.classList.toggle('none', !n); s.setAttribute('aria-label', n ? `Inbox: ${n} waiting` : 'Inbox: all sorted'); s.disabled = !n; $('brooch').dataset.n = n || ''; }
$('menu').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { go(b.dataset.go); setOpen(false); } }); $('plate').addEventListener('click', () => { go('settings'); setOpen(false); });
const refresh = () => { drawTray(); redraw(); }; $('stack').addEventListener('click', e => openInbox(e.currentTarget, refresh)); $('pen').addEventListener('click', e => newNote(e.currentTarget, refresh)); $('folio').addEventListener('click', e => openRefs(e.currentTarget));

// ---- pages ----
let cleanup = null, turning = Promise.resolve();
export async function go(key, opts = {}) { if (!PAGES[key]) key = 'today'; const same = key === current && !opts.first, from = current; current = key; const old = cleanup; cleanup = null; old?.();
  const draw = () => { document.body.dataset.page = key; document.body.classList.remove('reading'); if (key !== 'today') stopLake(); page.className = 'pg pg-' + key; page.removeAttribute('style'); cleanup = PAGES[key].render(page, ctx) || null; scroll.scrollTop = 0; document.title = `${PAGES[key].title} · Lakeside Letters`; };
  if (same || opts.first) return draw();
  const back = ORDER.indexOf(key) < ORDER.indexOf(from); drawDesk(); turning = turning.then(() => turnPage(draw, back)); return turning; }
// turn the leaf: the old page is copied onto a loose leaf that swings over on the spine (or back again)
async function turnPage(draw, back) { const leaf = document.createElement('div'), copy = page.cloneNode(true); leaf.className = 'flying'; copy.removeAttribute('id'); copy.style.transform = `translateY(${-scroll.scrollTop}px)`; copy.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); const A = page.querySelectorAll('canvas'); copy.querySelectorAll('canvas').forEach((c, i) => { try { c.getContext('2d').drawImage(A[i], 0, 0); } catch {} }); leaf.inert = true; leaf.append(copy); sheet.insertBefore(leaf, scroll.nextSibling); draw(); const mover = back ? scroll : leaf; if (back) { leaf.style.zIndex = 0; leaf.style.boxShadow = 'none'; scroll.classList.add('landing'); }
  const F = [{ transform: 'perspective(1700px) rotateY(0deg)', filter: 'brightness(1)' }, { transform: 'perspective(1700px) rotateY(-38deg) skewY(-2deg)', filter: 'brightness(.96)', offset: .4 }, { transform: 'perspective(1700px) rotateY(-106deg) skewY(0deg)', filter: 'brightness(.74)' }]; await anim(mover, back ? F.slice().reverse().map(f => ({ ...f, offset: f.offset ? 1 - f.offset : undefined })) : F, 820, 'cubic-bezier(.42,.02,.25,1)'); leaf.remove(); scroll.classList.remove('landing'); scroll.style.transform = scroll.style.filter = ''; }
// each block of the new page settles in, one just after another
const rise = () => [...page.querySelectorAll('[data-r]')].slice(0, 14).forEach((el, i) => { el.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: i * 50, easing: stairs(600, 'cubic-bezier(.2,.85,.25,1)'), fill: 'backwards' }); });
const redraw = () => { if (current === 'settings' || current === 'cabin') return; const y = scroll.scrollTop; const old = cleanup; cleanup = null; old?.(); cleanup = PAGES[current].render(page, { ...ctx, again: true }) || null; scroll.scrollTop = y; };
const ctx = { go: k => { go(k); if (goal === 1) setOpen(false); }, rise, redraw, drawTray, scroll };
addEventListener('ve:synced', () => { drawTray(); if (!sheetOpen()) redraw(); });
// Home follows the clock: a new day, or a new time of day
let stamp = PAGES.today.stamp(); const tick = () => { const s = PAGES.today.stamp(); if (s !== stamp) { stamp = s; if (current === 'today' && !sheetOpen()) redraw(); } }; setInterval(tick, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

let ly = 0; scroll.addEventListener('scroll', () => { const y = scroll.scrollTop; if (Math.abs(y - ly) < 8) return; document.body.classList.toggle('reading', y > ly && y > 200); ly = y; }, { passive: true });
saveToasts(); drawDesk(); desk.inert = !wide.matches; go('today', { first: true }); requestAnimationFrame(() => { document.body.classList.add('ready'); rise(); }); startSync(); if (!isSetUp()) document.body.classList.add('not-set');
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
