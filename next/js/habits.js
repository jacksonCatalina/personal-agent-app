// Habits (menu): a month tracker drawn right on the paper's grid: days down the page, one column per habit (picked
// "option B" in app/lab/habits.html). Habits are added by hand with "+" (a name, how often, one of 16 little ink
// icons); tap a habit's name to change or remove it. Up to 6. Each habit is daily, weekly (once a week, Sunday to
// Saturday) or monthly. They show up on Home as to-dos (daily every day; weekly / monthly until done that week / month)
// and X-ing one out there marks it here. Saved in the notes repo (habits/app.json).
import { cachedJSON, setCached, updateFile } from './data.js';

// ---- the icons: small ink drawings on a 22x22 grid, in the same hand as the menu icons ----
export const ICONS = [
  ['bible', 'Bible', '<path d="M4 4.6C7 4 9.5 4.8 11 6.4C12.5 4.8 15 4 18 4.6V17.8C15 17.2 12.5 18 11 19.4C9.5 18 7 17.2 4 17.8Z"/><path d="M11 6.4V19.4"/>'],
  ['sleep', 'Sleep', '<path d="M12.6 4.2C8.6 4.6 5.6 8 5.9 12.1C6.2 16 9.6 19 13.6 18.7C15.4 18.6 17 17.8 18.1 16.6C14.6 16.6 11.6 13.9 11.3 10.4C11.1 8 11.5 5.9 12.6 4.2Z"/><path d="M14.6 3.4H18.4L14.6 7.6H18.6"/>'],
  ['run', 'Running', '<circle cx="13.4" cy="3.9" r="1.9"/><path d="M12.6 6.9L10.4 12.6L13.8 15.2L13.2 19.6M10.4 12.6L7.4 14.2L4.4 13.6M12.2 8L15.4 10.4L18.4 9.2M12.2 8L8.6 8.8L7 11"/>'],
  ['family', 'Family', '<circle cx="6.2" cy="6" r="2.3"/><circle cx="15.8" cy="6" r="2.3"/><circle cx="11" cy="11.2" r="1.8"/><path d="M2.4 18.6C2.6 13 9.8 13 10 16.2M12 16.2C12.2 13 19.4 13 19.6 18.6M8.2 19.4C8.4 15.6 13.6 15.6 13.8 19.4"/>'],
  ['love', 'Love', '<path d="M11 18.8C5.4 14.6 2.8 11.6 3 8.2C3.2 5.4 5.4 3.8 7.7 4C9.2 4.2 10.4 5.2 11 6.5C11.6 5.2 12.8 4.2 14.3 4C16.6 3.8 18.8 5.4 19 8.2C19.2 11.6 16.6 14.6 11 18.8Z"/>'],
  ['workout', 'Workout', '<path d="M3.5 8.5V13.5M6.5 6.5V15.5M15.5 6.5V15.5M18.5 8.5V13.5M6.5 11H15.5"/>'],
  ['outside', 'Outside', '<path d="M2.5 18.5L8.5 7.5L12 13L14.5 9.5L19.5 18.5Z"/><circle cx="16.5" cy="4.8" r="2"/>'],
  ['phone', 'Less phone', '<path d="M7 2.8C9.5 2.5 12.5 2.5 15 2.8C15.4 8.5 15.4 13.8 15 19.2C12.5 19.5 9.5 19.5 7 19.2C6.6 13.8 6.6 8.5 7 2.8Z"/><path d="M3 3L19 19"/>'],
  ['pray', 'Prayer', '<path d="M11 19.4V9C11 6.8 10.2 4.4 8.8 3.4C7.8 5.6 7.2 8.8 7.6 11.6L5 14.6L8.6 19.4M11 19.4V9C11 6.8 11.8 4.4 13.2 3.4C14.2 5.6 14.8 8.8 14.4 11.6L17 14.6L13.4 19.4"/>'],
  ['water', 'Water', '<path d="M5.2 3.8H16.8L15.2 19.2H6.8Z"/><path d="M6 9.6C7.6 10.6 9 9.2 10.6 9.8C12.2 10.4 13.6 10.6 16.2 9.6"/>'],
  ['read', 'Reading', '<path d="M3.4 15.4H18.6V19H3.4ZM5 11.4H17.2V15.4H5ZM4 7.4H16.6V11.4H4Z"/><path d="M14 7.4V3.4L16.2 5V7.4"/>'],
  ['walk', 'Walk', '<path d="M6.6 9.6C5 9.6 4.4 7.4 4.6 5.6C4.8 4 5.8 3 6.8 3.2C8 3.4 8.4 5 8.2 6.6C8 8.2 7.6 9.6 6.6 9.6ZM5.4 11.2L7.6 11.4L7.2 13.2L5.4 12.8Z"/><path d="M15.4 15.6C13.8 15.6 13.2 13.4 13.4 11.6C13.6 10 14.6 9 15.6 9.2C16.8 9.4 17.2 11 17 12.6C16.8 14.2 16.4 15.6 15.4 15.6ZM14.2 17.2L16.4 17.4L16 19.2L14.2 18.8Z"/>'],
  ['ministry', 'Ministry', '<path d="M3.8 8.4H18.2L17 19H5Z"/><path d="M8 8.4V6.6C8 4.9 9.3 3.6 11 3.6S14 4.9 14 6.6V8.4M7 12.4H15"/>'],
  ['eat', 'Eat well', '<path d="M11 7.4C8 5.6 4 6.8 4 11.2C4 15.2 7 19 9 19C10 19 10.3 18.4 11 18.4S12 19 13 19C15 19 18 15.2 18 11.2C18 6.8 14 5.6 11 7.4Z"/><path d="M11 7.4C11 5.4 12 3.8 13.6 3.2"/>'],
  ['journal', 'Journal', '<path d="M4 18.4L5 14.4L15.4 4L18.4 7L8 17.4Z"/><path d="M13.4 6L16.4 9M4 18.4L8 17.4"/>'],
  ['save', 'Save money', '<circle cx="11" cy="11" r="7.6"/><path d="M13.6 8.4C13.1 7.5 12.1 7.1 11 7.1C9.6 7.1 8.5 7.9 8.5 9C8.5 11.6 13.5 10.4 13.5 13C13.5 14.1 12.4 14.9 11 14.9C9.9 14.9 8.9 14.4 8.4 13.5M11 5.6V7.1M11 14.9V16.4"/>'],
];
const ICON = Object.fromEntries(ICONS.map(([k, , d]) => [k, d]));
export const drawIcon = (k, size = 16) => `<svg class="ink-ic" width="${size}" height="${size}" viewBox="0 0 22 22" fill="none" stroke="#1d1812" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k] || ''}</svg>`;
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---- dates ----
const pad = n => String(n).padStart(2, '0');
const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const weekStart = d => dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay()));   // its Sunday
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WD = ['Su', 'M', 'T', 'W', 'Th', 'F', 'Sa'];

