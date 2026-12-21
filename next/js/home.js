// Home: the taped-in scene (js/scene.js) with today's to-dos under it, then today's schedule and the next few days.
// Checking a to-do off X's out its box and scribbles out the words in 3 drawings at the app's beat, then the fisherman
// catches a fish. Checked to-dos stay checked (and can be un-checked) until midnight; then they're locked in as done
// and leave Home. Empty until the real to-dos and calendar are hooked up.
import { getSettings, timeOfDay, guyFor } from './settings.js';
import { mountScene } from './scene.js';
import { habitsForDay, markHabit } from './habits.js';
import { eventsOn } from './calendar.js';
import { billsDue, markBill } from './bills.js';
import { catOf } from './todos.js';
import { cached, parseTasks, doneToday, updateFile, completeTask, uncompleteTask, ymd } from './data.js';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const pad = n => String(n).padStart(2, '0');
// Jackson's journal date format: "Sunday 11-29-26"
export const journalDate = d => `${DAYS[d.getDay()]} ${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${String(d.getFullYear()).slice(2)}`;
const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const TICK = 167, wait = ms => new Promise(r => setTimeout(r, ms));

// ---- the real items: read from tasks.md in the private notes repo (js/data.js), hooked up 2026-12-20 ----
// Today's calendar items come from js/calendar.js eventsOn (iPhone calendar snapshot + congregation dates), 2026-12-20
const BL_SHOW = 3;  // how many backlog lines show before "+ N more"
// sort tasks.md into Home's lists: to do now (due today or overdue, or a prep to-do whose "from" day has come),
// coming up (due in the next 7 days), and the backlog (no date). What was checked off today stays, checked.
function fromTasks(now) {
  const md = cached('tasks.md'), today = ymd(now), todos = [], soon = [], backlog = [];
  const days = s => { const [y, m, d] = s.split('-').map(Number); return Math.round((new Date(y, m - 1, d) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5); };
  const short = s => { const [y, m, d] = s.split('-').map(Number); return `${SHORT[new Date(y, m - 1, d).getDay()]} ${m}/${d}`; };
  const add = (t, done) => {
    if (t.from && t.from > today) return;
    // highlighted like the calendar: theocratic green, money blue (the rest plain), everywhere on Home (2026-12-20)
    const cat = { theo: 'theo', money: 'money' }[catOf(t)];
    if (t.backlog) { backlog.push({ what: t.text, added: t.added, line: t.line, done, pri: t.pri, cat }); return; }
    const n = days(t.due);
    if (n <= 0 || (t.from && t.from <= today)) todos.push({ what: t.text, line: t.line, done, pri: t.pri, late: n < 0, cat,
      note: n < 0 ? `was due ${short(t.due)}` : n > 0 ? `due ${short(t.due)}` : '' });
    else if (n <= 7 && !done) soon.push([n, t.text, t.pri, cat]);
  };
  parseTasks(md).forEach(t => add(t, false));
  doneToday(md, today).forEach(t => add(t, true));
  // monthly bills (js/bills.js): due or late and not paid → To do (late ones stay, red, until checked: they must not be
  // missed); paid today → stays checked till midnight; due in the next 7 days → Coming up
  billsDue(now, 7).forEach(b => { const n = days(b.due);
    if (b.paid) { if (b.paid === today) todos.push({ what: b.what, bill: b.key, done: true, pri: b.imp, cat: 'money', note: '' }); return; }
    if (n <= 0) todos.push({ what: b.what, bill: b.key, done: false, cat: 'money', pri: n < 0 ? 2 : b.imp, late: n < 0, note: n < 0 ? `was due ${short(b.due)}` : 'due today' });
    else soon.push([n, b.what, b.imp, 'money']); });
  todos.sort((a, b) => b.pri - a.pri || (b.late - a.late));
  backlog.sort((a, b) => (b.added || '').localeCompare(a.added || ''));
  return { todos, soon: soon.sort((a, b) => a[0] - b[0]), backlog };
}
// writing a check (or un-check) back to tasks.md, one at a time in the order tapped
let writes = Promise.resolve();
const writeCheck = (line, on, what) => (writes = writes.then(() =>
  updateFile('tasks.md', md => on ? completeTask(md, line) : uncompleteTask(md, line), `${on ? 'Done' : 'Not done'}: ${what} (from phone)`))
  .catch(e => console.warn('could not save the check', e.message)));

// ---- what's checked today ----
// { date, checked: [today's checked to-dos], done: [locked in on earlier days] }. On a new day, yesterday's checks
// are locked in. 
const KEY = 'fn.home';
function loadState(today) {
  let st; try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { st = null; }
  st = st && Array.isArray(st.checked) ? st : { date: today, checked: [], done: [] };
  if (st.date !== today) { st.done.push(...st.checked); st.checked = []; st.date = today; }


  localStorage.setItem(KEY, JSON.stringify(st));
  return st;
}

// ---- the pen marks ----
// a little random number generator seeded from the words, so each line's marks look the same every time
export const seeded = (txt, k) => { let s = [...txt].reduce((a, c) => a * k + c.charCodeAt(0) | 0, 7) >>> 0; return () => (s = (s * 1103515245 + 12345) >>> 0) / 4294967296; };
// the box, and the X that goes in it (two strokes, drawn one after the other)
const BOX = `<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M3.4 6.2 C3 10.5 3.3 15 3.6 19.4 C8 19.8 12.6 19.6 17.3 19.9 C17.6 15.3 17.4 10.6 17.6 6 C13 5.6 8.1 6 3.4 6.2 Z" fill="none" stroke="#1d1812" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>
  <path class="x1" d="M5.6 8.3 C8.6 11.2 12.4 14.8 15.6 17.9" fill="none" stroke="#1d1812" stroke-width="2.1" stroke-linecap="round"/>
  <path class="x2" d="M15.4 7.9 C12.6 11.4 9 14.6 5.9 18.1" fill="none" stroke="#1d1812" stroke-width="2.1" stroke-linecap="round"/></svg>`;
// the scribble-out: a few quick passes back and forth, each slanting and bowing a little, stopping short of or running
// past the ends by a different amount, with slightly rounded turns. The ends trail off in lighter ink; all solid ink.
function scribble(txt, width) {
  const r = seeded(txt, 31), W = Math.max(40, width || txt.length * 11), n = 4 + (r() < .5 ? 1 : 0);
  let x = -3 + r() * 6, y = 5 + r() * 10, d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
  for (let i = 0; i < n; i++) { const right = i % 2 === 0, x1 = right ? W - 8 + r() * 14 : -6 + r() * 14;
    const y1 = Math.max(2, Math.min(18, y < 10 ? 10 + r() * 7 : 3 + r() * 7)), bow = (r() - .5) * 7;
    d += ` Q${((x + x1) / 2 + (r() - .5) * W * .2).toFixed(1)} ${((y + y1) / 2 + bow).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`; x = x1; y = y1;
    if (i < n - 1) { const fx = x + (right ? -2 - r() * 3 : 2 + r() * 3), fy = y + (y < 10 ? 2 + r() * 4 : -2 - r() * 4);
      d += ` Q${(x + (right ? 3 : -3)).toFixed(1)} ${((y + fy) / 2).toFixed(1)} ${fx.toFixed(1)} ${fy.toFixed(1)}`; x = fx; y = fy; } }
  const p = (w, c, dash) => `<path d="${d}" pathLength="100" fill="none" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg viewBox="0 0 ${W} 20" preserveAspectRatio="none" aria-hidden="true" style="overflow:visible">${p(1, '#9a8f78')}${p(1.3, '#5e5546', '0 1.2 97.6 1.2')}${p(1.6, '#2e271e', '0 2.6 94.8 2.6')}</svg>`;
}
// a to-do that wraps onto two lines gets its own scribble on each line (Jackson, 2026-12-20: one scribble across both
// looked bad). The lines are measured where the words actually fall, so this runs after drawing and when fonts load.
function layStrikes(root) {
  root.querySelectorAll('.todo .w').forEach(w => { const tx = w.querySelector('.tx'), st = w.querySelector('.strike'); if (!tx || !st) return;
    const range = document.createRange(); range.selectNodeContents(tx);
    const box = w.getBoundingClientRect(), lines = [];
    for (const r of range.getClientRects()) { if (r.width < 2) continue;   // one rect per line of words (merge pieces on the same line)
      const last = lines[lines.length - 1];
      if (last && Math.abs(last.top - r.top) < r.height / 2) { last.right = Math.max(last.right, r.right); last.left = Math.min(last.left, r.left); }
      else lines.push({ left: r.left, right: r.right, top: r.top, h: r.height }); }
    const key = lines.map(l => `${Math.round(l.left - box.left)},${Math.round(l.right - l.left)},${Math.round(l.top - box.top)}`).join('|');
    if (st.dataset.key === key) return; st.dataset.key = key;
    const txt = tx.textContent;
    st.innerHTML = lines.map((l, i) => `<span class="ln" style="left:${(l.left - box.left - 4).toFixed(1)}px;width:${(l.right - l.left + 8).toFixed(1)}px;top:${(l.top - box.top + l.h * .16).toFixed(1)}px;height:${(l.h * .76).toFixed(1)}px">${scribble(txt + i, l.right - l.left)}</span>`).join(''); });
}
// hand-placed: every line sits a touch left or right of the margin and tilts a hair, like writing down a page by hand
export const hand = (txt, rot = .6) => { const r = seeded(txt, 33);
  return ` style="translate:${((r() - .4) * 6).toFixed(1)}px ${((r() - .5) * 1.6).toFixed(1)}px;rotate:${((r() - .5) * rot * 2).toFixed(2)}deg"`; };
export const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// when the app opens, the fisherman holds his ready-to-cast pose while the page loads; once it's shown
// (main.js calls pageShown) he waits a moment, then casts
let opened; const coverOpened = new Promise(r => { opened = r; });
export const pageShown = () => opened();
const CAST_WAIT = 15 * TICK;   // the moment he waits, ready to cast, after the page is in (about 2.5 s)
let firstRender = true;

// where the cabin sits in the scene picture (the same spot in every season and time), as fractions of the picture
const CABIN = { x0: .21, x1: .44, y0: .33, y1: .49 };
// draw Home into el. onTodos: open the To-dos page (tap "Coming up", 2026-12-20). onCabin: go inside the cabin (tap the cabin).
export function renderHome(el, { onTodos, onCabin } = {}) {
  const now = new Date(), today = dayKey(now), st = loadState(today), save = () => localStorage.setItem(KEY, JSON.stringify(st));
  const S = getSettings(), season = S.season, time = timeOfDay(now), guy = guyFor(S);
  const { todos, soon: SOON, backlog: BACKLOG } = fromTasks(now), TODAY = eventsOn(today);
  const T = n => { const d = new Date(now); d.setDate(d.getDate() + n); return d; };
  const todoHTML = t => { const on = t.done;
    return `<button type="button" class="it todo${on ? ' s3' : ''}" data-w="${esc(t.what)}" ${t.bill ? `data-bill="${esc(t.bill)}"` : `data-line="${esc(t.line)}"`} aria-pressed="${on}"${hand(t.what)}><span class="cb">${BOX}</span>` +
      `<span class="col"><span class="w"><span class="tx${t.cat ? ` hl c-${t.cat}` : ''}${t.pri ? ` pri${t.pri}` : ''}">${esc(t.what)}</span><span class="strike"></span></span>` +
      `${t.note ? `<span class="note${t.late ? ' late' : ''}">${esc(t.note)}</span>` : ''}</span></button>`; };
  // the habits to do today (js/habits.js): X-ing one out marks the Habits tracker; weekly / monthly ones say so
  const habits = habitsForDay(now);
  const habitHTML = h => `<button type="button" class="it todo${h.done ? ' s3' : ''}" data-h="${h.id}" aria-pressed="${h.done}"${hand(h.name)}><span class="cb">${BOX}</span>` +
    `<span class="col"><span class="w"><span class="tx">${esc(h.name)}</span><span class="strike"></span></span>` +
    `${h.freq !== 'day' ? `<span class="note">${h.freq === 'week' ? 'this week' : 'this month'}</span>` : ''}</span></button>`;
  const days = [...new Set(SOON.map(s => s[0]))];
  // the backlog (decided 2026-12-20): undated to-dos at the bottom of Home. Checking one off scribbles it out like a
  // to-do, but no fish (no deadline). Each says how long it's been waiting. Dating one moves it out (done by the agent).
  // Urgent (Jackson, 2026-12-20): undated !! to-dos get their own box near the top, under Today; the rest is "Someday"
  const urgent = BACKLOG.filter(t => t.pri === 2), backlog = BACKLOG.filter(t => t.pri !== 2);
  const waited = s => { const [y, m, d] = s.split('-').map(Number), n = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(y, m - 1, d)) / 864e5);
    return n < 1 ? 'added today' : n < 7 ? `${n} day${n > 1 ? 's' : ''}` : n < 60 ? `${Math.round(n / 7)} wk${n >= 11 ? 's' : ''}` : `${Math.round(n / 30)} mos`; };
  const blHTML = (t, i, all = false) => { const on = t.done;
    return `<button type="button" class="it todo bl${on ? ' s3' : ''}${!all && i >= BL_SHOW ? ' more' : ''}" data-w="${esc(t.what)}" data-line="${esc(t.line)}" aria-pressed="${on}"${hand(t.what)}><span class="cb">${BOX}</span>` +
      `<span class="col"><span class="w"><span class="tx${t.cat ? ` hl c-${t.cat}` : ''}${all ? ' pri2' : ''}">${esc(t.what)}</span><span class="strike"></span></span>` +
      `${t.added ? `<span class="note">${waited(t.added)}</span>` : ''}</span></button>`; };
  const urgentHTML = urgent.length ? `<h2 class="sec"${hand('Urgent', .8)}><u>Urgent</u> <small>${urgent.length} · no date</small></h2>
    ${urgent.map((t, i) => blHTML(t, i, true)).join('')}` : '';

  const first = firstRender; firstRender = false;
  el.innerHTML = `<div class="home"><figure class="scene ${time}" data-scene="${season}-${time}-${guy}">
      <img src="assets/scenes/${season}-${time}.webp" width="390" height="430" alt="The lake and cabin, ${season}, ${time === 'sunset' ? 'sunrise or sunset' : time}" decoding="async">
      <figcaption class="sky-date"><u>${journalDate(now)}</u></figcaption></figure>
    <div class="ink"><h2 class="sec"${hand('To do', .8)}><u>To do</u> <small class="left"></small></h2>
    ${todos.length || habits.length ? todos.map(todoHTML).join('') + habits.map(habitHTML).join('') : '<p class="empty">Nothing to do today.</p>'}
    <h2 class="sec"${hand('Today', .8)}><u>Today</u></h2>
    ${TODAY.length ? TODAY.map(e => `<div class="it"${hand(e.what)}><span class="tm">${e.time}</span><span class="w"><span class="tx hl c-${e.cat}">${e.what}</span></span></div>`).join('') : '<p class="empty">Nothing on the calendar.</p>'}
    ${urgentHTML}
    <button type="button" class="soon" aria-label="Coming up: open all to-dos"><b${hand('Coming up', .8)}><u>Coming up</u> <span class="go">all to-dos ›</span></b>${days.length ? '' : '<span class="row"><span>Nothing coming up.</span></span>'}${days.map(n =>
      SOON.filter(s => s[0] === n).map((s, i) => `<span class="row${i ? ' same' : ''}"${hand('soon' + n + s[1])}><span class="d">${i ? '' : SHORT[T(n).getDay()]}</span><span class="${[s[3] ? `hl c-${s[3]}` : '', s[2] ? `pri${s[2]}` : ''].join(' ').trim()}">${esc(s[1])}</span></span>`).join('')).join('')}</button>
    <h2 class="sec"${hand('Backlog', .8)}><u>Someday</u> <small>${backlog.length ? `${backlog.length} waiting` : ''}</small></h2>
    ${backlog.length ? backlog.map((t, i) => blHTML(t, i)).join('') : '<p class="empty">Nothing waiting.</p>'}
    ${backlog.length > BL_SHOW ? `<button type="button" class="blmore"${hand('blmore')}>+ ${backlog.length - BL_SHOW} more</button>` : ''}</div></div>`;
  const home = el.firstElementChild;
  layStrikes(home); document.fonts?.ready.then(() => layStrikes(home));
  new ResizeObserver(() => layStrikes(home)).observe(home);   // the page width changed: the words wrap differently
  // one fish in the pond for each to-do still to do (on a fresh day)
  // first open: he waits until the page is in, then a moment more; any later redraw of Home: just the moment
  const start = (first ? coverOpened : Promise.resolve()).then(() => wait(CAST_WAIT));
  const ready = mountScene(home.querySelector('.scene'), { season, time, guy, start, fish: todos.filter(t => !t.done).length + habits.filter(h => !h.done).length });

  const left = home.querySelector('.left'), count = () => { const n = home.querySelectorAll('.todo:not(.bl):not(.s3)').length; left.textContent = n ? `${n} left` : home.querySelector('.todo:not(.bl)') ? 'all done' : ''; };
  count();
  home.addEventListener('click', async e => {
    // the rest of the backlog unrolls (2 drawings)
    const more = e.target.closest('.blmore');
    if (more) { const rest = [...home.querySelectorAll('.bl.more')]; rest.slice(0, Math.ceil(rest.length / 2)).forEach(m => m.classList.remove('more'));
      more.remove(); await wait(TICK); rest.forEach(m => m.classList.remove('more')); return; }
    const b = e.target.closest('.todo');
    if (b) { if (b.dataset.busy) return; b.dataset.busy = 1;
      const on = !b.classList.contains('s3'), w = b.dataset.w; b.setAttribute('aria-pressed', on);
      if (b.dataset.h) markHabit(+b.dataset.h, now, on);   // a habit: marks (or un-marks) today on the tracker
      else if (b.dataset.bill) markBill(b.dataset.bill, on);   // a bill: this month marked paid (or not)
      else if (b.dataset.line) writeCheck(b.dataset.line, on, w);   // a to-do: checked off (or back on) in tasks.md
      if (on) layStrikes(b);
      const steps = on ? ['s1', 's2', 's3'] : ['s2', 's1', ''];
      for (const s of steps) { b.classList.remove('s1', 's2', 's3'); if (s) b.classList.add(s); await wait(TICK); }
      if (!b.classList.contains('bl')) { if (on) window.fieldScene?.checkOff(); else window.fieldScene?.addTodo(); }   // a fish is caught, or swims back (not for the backlog)
      delete b.dataset.busy; count(); return; }
    if (e.target.closest('.soon')) onTodos?.();
    const sc = e.target.closest('.scene');
    if (sc) { const r = sc.querySelector('img').getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
      if (fx > CABIN.x0 && fx < CABIN.x1 && fy > CABIN.y0 && fy < CABIN.y1) onCabin?.(); }
  });
  return ready;   // done once the picture, fisherman and fish are in (the page waits for this before inking in)
}
