// Home: the taped-in scene (js/scene.js) with today's to-dos under it, then today's schedule and the next few days.
// Checking a to-do off X's out its box and scribbles out the words in 3 drawings at the app's beat, then the fisherman
// catches a fish. Checked to-dos stay checked (and can be un-checked) until midnight; then they're locked in as done
// and leave Home. Sample items only until the real to-dos and calendar are hooked up.
import { getSettings, timeOfDay, guyFor } from './settings.js';
import { mountScene } from './scene.js';
import { habitsForDay, markHabit } from './habits.js';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const pad = n => String(n).padStart(2, '0');
// Jackson's journal date format: "Sunday 11-29-26"
export const journalDate = d => `${DAYS[d.getDay()]} ${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${String(d.getFullYear()).slice(2)}`;
const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const TICK = 167, wait = ms => new Promise(r => setTimeout(r, ms));

// ---- sample items (same kinds and categories as the Calendar) ----
const TODAY = [
  { time: '9:30 am', what: 'Field service', cat: 'theo' },
  { time: '1:00 pm', what: 'Lunch with the Smiths', cat: 'family' },
  { time: '6:00 pm', what: 'Sunday info input', cat: 'other' },
];
const TODOS = [
  { what: 'Clean out the truck', note: 'from yesterday', late: true },
  { what: 'Pay phone bill', note: 'due today', cat: 'money' },
  { what: 'Family worship', cat: 'theo' },
  { what: 'Buy printer paper' },
];
const SOON = [[1, '7:00 Midweek meeting'], [2, 'Rent due'], [2, '6:00 Dinner with Mom & Dad'], [4, '2:00 Dentist']];

// ---- what's checked today ----
// { date, checked: [today's checked to-dos], done: [locked in on earlier days] }. On a new day, yesterday's checks
// are locked in. (Samples only: once every sample is done, the list comes back so there's always something to try.)
const KEY = 'fn.home';
function loadState(today) {
  let st; try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { st = null; }
  st = st && Array.isArray(st.checked) ? st : { date: today, checked: [], done: [] };
  if (st.date !== today) { st.done.push(...st.checked); st.checked = []; st.date = today; }
  if (!TODOS.some(t => !st.done.includes(t.what))) st.done = [];
  localStorage.setItem(KEY, JSON.stringify(st));
  return st;
}

// ---- the pen marks ----
// a little random number generator seeded from the words, so each line's marks look the same every time
const seeded = (txt, k) => { let s = [...txt].reduce((a, c) => a * k + c.charCodeAt(0) | 0, 7) >>> 0; return () => (s = (s * 1103515245 + 12345) >>> 0) / 4294967296; };
// the box, and the X that goes in it (two strokes, drawn one after the other)
const BOX = `<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M3.4 6.2 C3 10.5 3.3 15 3.6 19.4 C8 19.8 12.6 19.6 17.3 19.9 C17.6 15.3 17.4 10.6 17.6 6 C13 5.6 8.1 6 3.4 6.2 Z" fill="none" stroke="#1d1812" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>
  <path class="x1" d="M5.6 8.3 C8.6 11.2 12.4 14.8 15.6 17.9" fill="none" stroke="#1d1812" stroke-width="2.1" stroke-linecap="round"/>
  <path class="x2" d="M15.4 7.9 C12.6 11.4 9 14.6 5.9 18.1" fill="none" stroke="#1d1812" stroke-width="2.1" stroke-linecap="round"/></svg>`;