// ---- the habits: { next, habits: [{ id, name, icon, freq, created, done: [day keys] }] } ----
// Synced (2026-12-20): kept in habits/app.json in the private notes repo, so they're on every phone and the agent can
// see them (and set them up). A change shows at once here, then is written to GitHub (latest change wins).
// Before that they lived only on the phone (localStorage 'fn.habits'): if the repo has none yet, those are used.
const PATH = 'habits/app.json', KEY = 'fn.habits', MAX = 6;
function load() {
  const R = cachedJSON(PATH);
  if (R && Array.isArray(R.habits)) return { next: R.next || Math.max(0, ...R.habits.map(h => h.id)) + 1, habits: R.habits };
  let s; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { s = null; }
  return s && Array.isArray(s.habits) ? { next: s.next || 1, habits: s.habits } : { next: 1, habits: [] };
}
let writes = Promise.resolve();
const save = s => { const text = JSON.stringify({ next: s.next, habits: s.habits }, null, 2) + '\n';
  try { setCached(PATH, text); } catch {}
  writes = writes.then(() => updateFile(PATH, () => text, 'Habits (from phone)')).catch(e => console.warn('could not save habits', e.message)); };

// is this day covered: done that day (daily), any day that week (weekly), any day that month (monthly)
function covered(h, date) {
  if (h.freq === 'week') { const w = weekStart(date); return h.done.some(x => weekStart(parse(x)) === w); }
  if (h.freq === 'month') { const m = dayKey(date).slice(0, 7); return h.done.some(x => x.startsWith(m)); }
  return h.done.includes(dayKey(date));
}

