// Keeps the app on the phone so it opens fast and works offline.
// - The app's code (html, css, js): fetched fresh each time so updates show right away; falls back to the saved copy
//   if the network is slow (over 1 s) or offline, so a weak signal never holds up opening the app.
// - The 6 Today pictures (assets/scenes/) and the scene's pieces (assets/scene/: fish, fisherman, plants, pile) are saved
//   the first time each one is shown, not all up front.
// - Images and fonts: served straight from the saved copy (they rarely change; bump VERSION when they do).
// - The pocket's list (refs/references.md) counts as code (always fresh); its pictures are saved the first time opened.
const VERSION = 'fn-81';
// The nature look (Settings > Look). Its code is saved with the app's; its pictures and fonts are kept in ART, so a new
// VERSION doesn't download them all again: raise ART only when one of them changes. Lists made by tools/make-nature-page.js.
const ART = 'natureart-1';
const NATURE = ["nature.html","../nature/js/awards.js","../nature/js/bills.js","../nature/js/cabin.js","../nature/js/calendar.js","../nature/js/data.js","../nature/js/finances.js","../nature/js/flip.js","../nature/js/habits.js","../nature/js/home.js","../nature/js/inbox.js","../nature/js/jh.js","../nature/js/live.js","../nature/js/main.js","../nature/js/menu.js","../nature/js/pages.js","../nature/js/pocket.js","../nature/js/settings.js","../nature/js/theo.js","../nature/js/todos.js","../nature/css/app.css","../nature/css/cabin.css","../nature/css/calendar.css","../nature/css/finances.css","../nature/css/fonts.css","../nature/css/habits.css","../nature/css/home.css","../nature/css/inbox.css","../nature/css/nature.css","../nature/css/pocket.css","../nature/css/skin.css","../nature/css/theo.css","../nature/css/type.css","../ve-core/beat.js","../ve-core/paint.js"];
const PICTURES = ["../nature/art/acorn.webp","../nature/art/bird-1.webp","../nature/art/bird-2.webp","../nature/art/buck-1.webp","../nature/art/buck-2.webp","../nature/art/cone.webp","../nature/art/doe-1.webp","../nature/art/doe-2.webp","../nature/art/doe-3.webp","../nature/art/drake-2.webp","../nature/art/drake.webp","../nature/art/envelope.webp","../nature/art/fawn-1.webp","../nature/art/fawn-2.webp","../nature/art/fox-1.webp","../nature/art/fox-2.webp","../nature/art/goose-1.webp","../nature/art/goose-2.webp","../nature/art/goose-3.webp","../nature/art/hen.webp","../nature/art/kraft-plain.webp","../nature/art/kraft-tall.webp","../nature/art/kraft.webp","../nature/art/leaf-gold.webp","../nature/art/leaf-green.webp","../nature/art/leaf-red.webp","../nature/art/note-card.webp","../nature/art/petal-violet.webp","../nature/art/petal-white.webp","../nature/art/quill.webp","../nature/art/receipt.webp","../nature/art/sailboat.webp","../nature/art/seal.webp","../nature/art/sq-runa-acorn.webp","../nature/art/sq-runa-mail.webp","../nature/art/sq-runa.webp","../nature/art/sq-runb-acorn.webp","../nature/art/sq-runb-mail.webp","../nature/art/sq-runb.webp","../nature/art/sq-sit-acorn.webp","../nature/art/sq-sit-eat1.webp","../nature/art/sq-sit-eat2.webp","../nature/art/sq-sit-mail.webp","../nature/art/sq-sleep.webp","../nature/art/stamp.webp","../nature/art/stud.webp","../nature/art/tab-cloth.webp","../nature/art/tape.webp","../nature/art/violet.webp","../nature/art/white.webp","../nature/assets/back.webp","../nature/assets/bar-lake-front.webp","../nature/assets/bar-lake.webp","../nature/assets/bar-meadow.webp","../nature/assets/cabin.webp","../nature/assets/cover-branch.webp","../nature/assets/cover-foot.webp","../nature/assets/cover.webp","../nature/assets/foot.webp","../nature/assets/frame-home.webp","../nature/assets/frame-page.webp","../nature/assets/frame-tall.webp","../nature/assets/leather.webp","../nature/assets/page-habits.webp","../nature/assets/page-money.webp","../nature/assets/page-sched-autumn.webp","../nature/assets/page-sched-spring.webp","../nature/assets/page-sched-summer.webp","../nature/assets/page-sched-winter.webp","../nature/assets/page-settings.webp","../nature/assets/page-theo.webp","../nature/assets/page-todos.webp","../nature/assets/paper-scroll.webp","../nature/assets/paper.webp","../nature/assets/pen.svg","../nature/assets/pic-beagle.webp","../nature/assets/pic-pup.webp","../nature/assets/pic-trail.webp","../nature/assets/pic-wedding.webp","../nature/assets/scene-summer-midday.webp","../nature/assets/scene-summer-night.webp","../nature/assets/scene-summer-sunset.webp","../nature/assets/scene-winter-midday.webp","../nature/assets/scene-winter-night.webp","../nature/assets/scene-winter-sunset.webp","../nature/assets/spine.webp","../nature/fonts/dancing-script.woff2","../nature/fonts/jost.woff2","../ve-core/art/ship.webp","../ve-core/fonts/crimson-pro-normal-0.woff2","../ve-core/fonts/crimson-pro-italic-0.woff2"];
const FILES = ['./', 'index.html', 'css/app.css', 'css/fonts.css', 'js/main.js', 'js/data.js', 'js/todos.js', 'js/bills.js','js/theo.js', 'css/theo.css', 'js/pocket.js', 'css/pocket.css', 'js/finances.js', 'css/finances.css', 'refs/references.md', 'js/flip.js', 'js/menu.js', 'js/jh.js', 'js/pages.js', 'js/scene.js', 'js/calendar.js', 'js/inbox.js', 'js/home.js', 'css/calendar.css', 'css/inbox.css', 'css/home.css', 'css/cabin.css', 'js/cabin.js', 'js/awards.js', 'css/habits.css', 'js/habits.js', 'assets/pen.svg',
  'fonts/la-belle-aurore.woff2', 'fonts/shadows-into-light-two.woff2', 'fonts/jost.woff2',
  'js/settings.js', 'js/look.js', 'assets/paper.jpg', 'assets/paper-scroll.jpg', 'assets/back.jpg', 'assets/cover.jpg', 'manifest.webmanifest', '../icon-jh-180.png', '../icon-jh-192.png'];

self.addEventListener('install', e => {
  // the app itself first; then the nature look, one file at a time, so a weak signal there never holds up the app
  const each = (name, files) => caches.open(name).then(c => Promise.all(files.map(async f => { if (!(await c.match(f))) await c.add(f).catch(() => {}); })));
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => each(VERSION, NATURE)).then(() => self.skipWaiting()).then(() => each(ART, PICTURES)));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => (k !== VERSION && k.startsWith('fn-')) || (k !== ART && k.startsWith('natureart-'))).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  const isOurs = url.origin === self.location.origin;
  if (!isFont && !isOurs) return;
  const isCode = isOurs && (req.mode === 'navigate' || /\.(html|css|js|webmanifest|md)$/.test(url.pathname) || url.pathname.endsWith('/'));
  const isArt = isOurs && /\/(nature|ve-core)\/(art|assets|fonts)\//.test(url.pathname);
  e.respondWith(caches.open(isArt ? ART : VERSION).then(async cache => {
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