// the scribble-out: a few quick passes back and forth, each slanting and bowing a little, stopping short of or running
// past the ends by a different amount, with slightly rounded turns. The ends trail off in lighter ink; all solid ink.
function scribble(txt) {
  const r = seeded(txt, 31), W = Math.max(40, txt.length * 11), n = 4 + (r() < .5 ? 1 : 0);
  let x = -3 + r() * 6, y = 5 + r() * 10, d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
  for (let i = 0; i < n; i++) { const right = i % 2 === 0, x1 = right ? W - 8 + r() * 14 : -6 + r() * 14;
    const y1 = Math.max(2, Math.min(18, y < 10 ? 10 + r() * 7 : 3 + r() * 7)), bow = (r() - .5) * 7;
    d += ` Q${((x + x1) / 2 + (r() - .5) * W * .2).toFixed(1)} ${((y + y1) / 2 + bow).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`; x = x1; y = y1;
    if (i < n - 1) { const fx = x + (right ? -2 - r() * 3 : 2 + r() * 3), fy = y + (y < 10 ? 2 + r() * 4 : -2 - r() * 4);
      d += ` Q${(x + (right ? 3 : -3)).toFixed(1)} ${((y + fy) / 2).toFixed(1)} ${fx.toFixed(1)} ${fy.toFixed(1)}`; x = fx; y = fy; } }
  const p = (w, c, dash) => `<path d="${d}" pathLength="100" fill="none" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg viewBox="0 0 ${W} 20" preserveAspectRatio="none" aria-hidden="true" style="overflow:visible">${p(1, '#9a8f78')}${p(1.3, '#5e5546', '0 1.2 97.6 1.2')}${p(1.6, '#2e271e', '0 2.6 94.8 2.6')}</svg>`;
}
// hand-placed: every line sits a touch left or right of the margin and tilts a hair, like writing down a page by hand
const hand = (txt, rot = .6) => { const r = seeded(txt, 33);
  return ` style="translate:${((r() - .4) * 6).toFixed(1)}px ${((r() - .5) * 1.6).toFixed(1)}px;rotate:${((r() - .5) * rot * 2).toFixed(2)}deg"`; };
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// when the app opens, the fisherman holds his ready-to-cast pose while the page loads; once it's shown
// (main.js calls pageShown) he waits a moment, then casts
let opened; const coverOpened = new Promise(r => { opened = r; });
export const pageShown = () => opened();
const CAST_WAIT = 15 * TICK;   // the moment he waits, ready to cast, after the page is in (about 2.5 s)
let firstRender = true;

