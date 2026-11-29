// Field Notes (redesign) entry point.
import { JH_PATH } from './jh.js';
import { initMenu, SECTIONS } from './menu.js';
import { initFlip } from './flip.js';

const $ = id => document.getElementById(id);
$('jh').setAttribute('d', JH_PATH);

// the page's heading and the tip fade out as the page turns
const flip = initFlip({ onChange: open => {
  document.body.classList.toggle('open', open > .02);   // while the page is turned, it doesn't scroll and the grab area steps aside
  $('tip').style.opacity = open > .02 ? 0 : 1;
  $('where').style.opacity = Math.max(0, 1 - open * 3).toFixed(2);
} });

initMenu($('items'), key => {
  $('where').textContent = SECTIONS.find(s => s[0] === key)[1];
  flip.close();
});

// show the page once the fonts are in and the screen size has settled (re-measure first), then fade in
let shown = false;
const show = () => { if (shown) return; shown = true; flip.relayout(); document.body.classList.add('ready'); };
Promise.all([document.fonts.ready, new Promise(r => setTimeout(r, 50))]).then(show);
setTimeout(show, 1500);

// cache the app on the phone so it opens instantly next time (and works offline)
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
