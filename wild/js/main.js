// Field Notes, painted-nature version: entry point.
import { applyInitials } from './initials.js';
import { initMenu } from './menu.js';
import { showPage } from './pages.js';
import { initFlip } from './flip.js';
import { initInbox } from './inbox.js';
import { stairs } from '../../ve-core/beat.js';
import { initPocket } from './pocket.js';
import { sync } from './data.js';
import { wind } from './live.js';
import { rise } from './vista.js';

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
  const h = document.getElementById('front').offsetHeight;   // its own height, however the page is turned
  document.documentElement.style.setProperty('--over', Math.max(0, Math.round(h - real)) + 'px');
};
const measure = () => { setFullHeight(); setOver(); };
measure(); addEventListener('resize', measure);
// the app opens faster than the iPhone settles its screen size, and it doesn't always say when it has: measure again
// whenever the page's height really changes, or the pocket and "Vol. 1" end up below the screen
if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.getElementById('front'));
addEventListener('pageshow', measure); [300, 1000, 2500].forEach(t => setTimeout(measure, t));
applyInitials();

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
// scene is in, the writing appears all at once, Never waits more than 2.5 seconds.
let shown = false;
const show = () => { if (shown) return; shown = true; flip.relayout(); document.body.classList.add('ready');
  // the leather cover swings open (20 drawings), then it's put away
  const lid = $('lid'); if (lid) { lid.style.setProperty('--lid', stairs(1000, 'cubic-bezier(.5,0,.3,1)')); lid.classList.add('open'); setTimeout(() => lid.remove(), 1050); }
  const v = document.querySelector('.home .vista'); if (v) rise(v, 260); };
Promise.all([document.fonts.ready, homeReady.catch(() => {}), new Promise(r => setTimeout(r, 250))]).then(show);
setTimeout(show, 2500);

wind($('front'), $('content'));

// fetch fresh to-dos and money from the private notes repo (pages draw from the phone's last copy meanwhile)
setTimeout(sync, 1200);

// cache the app on the phone so it opens instantly next time (and works offline)
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
// a save that didn't go through is said out loud, and the page goes back to what's really saved
let oops = 0; addEventListener('fn:oops', () => { document.querySelector('.oops')?.remove(); const d = document.createElement('div'); d.className = 'oops'; d.setAttribute('role', 'alert'); d.textContent = navigator.onLine === false ? "No signal: that didn't save. I put it back." : "That didn't save. I put it back."; document.body.append(d); clearTimeout(oops); oops = setTimeout(() => d.remove(), 5000); });
