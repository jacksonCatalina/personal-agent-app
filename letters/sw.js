// Keeps The Letter Book on the phone so it opens fast and works offline. Code is fetched fresh each time (saved copy if the
// network is slow or gone); pictures and fonts come from the saved copy. Bump VERSION after changing any picture or font.
// Only ever touches its own caches ('letterbook-...'), never the main app's.
const VERSION = 'letterbook-2';
const FILES = ["./","index.html","manifest.webmanifest","css/app.css","css/fonts.css","css/pages.css","js/main.js","js/pages.js","js/stage.js","../ve-core/art.js","../ve-core/awards.js","../ve-core/beat.js","../ve-core/data.js","../ve-core/model.js","../ve-core/orn.js","../ve-core/paint.js","../ve-core/sheets.js","../ve-core/fonts/crimson-pro-italic-0.woff2","../ve-core/fonts/crimson-pro-normal-0.woff2","../ve-core/fonts/im-fell-dw-pica-italic-0.woff2","../ve-core/fonts/im-fell-dw-pica-normal-0.woff2","../ve-core/fonts/im-fell-dw-pica-sc-normal-0.woff2","../ve-core/fonts/special-elite-normal-0.woff2","assets/sky-day.webp","../ve-core/art/study.webp","../ve-core/art/town.webp","../ve-core/art/writer.webp","../ve-core/art/storybook.webp","assets/icon-180.png","assets/icon-192.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('letterbook-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const req = e.request, url = new URL(req.url); if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  const code = req.mode === 'navigate' || /\.(html|css|js|webmanifest|md)$/.test(url.pathname) || url.pathname.endsWith('/');
  e.respondWith(caches.open(VERSION).then(async cache => { const saved = () => cache.match(req, { ignoreSearch: true }), get = () => (code ? fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req)).then(r => { if (r.ok) cache.put(req, r.clone()); return r; });
    if (code) { const net = get().catch(() => null), r = await Promise.race([net, new Promise(k => setTimeout(() => k(null), 1200))]); return r || (await saved()) || (await net) || Response.error(); }
    return (await saved()) || get().catch(() => Response.error()); })); });