// ---- for Home: the habits to do on a day (daily ones always; weekly / monthly until done that week / month, and on
// the day they were done, so the X stays until midnight). done: X'd out that day.
export function habitsForDay(date = new Date()) {
  const k = dayKey(date);
  return load().habits.filter(h => h.created <= k && (h.freq === 'day' || h.done.includes(k) || !covered(h, date)))
    .map(h => ({ id: h.id, name: h.name, icon: h.icon, freq: h.freq, done: h.done.includes(k) }));
}
// X a habit out on a day (or take the X back)
export function markHabit(id, date, on) {
  const s = load(), h = s.habits.find(x => x.id === id); if (!h) return;
  const k = dayKey(date); h.done = h.done.filter(x => x !== k); if (on) { h.done.push(k); h.done.sort(); }
  if (on && k < h.created) h.created = k;   // marked further back than it was added: it counts from that day now
  save(s);
}

// ---- the numbers under each column ----
// done: days / weeks / months done out of those so far this month (today, or this week, only counts once it's done)
function total(h, y, m, last, todayN) {
  const days = []; for (let d = 1; d <= last; d++) { const dt = new Date(y, m, d); if (dayKey(dt) >= h.created) days.push(dt); }
  if (!days.length) return '–';
  if (h.freq === 'month') return `${covered(h, days[0]) ? 1 : 0}/1`;
  if (h.freq === 'week') { const ws = [...new Set(days.map(weekStart))], cur = todayN ? weekStart(new Date(y, m, todayN)) : null;
    const got = ws.filter(w => covered(h, parse(w))).length, of = ws.filter(w => w !== cur || covered(h, parse(w))).length;
    return of ? `${got}/${of}` : '–'; }
  const done = dt => h.done.includes(dayKey(dt)), got = days.filter(done).length, of = days.filter(dt => dt.getDate() !== todayN || done(dt)).length;
  return of ? `${got}/${of}` : '–';
}
// in a row, up to the end of the month shown (or today): days for daily habits, weeks for weekly, months for monthly.
// Today (this week, this month) only adds to it once it's done; until then the run up to yesterday still stands.
function streak(h, asOf, live) {
  const d = new Date(asOf); let n = 0;
  if (h.freq === 'day') { if (live && !covered(h, d)) d.setDate(d.getDate() - 1); while (covered(h, d)) { n++; d.setDate(d.getDate() - 1); } return n || '–'; }
  if (h.freq === 'week') { d.setDate(d.getDate() - d.getDay()); if (live && !covered(h, d)) d.setDate(d.getDate() - 7);
    while (covered(h, d)) { n++; d.setDate(d.getDate() - 7); } return n ? n + ' wk' : '–'; }
  d.setDate(1); if (live && !covered(h, d)) d.setMonth(d.getMonth() - 1);
  while (covered(h, d)) { n++; d.setMonth(d.getMonth() - 1); } return n ? n + ' mo' : '–';
}
// the X, in the same pen as the to-dos (two strokes, a little uneven every time)
const X = (k = 0) => { const j = v => (v + ((k * 37 + v * 13) % 7 - 3) * .25).toFixed(1);
  return `<svg class="x" viewBox="0 0 20 20" aria-hidden="true"><path d="M${j(4)} ${j(4.5)} C8 8.4 12.2 12 ${j(16)} ${j(15.6)}M${j(15.8)} ${j(4.2)} C12 8.2 8.3 12 ${j(4.4)} ${j(16)}" fill="none" stroke="#1d1812" stroke-width="2.1" stroke-linecap="round"/></svg>`; };
const FREQ = { day: 'Daily', week: 'Weekly', month: 'Monthly' }, TAG = { week: 'wk', month: 'mo' };

