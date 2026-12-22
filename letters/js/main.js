// The Letter Book: a pop-up storybook. Six chapters on ribbon bookmarks along the bottom; the mail and the contents are
// in the top corners. Going to another chapter turns the page and the next scene folds up.
import { startSync, isSetUp } from '../../ve-core/data.js';
import { openInbox, openRefs, newNote, openSheet, saveToasts, sheetOpen, anim } from '../../ve-core/sheets.js';
import { inbox, inboxCount, esc } from '../../ve-core/model.js';
import { stairs, setStairs } from '../../ve-core/beat.js';
import { DEFS } from '../../ve-core/orn.js';
import { url } from '../../ve-core/art.js';
import { PAGES, ICON } from './pages.js';
setStairs(); document.body.insertAdjacentHTML('afterbegin', DEFS);
const $ = id => document.getElementById(id), page = $('page'), scroll = $('scroll'), leaf = $('leaf');
const CH = [['today', 'Letters'], ['todos', 'Library'], ['sched', 'Almanac'], ['theo', 'The Road'], ['money', 'Harbour'], ['habits', 'Garden']], ORDER = [...CH.map(c => c[0]), 'keep', 'settings'];
$('marks').innerHTML = CH.map(([k, n]) => `<button type="button" data-go="${k}">${ICON(k)}<span>${n}</span></button>`).join('');
let current = 'today', cleanup = null, turning = Promise.resolve();
const mark = () => $('marks').querySelectorAll('button').forEach(b => b.dataset.go === current ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
const drawMail = () => { const n = inboxCount(); $('mail').innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 13H42V36H6Z" fill="#fffaf0" stroke="#b98a3e" stroke-width="1.6"/><path d="M6 13L24 27L42 13" fill="none" stroke="#b98a3e" stroke-width="1.6"/><circle cx="24" cy="26" r="6" fill="${n ? '#a3264a' : '#33549c'}"/></svg>${n ? `<i>${n}</i>` : ''}`; $('mail').setAttribute('aria-label', n ? `Inbox: ${n} waiting` : 'Inbox: all sorted'); };
$('toc').innerHTML = `<img src="${url('storybook')}" alt="">`;
export function go(key, opts = {}) { if (!PAGES[key]) key = 'today'; const from = current, same = key === from && !opts.first; current = key; mark(); const old = cleanup; cleanup = null;
  const draw = () => { old?.(); document.body.dataset.page = key; document.body.classList.remove('reading'); page.className = 'pg-' + key; cleanup = PAGES[key].render(page, ctx) || null; scroll.scrollTop = 0; document.title = `${PAGES[key].title} · The Letter Book`; rise(); };
  if (same) { cleanup = old; scroll.scrollTo({ top: 0, behavior: 'smooth' }); return turning; } if (opts.first) { draw(); return turning; }
  const back = ORDER.indexOf(key) < ORDER.indexOf(from); turning = turning.then(() => turnPage(draw, back)); return turning; }
async function turnPage(draw, back) { const loose = document.createElement('div'), copy = page.cloneNode(true); loose.className = 'loose'; copy.removeAttribute('id'); copy.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); copy.style.transform = `translateY(${-scroll.scrollTop}px)`; const A = page.querySelectorAll('canvas'); copy.querySelectorAll('canvas').forEach((c, i) => { try { c.getContext('2d').drawImage(A[i], 0, 0); } catch {} }); loose.inert = true; loose.append(copy); leaf.append(loose); draw(); const mover = back ? scroll : loose; if (back) { loose.style.zIndex = 0; scroll.classList.add('landing'); }
  const F = [{ transform: 'perspective(1800px) rotateY(0deg)', filter: 'brightness(1)' }, { transform: 'perspective(1800px) rotateY(-40deg) skewY(-2.4deg)', filter: 'brightness(.94)', offset: .42 }, { transform: 'perspective(1800px) rotateY(-108deg)', filter: 'brightness(.7)' }]; await anim(mover, back ? F.slice().reverse().map(f => ({ ...f, offset: f.offset ? 1 - f.offset : undefined })) : F, 800, 'cubic-bezier(.42,.02,.25,1)'); loose.remove(); scroll.classList.remove('landing'); scroll.style.transform = scroll.style.filter = ''; }
const rise = () => [...page.querySelectorAll('[data-r]')].slice(0, 12).forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 550, delay: 350 + i * 50, easing: stairs(550, 'cubic-bezier(.2,.85,.25,1)'), fill: 'backwards' }));
const redraw = () => { if (current === 'settings') return; const y = scroll.scrollTop, old = cleanup; cleanup = null; old?.(); cleanup = PAGES[current].render(page, { ...ctx, again: true }) || null; scroll.scrollTop = y; };
const refresh = () => { drawMail(); redraw(); }, ctx = { go: k => go(k), redraw, refresh, scroll, note: (el, start) => newNote(el, refresh, start) };
$('marks').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
$('mail').addEventListener('click', e => { const b = e.currentTarget; if (!openInbox(b, refresh)) contents(b, true); }); $('toc').addEventListener('click', e => contents(e.currentTarget));
// the contents page
function contents(origin, mail) { const n = inboxCount(), R = ['I', 'II', 'III', 'IV', 'V', 'VI'], sub = { today: 'today’s letters', todos: 'every to-do, shelved', sched: 'the month in moons', theo: 'assignments and dates', money: 'money and the voyage', habits: 'habits in bloom' };
  const s = openSheet({ cls: 'contents', label: 'Contents', origin, html: `<button type="button" class="x" data-act="close" aria-label="Close">×</button><div class="sh-scroll"><h2>${mail ? 'No mail waiting' : 'Contents'}</h2><ol>${CH.map(([k, t], i) => `<li><button type="button" data-to="${k}"><i>${R[i]}</i><b>${t}</b><small>${sub[k]}</small></button></li>`).join('')}</ol><div class="pockets"><button type="button" data-do="write"><b>Write a note</b><small>a new to-do or date</small></button><button type="button" data-do="mail" ${n ? '' : 'disabled'}><b>Inbox</b><small>${n ? n + ' to sort' : 'all sorted'}</small></button><button type="button" data-do="refs"><b>References</b><small>your cards</small></button><button type="button" data-to="keep"><b>Keepsakes</b><small>lifetime numbers</small></button></div><button type="button" class="link" data-to="settings">Settings</button></div>`,
    onClick: b => { const t = b.dataset.to, d = b.dataset.do; if (!t && !d) return; s.close().then(() => { if (t) go(t); else if (d === 'write') newNote(origin, refresh); else if (d === 'mail') openInbox(origin, refresh); else openRefs(origin); }); } }); }
addEventListener('ve:synced', () => { drawMail(); if (!sheetOpen()) redraw(); });
let stamp = PAGES.today.stamp(); const tick = () => { const s = PAGES.today.stamp(); if (s !== stamp) { stamp = s; if ((current === 'today' || current === 'sched') && !sheetOpen()) redraw(); } }; setInterval(tick, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
let ly = 0; scroll.addEventListener('scroll', () => { const y = scroll.scrollTop; if (Math.abs(y - ly) < 8) return; document.body.classList.toggle('reading', y > ly && y > 200); ly = y; }, { passive: true });
saveToasts(); drawMail(); go('today', { first: true }); requestAnimationFrame(() => document.body.classList.add('ready')); startSync(); document.body.classList.toggle('not-set', !isSetUp());
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
