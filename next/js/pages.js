// Pages. Every page lives inside the same frame (index.html): the manila journal page, which scrolls, with the
// inside-cover menu underneath that opens by turning the page from the top-left corner. A page only supplies what's
// written on it: a title (the handwritten heading; heading:false hides it) and a render(el) that fills #page.
// Each page gets built one step at a time.
import { getSettings, setSetting, timeOfDay, guyFor, SEASONS, GUYS, TIMES } from './settings.js';
import { stopScene } from './scene.js';
import { renderCalendar } from './calendar.js';
import { renderHome, journalDate } from './home.js';
import { renderCabin } from './cabin.js';
import { renderHabits } from './habits.js';
import { renderTheo } from './theo.js';
import { renderFinances } from './finances.js';

const go = key => dispatchEvent(new CustomEvent('fn:go', { detail: key }));

export const PAGES = {
  // Home: the taped-in landscape with the living scene (fish, fisherman, pile, plants) and the day in its sky, then
  // today's to-dos, today's schedule and the next few days (js/home.js). "Coming up" opens the Calendar.
  today: { title: 'Home', heading: false, render: el => renderHome(el, { onCalendar: () => go('sched'), onCabin: () => go('cabin') }) },
  // the cabin: an Easter egg, in through the cabin in Home's scene, not in the menu (js/cabin.js)
  cabin: { title: 'The cabin', heading: false, render: el => renderCabin(el, { onBack: () => go('today') }) },
  // Calendar: month view, week rundown and day pages (js/calendar.js); it writes its own heading
  sched: { title: 'Calendar', heading: false, render: el => renderCalendar(el) },
  // Theocratic: assignments, LDC, responsibilities and dates behind cloth-tape tabs (js/theo.js)
  theo:  { title: 'Theocratic', render: el => renderTheo(el) },
  // Finances: card budget, month ledger, payoffs and history behind cloth-tape tabs (js/finances.js)
  money: { title: 'Finances', render: el => renderFinances(el) },
  // Habits: a month tracker on the paper's grid; the habit to-dos on Home mark it (js/habits.js); it writes its own heading
  habits: { title: 'Habits', heading: false, render: el => renderHabits(el) },
  // Settings for the scene on Home: season, a fisherman for each season, and time of day
  settings: { title: 'Settings', render: el => {
    const S = getSettings();
    const group = (key, name, opts, note = '') => `<section class="setting"><h2 class="setting-name">${name}</h2>
      <div class="choices" role="radiogroup" aria-label="${name}" data-key="${key}">${opts.map(([k, label]) =>
        `<button type="button" role="radio" aria-checked="${String(S[key]) === String(k)}" data-v="${k}">${label}</button>`).join('')}</div>${note ? `<p class="setting-note">${note}</p>` : ''}</section>`;
    el.innerHTML = group('season', 'Season', SEASONS) +
      group('summerGuy', 'Summer fisherman', GUYS.summer) +
      group('winterGuy', 'Winter fisherman', GUYS.winter) +
      group('time', 'Time of day', TIMES, 'Follow the clock: night, sunrise and sunset, and midday change with the time.');
    el.querySelectorAll('.choices').forEach(c => c.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      const v = b.dataset.v; setSetting(c.dataset.key, v === 'true' ? true : v === 'false' ? false : v); PAGES.settings.render(el); }));
  } },
};

let current = 'today';
// show a page in the frame: set its heading, draw its contents, start at the top
export function showPage(key) {
  current = PAGES[key] ? key : 'today';
  if (current !== 'today') stopScene();   // the scene only runs while Home is showing
  const p = PAGES[current], where = document.getElementById('where');
  where.textContent = p.title; where.hidden = p.heading === false;
  document.querySelectorAll('.theo-only').forEach(n => n.remove());   // a page's own extras on the paper (Theocratic's tabs)
  document.body.dataset.page = current;
  const ready = p.render(document.getElementById('page'));
  document.getElementById('content').scrollTop = 0;
  document.title = `${p.title} · Field Notes`;
  return Promise.resolve(ready);   // resolves when the page has finished drawing (Home: once its scene is in)
}
// Today follows the clock: redraw it when the app comes back to the front, and every few minutes while it's open
const refreshToday = () => { if (current !== 'today') return;
  const s = document.querySelector('.scene'), want = `${getSettings().season}-${timeOfDay()}-${guyFor()}`;
  const dateNow = journalDate(new Date()), dateShown = document.querySelector('.sky-date')?.textContent;
  if (!s || s.dataset.scene !== want || dateShown !== dateNow) PAGES.today.render(document.getElementById('page')); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshToday(); });
setInterval(refreshToday, 5 * 60 * 1000);
