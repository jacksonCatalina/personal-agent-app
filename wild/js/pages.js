// Pages. Every page lives inside the same frame (index.html): the manila journal page, which scrolls, with the
// inside-cover menu underneath that opens by turning the page from the top-left corner. A page only supplies what's
// written on it: a title (the handwritten heading; heading:false hides it) and a render(el) that fills #page.
// Each page gets built one step at a time.
import { applyInitials, who, WHO } from './initials.js';
import { getSettings, setSetting, timeOfDay, SEASONS, TIMES } from './settings.js';
import { stopScene } from './live.js';
import { VISTAS, vistaHTML, wake } from './vista.js';
import { mailCount, openMail } from './inbox.js';
import { renderCalendar } from './calendar.js';
import { renderHome, journalDate } from './home.js';
import { renderCabin } from './cabin.js';
import { renderHabits } from './habits.js';
import { renderTheo } from './theo.js';
import { renderFinances } from './finances.js';
import { renderTodos } from './todos.js';
import { getCfg, setCfg, isSetUp, readFile, sync } from './data.js';

const go = key => dispatchEvent(new CustomEvent('fn:go', { detail: key }));

// Settings → Sync: where the real data comes from (the private notes repo on GitHub). The token stays on this phone.
const escA = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function syncBox() { const c = getCfg() || {};
  return `<section class="setting sync"><h2 class="setting-name">Sync</h2>
    <p class="setting-note">Your to-dos and money come from your private notes on GitHub. This stays on this phone.</p>
    <label>GitHub owner<input name="owner" autocomplete="off" autocapitalize="off" spellcheck="false" value="${escA(c.owner || 'jacksonCatalina')}"></label>
    <label>Repo<input name="repo" autocomplete="off" autocapitalize="off" spellcheck="false" value="${escA(c.repo || 'personal-agent')}"></label>
    <label>Access token<input name="token" type="password" autocomplete="off" placeholder="github_pat_…" value="${escA(c.token || '')}"></label>
    <div class="sync-row"><button type="button" class="sync-save">Save &amp; sync</button></div>
    <p class="setting-note sync-msg">${isSetUp() ? 'Set up.' : 'Not set up yet.'}</p></section>`; }
function wireSync(el) { const box = el.querySelector('.sync'), msg = box.querySelector('.sync-msg');
  box.querySelector('.sync-save').addEventListener('click', async () => {
    const v = n => box.querySelector(`[name=${n}]`).value.trim();
    setCfg({ owner: v('owner'), repo: v('repo'), token: v('token') });
    msg.textContent = 'Syncing…';
    try { await readFile('tasks.md'); await sync(); msg.textContent = 'Synced. All set.'; }
    catch (e) { msg.textContent = e.message; } }); }

export const PAGES = {
  // Home: the taped-in landscape with the living scene (fish, fisherman, pile, plants) and the day in its sky, then
  // today's to-dos, today's schedule and the next few days (js/home.js). "Coming up" opens the Calendar.
  today: { title: 'Home', heading: false, render: el => renderHome(el, { onTodos: () => go('todos'), onCabin: () => go('cabin'), onMail: openMail, mail: mailCount(), again }) },
  // To-dos: every to-do by category, tap one to edit it (js/todos.js); opened from "Coming up" on Home
  todos: { title: 'To-dos', render: el => renderTodos(el) },
  // the cabin: an Easter egg, in through the cabin in Home's scene, not in the menu (js/cabin.js)
  cabin: { title: 'The cabin', heading: false, render: el => renderCabin(el, { onBack: () => go('today'), again }) },
  // Calendar: month view, week rundown and day pages (js/calendar.js); it writes its own heading
  sched: { title: 'Calendar', heading: false, render: el => renderCalendar(el, { again }) },
  // Theocratic: assignments, LDC, responsibilities and dates behind cloth-tape tabs (js/theo.js)
  theo:  { title: 'Theocratic', render: el => renderTheo(el) },
  // Finances: card budget, month ledger, payoffs and history behind cloth-tape tabs (js/finances.js)
  money: { title: 'Finances', render: el => renderFinances(el) },
  // Habits: a month tracker on the paper's grid; the habit to-dos on Home mark it (js/habits.js); it writes its own heading
  habits: { title: 'Habits', heading: false, render: el => renderHabits(el) },
  // Settings for the painting on Home: season and time of day
  settings: { title: 'Settings', render: el => {
    const S = { ...getSettings(), initials: who() };
    const group = (key, name, opts, note = '') => `<section class="setting"><h2 class="setting-name">${name}</h2>
      <div class="choices" role="radiogroup" aria-label="${name}" data-key="${key}">${opts.map(([k, label]) =>
        `<button type="button" role="radio" aria-checked="${String(S[key]) === String(k)}" data-v="${k}">${label}</button>`).join('')}</div>${note ? `<p class="setting-note">${note}</p>` : ''}</section>`;
    el.innerHTML = group('season', 'Season', SEASONS) +
      group('time', 'Time of day', TIMES, 'Follow the clock: night, sunrise and sunset, and midday change with the time.') +
      group('initials', 'Initials', WHO, 'On the cover, inside the book, and on the icon when you add it to a home screen.') + syncBox();
    wireSync(el);
    el.querySelectorAll('.choices').forEach(c => c.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      const v = b.dataset.v; setSetting(c.dataset.key, v === 'true' ? true : v === 'false' ? false : v); if (c.dataset.key === 'initials') applyInitials(); PAGES.settings.render(el); }));
  } },
};