// ---- the page ----
let view = null, pageEl = null;   // the month shown ({ y, m }); stays put while the app is open
export function renderHabits(el) { const now = new Date(); if (!view) view = { y: now.getFullYear(), m: now.getMonth() }; pageEl = el; draw(); }
function draw() {
  const el = pageEl, s = load(), H = s.habits, now = new Date(), { y, m } = view;
  const cur = y === now.getFullYear() && m === now.getMonth(), DAYS = new Date(y, m + 1, 0).getDate(), todayN = cur ? now.getDate() : 0, last = cur ? todayN : DAYS;
  // back up to a year (or further, if a habit already goes back further), so past days can be filled in; forward up to this month
  const yearAgo = dayKey(new Date(now.getFullYear() - 1, now.getMonth(), 1));
  const firstMonth = H.reduce((a, h) => h.created < a ? h.created : a, yearAgo).slice(0, 7), here = `${y}-${pad(m + 1)}`;
  const canBack = here > firstMonth, canFwd = !cur;
  const plus = H.length < MAX, cols = H.length + (plus ? 1 : 0);
  let g = `<div class="gb" style="--h:${cols}"><span class="hd"></span>` + H.map(h => `<span class="hd"><button type="button" data-edit="${h.id}">${esc(h.name)}</button></span>`).join('') +
    (plus ? `<span class="hd add"><button type="button" data-add aria-label="Add a habit">+</button></span>` : '');
  g += `<span class="ic" style="border-left:0"></span>` + H.map(h => `<span class="ic">${drawIcon(h.icon)}${TAG[h.freq] ? `<i class="tag">${TAG[h.freq]}</i>` : ''}</span>`).join('') + (plus ? '<span class="ic"></span>' : '');
  for (let d = 1; d <= DAYS; d++) { const dt = new Date(y, m, d), k = dayKey(dt), wd = WD[dt.getDay()], fut = cur && d > todayN ? ' fut' : '', t = d === todayN ? ' row-today' : '';
    // a weekly habit's week starts on Sunday: a slightly heavier line there in its column
    const wk = wd === 'Su' && d > 1 ? ' wk0' : '';
    g += `<span class="dl${fut}${d === todayN ? ' today' : ''}${t}">${d}<small>${wd}</small></span>` +
      H.map(h => { const done = h.done.includes(k);
        const can = !fut ? ` data-h="${h.id}" data-k="${k}"` : '';   // today and any day before it can be marked here (tap, then confirm), even before the habit was added
        return `<span class="c${fut}${t}${h.freq !== 'day' && !done && k >= h.created && covered(h, dt) ? ' cov' : ''}${h.freq === 'week' ? wk : ''}"${can}>${done ? X(h.id * 40 + d) : ''}</span>`; }).join('') +
      (plus ? `<span class="c new${t}"></span>` : ''); }
  g += `<span class="tot lab">done</span>` + H.map(h => `<span class="tot">${total(h, y, m, last, todayN)}</span>`).join('') + (plus ? '<span class="tot new"></span>' : '');
  const asOf = cur ? now : new Date(y, m, DAYS);
  g += `<span class="tot lab st">in a row</span>` + H.map(h => `<span class="tot st">${streak(h, asOf, cur)}</span>`).join('') + (plus ? '<span class="tot st new"></span>' : '') + '</div>';
  el.innerHTML = `<div class="hb"><h1 class="title">Habits</h1>
    <div class="mhead"><button type="button" class="mv" data-mv="-1" aria-label="Last month"${canBack ? '' : ' hidden'}>‹</button>${MONTHS[m]} ${y}<button type="button" class="mv" data-mv="1" aria-label="Next month"${canFwd ? '' : ' hidden'}>›</button></div>
    <div class="view">${g}</div>
    <p class="hnote">Tap + to add a habit (up to ${MAX}); tap a habit's name to change or remove it. Habits show up on Home as to-dos: X one out there and it's marked here. You can also tap a box here, then ✓ to mark it (or take a mark back). Weekly ones ("wk") stay on Home until they're done that week, monthly ones ("mo") until they're done that month.</p></div>`;
  const hb = el.firstElementChild;
  hb.addEventListener('click', e => {
    const mv = e.target.closest('[data-mv]');
    if (mv) { const d = new Date(view.y, view.m + +mv.dataset.mv, 1); view = { y: d.getFullYear(), m: d.getMonth() }; return draw(); }
    if (e.target.closest('[data-add]')) return openCard(null);
    const ed = e.target.closest('[data-edit]'); if (ed) return openCard(+ed.dataset.edit);
    const c = e.target.closest('.c[data-k]'); if (c) ask(c);
  });
  snap(); document.fonts.ready.then(snap);
}
// snap the tracker onto the paper's lines (10px across and 12px down the page, every 19.5px), centred. It's measured
// on screen, which is only right while the page lies flat: from the menu the page is drawn while it's still turned,
// so until it's flat it keeps checking each frame (for up to 3 s) and snaps once it is.
const CELL = 19.5, OX = 10, OY = 12;
let snapTry = 0;
function snap() { const g = document.querySelector('.hb .gb'), leaf = g?.closest('.leaf'); if (!leaf) return;
  const l = leaf.getBoundingClientRect(), flat = Math.abs(l.width - leaf.offsetWidth) < .5 && Math.abs(l.height - leaf.offsetHeight) < .5 && !document.body.classList.contains('open');
  if (!flat) { const me = ++snapTry, t0 = performance.now(), again = () => { if (me !== snapTry) return;
      const r = leaf.getBoundingClientRect(); if (Math.abs(r.width - leaf.offsetWidth) < .5 && Math.abs(r.height - leaf.offsetHeight) < .5 && !document.body.classList.contains('open')) return snap();
      if (performance.now() - t0 < 3000) requestAnimationFrame(again); };
    return requestAnimationFrame(again); }
  snapTry++;
  g.style.marginLeft = g.style.marginTop = '0px';
  const r = g.getBoundingClientRect(), x = r.left - l.left, yy = r.top - l.top;
  const k = Math.round(((l.width - r.width) / 2 - OX) / CELL);
  g.style.marginLeft = (OX + k * CELL - x).toFixed(2) + 'px';
  g.style.marginTop = ((((OY - yy) % CELL) + CELL) % CELL).toFixed(2) + 'px'; }
