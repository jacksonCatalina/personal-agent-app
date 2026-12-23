// node tools/make-reading-sw.js : writes reading/sw.js with every file that version uses. Run it before publishing any change to
// reading/ (or to what it borrows from nature/, wild/, ve-core/): phones open their saved copy, and a new number tells them
// there's something new. The numbers go up by themselves when something really changed.
const fs = require('fs'), path = require('path'), A = path.join(__dirname, '..') + path.sep, W = A + 'reading/', ls = d => fs.readdirSync(A + d).map(f => d + '/' + f), txt = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n'), isCode = f => /\.(js|css|html|webmanifest)$/.test(f);
const own = ['js', 'css', 'assets'].flatMap(d => ls('reading/' + d).map(f => f.slice(8))).filter(f => !/icon-v2-512/.test(f)), all = own.filter(isCode).concat('index.html').map(f => txt(W + f)).join('\n'), shared = new Set();
for (const m of all.matchAll(/(?:\.\.\/)+((?:nature|ve-core|next|wild)\/[\w./-]+\.(?:webp|png|woff2|js|svg))/g)) shared.add('../' + m[1]);
for (const f of ls('nature/art')) shared.add('../' + f); for (const f of ls('nature/assets')) if (/\/pic-/.test(f)) shared.add('../' + f);
for (const f of ls('wild/assets')) if (/\/home-(summer|winter)-|\/front-(summer|winter|autumn)/.test(f)) shared.add('../' + f);   // the cabin by the lake
for (const f of [...shared]) if (/frame-|assets\/foot\.webp/.test(f) || !fs.existsSync(path.join(W, f))) shared.delete(f);
const files = [...own, ...shared], CODE = ['./', 'manifest.webmanifest', ...files.filter(isCode)], ART = files.filter(f => !isCode(f)), old = fs.existsSync(W + 'sw.js') ? txt(W + 'sw.js') : '';
const hash = L => { const c = require('crypto').createHash('sha1'); for (const f of L) { const p = path.join(W, f === './' ? 'index.html' : f); c.update(f).update(isCode(p) ? txt(p) : fs.readFileSync(p)); } return c.digest('hex').slice(0, 10); };
const num = (pre, h) => { const m = old.match(new RegExp("'" + pre + "(\\d+)', \\w+ = '(\\w+)'")); return m ? +m[1] + (m[2] === h ? 0 : 1) : 10; }, h1 = hash(CODE), h2 = hash(ART), v1 = num('fieldreading-', h1), v2 = num('readingart-', h2);
fs.writeFileSync(W + 'sw.js', `// Written by tools/make-reading-sw.js; don't edit by hand. Keeps the reading version on the phone: it always opens from the saved
// copy (never waits for the network), and a new version is downloaded in the background for next time (../next/js/fresh.js).
const VERSION = 'fieldreading-${v1}', HASH = '${h1}';
const ART = 'readingart-${v2}', ARTHASH = '${h2}';
const CODE = ${JSON.stringify(CODE)};
const PICTURES = ${JSON.stringify(ART)};
const FIRST = /\\/reading\\/assets\\/(nook|nh|front-plants)|fonts|paper|leather|cover/;   // what the first screen needs comes first
const clean = async (f, v) => { const r = await fetch(new Request(f + '?v=' + v, { cache: 'no-cache' })); if (!r.ok) throw new Error(f); return new Response(await r.blob(), { headers: { 'Content-Type': r.headers.get('Content-Type') || '' } }); };
const fill = async (name, files, must) => { const c = await caches.open(name); await Promise.all(files.map(async f => { if (await c.match(f)) return; try { await c.put(f, await clean(f, name)); } catch (e) { if (must) throw e; } })); };
self.addEventListener('install', e => e.waitUntil(fill(VERSION, CODE, true).then(() => self.skipWaiting()).then(() => fill(ART, PICTURES.filter(f => FIRST.test(new URL(f, self.location).pathname)))).then(() => fill(ART, PICTURES))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => (n.startsWith('fieldreading-') && n !== VERSION) || (n.startsWith('readingart-') && n !== ART)).map(n => caches.delete(n)))).then(() => self.clients.claim())));
const box = {}, cacheOf = n => box[n] ||= caches.open(n);
self.addEventListener('fetch', e => { const req = e.request, url = new URL(req.url); if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith((async () => { const cache = await cacheOf(/\\.(webp|png|woff2|svg|jpg)$/.test(url.pathname) ? ART : VERSION), saved = await cache.match(url.pathname.replace(/index\\.html$/, '')); if (saved) return saved;
    try { const res = await fetch(req); if (res.status === 200) cache.put(url.pathname, res.clone()).catch(() => {}); return res; } catch { return Response.error(); } })()); });
`);
let kb = 0; for (const f of files) kb += fs.statSync(path.join(W, f)).size / 1024; console.log('fieldreading-' + v1, 'readingart-' + v2, CODE.length, 'code', ART.length, 'pictures', kb | 0, 'KB');
