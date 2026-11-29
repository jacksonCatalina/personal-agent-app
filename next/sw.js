// Keeps the app on the phone so it opens instantly and works offline.
// App files: served from the cache right away, refreshed in the background (bump VERSION to force everything fresh).
// Fonts from Google: cached the first time, then always served from the cache.
const VERSION = 'fn-2';
const FILES = ['./', 'index.html', 'css/app.css', 'js/main.js', 'js/flip.js', 'js/menu.js', 'js/jh.js',
  'assets/paper.jpg', 'assets/back.jpg', 'assets/cover.jpg', 'manifest.webmanifest', '../icon-jh-180.png', '../icon-jh-192.png'];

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
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: isOurs });
    const fresh = fetch(req).then(res => { if (res.ok || res.type === 'opaque') cache.put(req, res.clone()); return res; }).catch(() => hit);
    if (hit) { if (isOurs) e.waitUntil(fresh); return hit; }   // instant from cache; quietly update app files for next time
    return fresh;
  }));
});
