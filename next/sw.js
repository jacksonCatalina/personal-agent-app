// Keeps the app on the phone so it opens fast and works offline.
// - The app's code (html, css, js): fetched fresh each time so updates show right away; falls back to the saved copy
//   if the network is slow (over 1 s) or offline, so a weak signal never holds up opening the app.
// - The 6 Today pictures (assets/scenes/) and the scene's pieces (assets/scene/: fish, fisherman, plants, pile) are saved
//   the first time each one is shown, not all up front.
// - Images and fonts: served straight from the saved copy (they rarely change; bump VERSION when they do).
// - The pocket's list (refs/references.md) counts as code (always fresh); its pictures are saved the first time opened.
const VERSION = 'fn-80';
const FILES = ['./', 'index.html', 'css/app.css', 'css/fonts.css', 'js/main.js', 'js/data.js', 'js/todos.js', 'js/bills.js','js/theo.js', 'css/theo.css', 'js/pocket.js', 'css/pocket.css', 'js/finances.js', 'css/finances.css', 'refs/references.md', 'js/flip.js', 'js/menu.js', 'js/jh.js', 'js/pages.js', 'js/scene.js', 'js/calendar.js', 'js/inbox.js', 'js/home.js', 'css/calendar.css', 'css/inbox.css', 'css/home.css', 'css/cabin.css', 'js/cabin.js', 'js/awards.js', 'css/habits.css', 'js/habits.js', 'assets/pen.svg',
  'fonts/la-belle-aurore.woff2', 'fonts/shadows-into-light-two.woff2', 'fonts/jost.woff2',
  'js/settings.js', 'assets/paper.jpg', 'assets/paper-scroll.jpg', 'assets/back.jpg', 'assets/cover.jpg', 'manifest.webmanifest', '../icon-jh-180.png', '../icon-jh-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k.startsWith('fn-')).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  const isOurs = url.origin === self.location.origin;
  if (!isFont && !isOurs) return;
  const isCode = isOurs && (req.mode === 'navigate' || /\.(html|css|js|webmanifest|md)$/.test(url.pathname) || url.pathname.endsWith('/'));
  e.respondWith(caches.open(VERSION).then(async cache => {
    const saved = () => cache.match(req, { ignoreSearch: isOurs });
    // code is always re-checked with the server (GitHub otherwise lets browsers reuse a copy for 10 minutes)
    const fetchAndSave = () => (isCode ? fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req))
      .then(res => { if (res.ok || res.type === 'opaque') cache.put(req, res.clone()); return res; });
    if (isCode) {                                     // fresh first, saved copy if slow or offline
      const timeout = new Promise(r => setTimeout(r, 1000));
      const net = fetchAndSave().catch(() => null);
      const res = await Promise.race([net, timeout.then(() => null)]);
      return res || (await saved()) || (await net) || Response.error();
    }
    return (await saved()) || fetchAndSave();        // images and fonts: saved copy first
  }));
});
