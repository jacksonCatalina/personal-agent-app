// Pages. Every page lives inside the same frame (index.html): the manila journal page, which scrolls, with the
// inside-cover menu underneath that opens by turning the page from the top-left corner. A page only supplies what's
// written on it: a title (the handwritten heading; heading:false hides it) and a render(el) that fills #page.
// Each page gets built one step at a time.
import { getSettings, setSetting, timeOfDay, guyFor, SEASONS, GUYS, TIMES } from './settings.js';
import { mountScene, stopScene } from './scene.js';
import { renderCalendar } from './calendar.js';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const pad = n => String(n).padStart(2, '0');
// Jackson's journal date format: "Sunday 11-29-26"
const journalDate = d => `${DAYS[d.getDay()]} ${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${String(d.getFullYear()).slice(2)}`;

export const PAGES = {
  // Today: the taped-in landscape at the top of the page, for the chosen season and the time of day right now,
  // with the day written in its sky
  // The living scene sits on top of the picture: fish in the pond, the fisherman, his pile and the plants (js/scene.js).
  today: { title: 'Home', heading: false, render: el => {
    const now = new Date(), S = getSettings(), season = S.season, time = timeOfDay(now), guy = guyFor(S);
    el.innerHTML = `<figure class="scene ${time}" data-scene="${season}-${time}-${guy}">
      <img src="assets/scenes/${season}-${time}.webp" width="390" height="430" alt="The lake and cabin, ${season}, ${time === 'sunset' ? 'sunrise or sunset' : time}" decoding="async">
      <figcaption class="sky-date"><u>${journalDate(now)}</u></figcaption></figure>` +
      (S.testButtons ? `<div class="choices scene-test"><button type="button" data-t="add">Add a to-do</button><button type="button" data-t="check">Check one off</button></div>` : '');
    mountScene(el.querySelector('.scene'), { season, time, guy });
    el.querySelector('.scene-test')?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.t === 'add') window.fieldScene?.addTodo(); else window.fieldScene?.checkOff(); });
  } },
  // Calendar: month view, week rundown and day pages (js/calendar.js); it writes its own heading
  sched: { title: 'Calendar', heading: false, render: el => renderCalendar(el) },
  theo:  { title: 'Theocratic', render: el => { el.innerHTML = ''; } },
  money: { title: 'Finances', render: el => { el.innerHTML = ''; } },
  // Settings for the scene on Home: season, a fisherman for each season, time of day, and test buttons
  settings: { title: 'Settings', render: el => {
    const S = getSettings();
    const group = (key, name, opts, note = '') => `<section class="setting"><h2 class="setting-name">${name}</h2>
      <div class="choices" role="radiogroup" aria-label="${name}" data-key="${key}">${opts.map(([k, label]) =>
        `<button type="button" role="radio" aria-checked="${String(S[key]) === String(k)}" data-v="${k}">${label}</button>`).join('')}</div>${note ? `<p class="setting-note">${note}</p>` : ''}</section>`;
    el.innerHTML = group('season', 'Season', SEASONS) +
      group('summerGuy', 'Summer fisherman', GUYS.summer) +
      group('winterGuy', 'Winter fisherman', GUYS.winter) +
      group('time', 'Time of day', TIMES, 'Follow the clock: night, sunrise and sunset, and midday change with the time.') +
      group('testButtons', 'Test buttons', [[false, 'Off'], [true, 'On']], 'Shows "Add a to-do" and "Check one off" under the scene, to try it before the to-dos are hooked up.');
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
  p.render(document.getElementById('page'));
  document.getElementById('content').scrollTop = 0;
  document.title = `${p.title} · Field Notes`;
}
// Today follows the clock: redraw it when the app comes back to the front, and every few minutes while it's open
const refreshToday = () => { if (current !== 'today') return;
  const s = document.querySelector('.scene'), want = `${getSettings().season}-${timeOfDay()}-${guyFor()}`;
  const dateNow = journalDate(new Date()), dateShown = document.querySelector('.sky-date')?.textContent;
  if (!s || s.dataset.scene !== want || dateShown !== dateNow) PAGES.today.render(document.getElementById('page')); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshToday(); });
setInterval(refreshToday, 5 * 60 * 1000);