addEventListener('resize', snap);

// ---- marking a box on the tracker (decided 2026-12-19, "option 2"): a tap only circles the box in pencil and asks
// "Mark Tue Dec 16?" with a written ✓ and ✗. Only ✓ marks it (or takes the mark back). A stray tap, ✗, tapping
// anywhere else, scrolling, or leaving it a few seconds: the circle fades away in 3 drawings and nothing changes. ----
const WDL = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
let askEl = null, askCell = null, askTimer = 0;
function ask(cell) {
  if (askCell === cell) return;
  dismiss(true);
  const id = +cell.dataset.h, k = cell.dataset.k, h = load().habits.find(x => x.id === id); if (!h) return;
  const d = parse(k), done = h.done.includes(k), label = `${WDL[d.getDay()]} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
  askCell = cell; cell.classList.add('ask');
  askEl = document.createElement('div'); askEl.className = 'hask'; askEl.setAttribute('role', 'dialog');
  askEl.innerHTML = `<b>${done ? 'Take back' : 'Mark'} ${label}?</b><small>${esc(h.name)}</small>
    <span class="yn"><button type="button" data-yes aria-label="Yes">✓</button><button type="button" data-no aria-label="No">✗</button></span>`;
  document.body.appendChild(askEl);
  // just under the box (or above it near the bottom of the screen), kept on screen
  const r = cell.getBoundingClientRect(), w = askEl.offsetWidth, hgt = askEl.offsetHeight;
  const left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
  const top = r.bottom + 8 + hgt < innerHeight - 8 ? r.bottom + 8 : r.top - 8 - hgt;
  askEl.style.left = left + 'px'; askEl.style.top = top + 'px';
  askEl.addEventListener('click', e => { e.stopPropagation();
    if (e.target.closest('[data-yes]')) { markHabit(id, d, !done); dismiss(true); draw(); }
    else if (e.target.closest('[data-no]')) dismiss(); });
  askTimer = setTimeout(() => dismiss(), 9000);
}
async function dismiss(now) {
  clearTimeout(askTimer); const el = askEl, cell = askCell; askEl = askCell = null; if (!el) return;
  if (now) { el.remove(); cell.classList.remove('ask'); return; }
  el.classList.add('fade'); cell.classList.add('fade');
  await wait(501); el.remove(); cell.classList.remove('ask', 'fade');
}
// anything else tapped, or the page scrolled: the question goes away
document.addEventListener('pointerdown', e => { if (askEl && !askEl.contains(e.target) && e.target.closest('.c[data-k]') !== askCell) dismiss(); }, true);
addEventListener('scroll', () => { if (askEl) dismiss(); }, true);

// ---- the habit card: add one, or change / remove one (a note card over the page, lands in 3 drawings) ----
const TICK = 125, wait = ms => new Promise(r => setTimeout(r, ms));
let card, veil, editing = null, pickedIcon = null, pickedFreq = 'day';
function makeCard() {
  if (card) return;
  veil = document.createElement('div'); veil.className = 'hveil'; document.body.appendChild(veil);
  card = document.createElement('div'); card.className = 'hcard'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Habit'); document.body.appendChild(card);
  card.addEventListener('input', okState);
  card.addEventListener('click', e => {
    const fq = e.target.closest('[data-freq]');
    if (fq) { pickedFreq = fq.dataset.freq; card.querySelectorAll('[data-freq]').forEach(b => b.classList.toggle('on', b === fq)); return; }
    const ic = e.target.closest('[data-icon]');
    if (ic) { pickedIcon = ic.dataset.icon; card.querySelectorAll('[data-icon]').forEach(b => b.classList.toggle('on', b === ic)); okState(); return; }
    const act = e.target.closest('[data-act]')?.dataset.act; if (!act) return;
    if (act === 'cancel') return closeCard();
    const s = load();
    if (act === 'rm') { s.habits = s.habits.filter(x => x.id !== editing); save(s); closeCard(); draw(); return; }
    if (act === 'ok') { const name = card.querySelector('.hname').value.trim(); if (!name || !pickedIcon) return;
      const h = s.habits.find(x => x.id === editing);
      if (h) Object.assign(h, { name, icon: pickedIcon, freq: pickedFreq });
      else s.habits.push({ id: s.next++, name, icon: pickedIcon, freq: pickedFreq, created: dayKey(new Date()), done: [] });
      save(s); closeCard(); draw(); }
  });
  veil.addEventListener('click', closeCard);
}
async function openCard(id) {
  makeCard();
  const h = id ? load().habits.find(x => x.id === id) : null; if (id && !h) return;
  editing = h ? h.id : null; pickedIcon = h ? h.icon : null; pickedFreq = h ? h.freq : 'day';
  card.innerHTML = `<h2>${h ? 'Change habit' : 'New habit'}</h2>
    <input class="hname" maxlength="18" placeholder="What's the habit?" value="${h ? esc(h.name) : ''}" autocomplete="off">
    <p class="lbl">How often?</p>
    <div class="freq">${Object.entries(FREQ).map(([k, label]) => `<button type="button" data-freq="${k}" class="${k === pickedFreq ? 'on' : ''}">${label}</button>`).join('')}</div>
    <p class="lbl">Pick an icon</p>
    <div class="icons">${ICONS.map(([k, label]) => `<button type="button" data-icon="${k}" class="${k === pickedIcon ? 'on' : ''}" aria-label="${label}">${drawIcon(k, 26)}<span>${label}</span></button>`).join('')}</div>
    <div class="acts">${h ? '<button type="button" class="rm" data-act="rm">Remove</button>' : '<button type="button" data-act="cancel">Cancel</button>'}
      <span style="display:flex;gap:8px">${h ? '<button type="button" data-act="cancel">Cancel</button>' : ''}<button type="button" class="go" data-act="ok">${h ? 'Save' : 'Add'}</button></span></div>`;
  veil.classList.add('on'); okState();
  for (const s of ['s1', 's2', 's3']) { card.className = 'hcard ' + s; await wait(TICK); }
  if (!h) card.querySelector('.hname').focus();
}
async function closeCard() { for (const s of ['s2', 's1']) { card.className = 'hcard ' + s; await wait(TICK); } card.className = 'hcard'; veil.classList.remove('on'); editing = null; }
function okState() { const ok = card.querySelector('[data-act="ok"]'), name = card.querySelector('.hname').value.trim(); ok.toggleAttribute('disabled', !name || !pickedIcon); }
