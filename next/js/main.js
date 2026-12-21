// Field Notes (redesign) entry point.
import { JH_PATH } from './jh.js';
import { initMenu } from './menu.js';
import { showPage } from './pages.js';
import { initFlip } from './flip.js';
import { initInbox } from './inbox.js';
import { pageShown } from './home.js';
import { initPocket } from './pocket.js';
import { sync } from './data.js';

const $ = id => document.getElementById(id);

// the true screen height. As a home-screen app (full screen) the iPhone's window height comes up short by about the
// status bar, so there we use the screen's own height; in Safari the window height is right.
const setFullHeight = () => {
  const portrait = innerHeight >= innerWidth, sh = portrait ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  document.documentElement.classList.toggle('standalone', !!standalone);
  document.documentElement.style.setProperty('--fullh', (standalone ? Math.max(innerHeight, sh) : innerHeight) + 'px');
};
// how far the full-height layers run past the real bottom of the screen (home-screen app only)
const setOver = () => {
  if (!document.documentElement.classList.contains('standalone')) return;
  const portrait = innerHeight >= innerWidth, real = portrait ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
  const h = document.getElementById('front').getBoundingClientRect().height;
  document.documentElement.style.setProperty('--over', Math.max(0, Math.round(h - real)) + 'px');
};
setFullHeight(); setOver(); addEventListener('resize', () => { setFullHeight(); setOver(); });
$('jh').setAttribute('d', JH_PATH);

// the page's heading fades out as the page turns
const flip = initFlip({ onChange: open => {
  document.body.classList.toggle('open', open > .02);   // while the page is turned, it doesn't scroll and the grab area steps aside
  $('where').style.opacity = Math.max(0, 1 - open * 3).toFixed(2);
} });

// every section is a page in the same frame; picking one in the menu turns the page back down onto it
const homeReady = showPage('today');
const menu = initMenu($('items'), key => { showPage(key); flip.close(); });
// a page asking to go to another page (Home's "Coming up" opens the Calendar)
addEventListener('fn:go', e => { menu.mark(e.detail); showPage(e.detail); });
// Settings hides behind the JH initials at the top of the cover
$('owner').addEventListener('click', () => { menu.mark('settings'); showPage('settings'); flip.close(); });
// the inbox: sticky notes on the inside cover, and the pen for writing a new one
initInbox();
// the reference pocket stapled into the cover's corner
initPocket();

// the blank page shows at once; once the fonts are in, the screen size has settled (re-measure first) and Home's
// scene is in, the writing appears all at once, then the fisherman gets his cue. Never waits more than 2.5 seconds.
let shown = false;
const show = () => { if (shown) return; shown = true; flip.relayout(); document.body.classList.add('ready'); pageShown(); };
Promise.all([document.fonts.ready, homeReady.catch(() => {}), new Promise(r => setTimeout(r, 250))]).then(show);
setTimeout(show, 2500);

// fetch fresh to-dos and money from the private notes repo (pages draw from the phone's last copy meanwhile)
setTimeout(sync, 1200);

// cache the app on the phone so it opens instantly next time (and works offline)
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