// where the cabin sits in the scene picture (the same spot in every season and time), as fractions of the picture
const CABIN = { x0: .21, x1: .44, y0: .33, y1: .49 };
// draw Home into el. onCalendar: open the Calendar (from "Coming up"). onCabin: go inside the cabin (tap the cabin).
export function renderHome(el, { onCalendar, onCabin } = {}) {
  const now = new Date(), today = dayKey(now), st = loadState(today), save = () => localStorage.setItem(KEY, JSON.stringify(st));
  const S = getSettings(), season = S.season, time = timeOfDay(now), guy = guyFor(S);
  const todos = TODOS.filter(t => !st.done.includes(t.what));
  const T = n => { const d = new Date(now); d.setDate(d.getDate() + n); return d; };
  const todoHTML = t => { const on = st.checked.includes(t.what);
    return `<button type="button" class="it todo${on ? ' s3' : ''}" data-w="${esc(t.what)}" aria-pressed="${on}"${hand(t.what)}><span class="cb">${BOX}</span>` +
      `<span class="col"><span class="w"><span class="tx${t.cat ? ` hl c-${t.cat}` : ''}">${esc(t.what)}</span><span class="strike">${scribble(t.what)}</span></span>` +
      `${t.note ? `<span class="note${t.late ? ' late' : ''}">${esc(t.note)}</span>` : ''}</span></button>`; };
  // the habits to do today (js/habits.js): X-ing one out marks the Habits tracker; weekly / monthly ones say so
  const habits = habitsForDay(now);
  const habitHTML = h => `<button type="button" class="it todo${h.done ? ' s3' : ''}" data-h="${h.id}" aria-pressed="${h.done}"${hand(h.name)}><span class="cb">${BOX}</span>` +
    `<span class="col"><span class="w"><span class="tx">${esc(h.name)}</span><span class="strike">${scribble(h.name)}</span></span>` +
    `${h.freq !== 'day' ? `<span class="note">${h.freq === 'week' ? 'this week' : 'this month'}</span>` : ''}</span></button>`;
  const days = [...new Set(SOON.map(s => s[0]))];

  const first = firstRender; firstRender = false;
  el.innerHTML = `<div class="home"><figure class="scene ${time}" data-scene="${season}-${time}-${guy}">
      <img src="assets/scenes/${season}-${time}.webp" width="390" height="430" alt="The lake and cabin, ${season}, ${time === 'sunset' ? 'sunrise or sunset' : time}" decoding="async">
      <figcaption class="sky-date"><u>${journalDate(now)}</u></figcaption></figure>
    <div class="ink"><h2 class="sec"${hand('To do', .8)}><u>To do</u> <small class="left"></small></h2>
    ${todos.length || habits.length ? todos.map(todoHTML).join('') + habits.map(habitHTML).join('') : '<p class="empty">Nothing to do today.</p>'}
    <h2 class="sec"${hand('Today', .8)}><u>Today</u></h2>
    ${TODAY.length ? TODAY.map(e => `<div class="it"${hand(e.what)}><span class="tm">${e.time}</span><span class="w"><span class="tx hl c-${e.cat}">${esc(e.what)}</span></span></div>`).join('') : '<p class="empty">Nothing on the calendar.</p>'}
    <button type="button" class="soon" aria-label="Coming up: open the Calendar"><b${hand('Coming up', .8)}><u>Coming up</u> <span class="go">›</span></b>${days.map(n =>
      `<span class="row"${hand('soon' + n)}><span class="d">${SHORT[T(n).getDay()]}</span><span>${esc(SOON.filter(s => s[0] === n).map(s => s[1]).join(' · '))}</span></span>`).join('')}</button></div></div>`;
  const home = el.firstElementChild;
  // one fish in the pond for each to-do still to do (on a fresh day)
  // first open: he waits until the page is in, then a moment more; any later redraw of Home: just the moment
  const start = (first ? coverOpened : Promise.resolve()).then(() => wait(CAST_WAIT));
  const ready = mountScene(home.querySelector('.scene'), { season, time, guy, start, fish: todos.length - st.checked.filter(w => todos.some(t => t.what === w)).length + habits.filter(h => !h.done).length });

  const left = home.querySelector('.left'), count = () => { const n = home.querySelectorAll('.todo:not(.s3)').length; left.textContent = n ? `${n} left` : 'all done'; };
  count();
  home.addEventListener('click', async e => {
    const b = e.target.closest('.todo');
    if (b) { if (b.dataset.busy) return; b.dataset.busy = 1;
      const on = !b.classList.contains('s3'), w = b.dataset.w; b.setAttribute('aria-pressed', on);
      if (b.dataset.h) markHabit(+b.dataset.h, now, on);   // a habit: marks (or un-marks) today on the tracker
      else { st.checked = st.checked.filter(x => x !== w); if (on) st.checked.push(w); save(); }
      const steps = on ? ['s1', 's2', 's3'] : ['s2', 's1', ''];
      for (const s of steps) { b.classList.remove('s1', 's2', 's3'); if (s) b.classList.add(s); await wait(TICK); }
      if (on) window.fieldScene?.checkOff(); else window.fieldScene?.addTodo();   // a fish is caught, or swims back
      delete b.dataset.busy; count(); return; }
    if (e.target.closest('.soon')) onCalendar?.();
    const sc = e.target.closest('.scene');
    if (sc) { const r = sc.querySelector('img').getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
      if (fx > CABIN.x0 && fx < CABIN.x1 && fy > CABIN.y0 && fy < CABIN.y1) onCabin?.(); }
  });
  return ready;   // done once the picture, fisherman and fish are in (the page waits for this before inking in)
}