let current = 'today', last = null, again = false;   // again: the same page redrawn with fresh data, so its scene doesn't stand up twice
// show a page in the frame: set its heading, draw its contents, start at the top
export function showPage(key) {
  current = PAGES[key] ? key : 'today'; again = current === last; last = current;
  if (current !== 'today') stopScene();   // Home's scene only runs while Home is showing
  const p = PAGES[current], where = document.getElementById('where');
  where.textContent = p.title; where.hidden = p.heading === false;
  document.querySelectorAll('.theo-only').forEach(n => n.remove());   // a page's own extras on the paper (Theocratic's tabs)
  document.body.dataset.page = current;
  // the page's painting, taped in above its heading (Home and the cabin have their own)
  const P = VISTAS[current]?.(getSettings()), old = document.getElementById('plate');
  if (!P || !again || old?.dataset.base !== P.base) { old?.remove(); if (P) { where.insertAdjacentHTML('beforebegin', vistaHTML(P)); const f = where.previousElementSibling; f.id = 'plate'; f.dataset.base = P.base; wake(f, P, { delay: 220 }); } }
  // what grows at the foot of the page matches the scene at its head
  const S = getSettings(), H = timeOfDay(), grow = { today: `front-${S.season}${H === 'midday' ? '' : '-' + H}`, money: 'front-coast', todos: 'front-library' }[current] || 'front-violets'; document.body.style.setProperty('--grow', `url(${new URL(`../assets/${grow}.webp`, import.meta.url).href})`);
  const ready = p.render(document.getElementById('page'));
  if (!again) document.getElementById('content').scrollTop = 0;
  document.title = `${p.title} · Field Notes`;
  return Promise.resolve(ready);   // resolves when the page has finished drawing (Home: once its scene is in)
}
// Today follows the clock: redraw it when the app comes back to the front, and every few minutes while it's open
const refreshToday = () => { if (current !== 'today') return;
  const s = document.querySelector('.vista[data-scene]'), want = `${getSettings().season}-${timeOfDay()}`;
  const dateNow = journalDate(new Date()), dateShown = document.querySelector('.sky-date')?.textContent;
  if (!s || s.dataset.scene !== want || dateShown !== dateNow) { again = !!s && s.dataset.scene === want; PAGES.today.render(document.getElementById('page')); } };
document.addEventListener('visibilitychange', () => { if (!document.hidden) { refreshToday(); sync(); } });
// fresh data arrived from GitHub: redraw the page showing if it uses it (not Settings, so typing isn't lost)
addEventListener('fn:synced', () => { window.fieldScene?.setMail(mailCount()); if (['today', 'money', 'theo', 'todos', 'sched', 'habits'].includes(current)) showPage(current); });
setInterval(sync, 10 * 60 * 1000);
setInterval(refreshToday, 5 * 60 * 1000);
