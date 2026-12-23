// The menu, written on the inside of the cover: small ink icons with one color dot each, current page underlined.
const ICONS = {
  today: '<circle cx="11" cy="11" r="5.2"/><path d="M11 1.8v2.4M11 17.8v2.4M1.8 11h2.4M17.8 11h2.4M4.6 4.6l1.6 1.6M15.8 15.8l1.6 1.6M4.6 17.4l1.6-1.6M15.8 6.2l1.6-1.6"/>',
  todo: '<path d="M3 3.6C7 3 11.5 3.1 15.4 3.5C15.8 7.2 15.7 11.6 15.2 15.2C11 15.7 6.6 15.6 3.3 15.2C2.8 11.2 2.9 7.2 3 3.6Z"/><path d="M5.5 9.6L8.2 12.6L19 2.8"/>',
  sched: '<path d="M3 5.4C8 4.8 14 5 19 5.3C19.4 10 19.3 15 18.8 19C13.5 19.5 8 19.4 3.2 19C2.8 14.5 2.8 9.8 3 5.4Z"/><path d="M3.2 9.4H18.9M7.4 2.4V7M14.8 2.4V7M7 13.2h2M12 13.2h2M7 16.4h2"/>',
  theo: '<path d="M4 4.6C7 4 9.5 4.8 11 6.4C12.5 4.8 15 4 18 4.6V17.8C15 17.2 12.5 18 11 19.4C9.5 18 7 17.2 4 17.8Z"/><path d="M11 6.4V19.4"/>',
  settings: '<circle cx="11" cy="11" r="3.2"/><path d="M11 2.6v2.6M11 16.8v2.6M2.6 11h2.6M16.8 11h2.6M5 5l1.9 1.9M15.1 15.1L17 17M5 17l1.9-1.9M15.1 6.9L17 5"/><circle cx="11" cy="11" r="6.4"/>',
  // Habits: a little tracker grid with a couple of days X'd out
  habits: '<path d="M2.8 4.4C8.5 3.9 14 4 19.3 4.3C19.6 8.8 19.6 13.6 19.2 17.8C13.6 18.3 8 18.2 3 17.8C2.6 13.4 2.6 8.8 2.8 4.4Z"/><path d="M2.9 11.1H19.4M8.3 4.2V18M13.8 4.2V18"/><path d="M4.4 5.9L6.7 9.4M6.7 5.9L4.4 9.4M9.9 5.9L12.2 9.4M12.2 5.9L9.9 9.4"/>',
  fit: '<path d="M3.4 8.2V13.8M6.4 6.2V15.8M15.6 6.2V15.8M18.6 8.2V13.8M6.4 11H15.6"/>',
  money: '<path d="M2.8 6.6C8.5 6 14 6.2 19.4 6.5C19.7 9.6 19.6 13 19.2 16C13.6 16.5 8 16.4 3 16C2.6 13 2.6 9.8 2.8 6.6Z"/><circle cx="11" cy="11.3" r="2.6"/>'
};
// Settings isn't listed: it hides behind "Vol. 1" at the foot of the cover
export const SECTIONS = [['today', 'Home', '#d9a63e'], ['sched', 'Calendar', '#3f6a86'], ['theo', 'Theocratic', '#4f7a45'], ['money', 'Finances', '#8a5a2a'], ['habits', 'Habits', '#8e4a63'], ['fit', 'Fitness', '#b5687a']];

// draws the list into `el`; calls onPick(key) when a section is tapped
export function initMenu(el, onPick, current = 'today') {
  const draw = () => { el.innerHTML = SECTIONS.map(([k, name, c]) =>
    `<li><button type="button" data-k="${k}" class="${k === current ? 'on' : ''}"><span class="bud"><svg width="24" height="24" viewBox="0 0 22 22" fill="none" stroke="#43293a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>${k === current ? '<img src="../nature/art/violet.webp" alt="">' : ''}</span><span class="hand">${name}</span></button></li><li class="dash" aria-hidden="true"></li>`).join(''); };
  draw();
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; current = b.dataset.k; draw(); onPick(current); });
  // for pages opened another way (Settings, from "Vol. 1"): underline nothing, or the page shown
  return { mark: k => { current = k; draw(); } };
}
