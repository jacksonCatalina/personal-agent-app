// Pages. Every page lives inside the same frame (index.html): the manila journal page, which scrolls, with the
// inside-cover menu underneath that opens by turning the page from the top-left corner. A page only supplies what's
// written on it: a title (the handwritten heading; heading:false hides it) and a render(el) that fills #page.
// Each page gets built one step at a time.
import { getSettings, setSetting, timeOfDay, SEASONS } from './settings.js';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const pad = n => String(n).padStart(2, '0');
// Jackson's journal date format: "Sunday 11-29-26"
const journalDate = d => `${DAYS[d.getDay()]} ${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${String(d.getFullYear()).slice(2)}`;

export const PAGES = {
  // Today: the taped-in landscape at the top of the page, for the chosen season and the time of day right now,
  // with the day written in its sky
  today: { title: 'Today', heading: false, render: el => {
    const now = new Date(), season = getSettings().season, time = timeOfDay(now);
    el.innerHTML = `<figure class="scene ${time}" data-scene="${season}-${time}">
      <img src="assets/scenes/${season}-${time}.webp" width="390" height="430" alt="The lake and cabin, ${season}, ${time === 'sunset' ? 'sunrise or sunset' : time}" decoding="async">
      <figcaption class="sky-date"><u>${journalDate(now)}</u></figcaption></figure>`;
  } },
  todo:  { title: 'To-dos', render: el => { el.innerHTML = ''; } },
  sched: { title: 'Schedule', render: el => { el.innerHTML = ''; } },
  theo:  { title: 'Theocratic', render: el => { el.innerHTML = ''; } },
  money: { title: 'Finances', render: el => { el.innerHTML = ''; } },
  settings: { title: 'Settings', render: el => {
    const cur = getSettings().season;
    el.innerHTML = `<section class="setting"><h2 class="setting-name">Season</h2>
      <div class="choices" role="radiogroup" aria-label="Season">${SEASONS.map(([k, name]) =>
        `<button type="button" role="radio" aria-checked="${k === cur}" data-season="${k}">${name}</button>`).join('')}</div>
      <p class="setting-note">The time of day follows the clock.</p></section>`;
    el.querySelector('.choices').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      setSetting('season', b.dataset.season); PAGES.settings.render(el); });
  } },
};

let current = 'today';
// show a page in the frame: set its heading, draw its contents, start at the top
export function showPage(key) {
  current = PAGES[key] ? key : 'today';
  const p = PAGES[current], where = document.getElementById('where');
  where.textContent = p.title; where.hidden = p.heading === false;
  p.render(document.getElementById('page'));
  document.getElementById('content').scrollTop = 0;
  document.title = `${p.title} · Field Notes`;
}
// Today follows the clock: redraw it when the app comes back to the front, and every few minutes while it's open
const refreshToday = () => { if (current !== 'today') return;
  const s = document.querySelector('.scene'), want = `${getSettings().season}-${timeOfDay()}`;
  const dateNow = journalDate(new Date()), dateShown = document.querySelector('.sky-date')?.textContent;
  if (!s || s.dataset.scene !== want || dateShown !== dateNow) PAGES.today.render(document.getElementById('page')); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshToday(); });
setInterval(refreshToday, 5 * 60 * 1000);
