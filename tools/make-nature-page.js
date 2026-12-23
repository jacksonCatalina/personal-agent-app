// node tools/make-nature-page.js : writes next/nature.html from nature/index.html. It's the nature version opened from inside
// the normal app's folder, so the home-screen app stays full screen and keeps its icon. Run it again after changing
// anything in next/ or nature/, before publishing: it also raises VERSION (code) and ART (pictures) in next/sw.js when they changed.
const fs = require('fs'), path = require('path'), A = path.join(__dirname, '..') + path.sep, rd = f => fs.readFileSync(A + f, 'utf8').replace(/\r\n/g, '\n');
let h = rd('nature/index.html').replace(/(["'`(=])(assets|art|fonts|css|js)\//g, '$1../nature/$2/');
const swap = (a, b) => { if (h.split(a).length !== 2) throw Error('not found once: ' + a); h = h.replace(a, () => b); };
h = h.replace(/\.\.\/nature\/\.\.\//g, '../').replace(/\.\.\/\.\.\/nature\/js\//g, '../next/js/').replace(/\.\.\/next\/js\//g, 'js/');
swap('href="../nature/assets/icon-180.png"', 'href="../icon-jh-180.png"'); swap('href="../nature/assets/icon-192.png"', 'href="../icon-jh-192.png"');
swap('<meta charset="utf-8">', `<meta charset="utf-8">\n<!-- made by tools/make-nature-page.js; don't edit by hand -->\n<!-- only shown while "Nature" is the look picked in Settings -->\n<script>try { if (localStorage.getItem('fn.look') !== 'nature') location.replace('index.html' + location.search); } catch (e) {}</script>`);
fs.writeFileSync(A + 'next/nature.html', h);
// everything it needs offline: code goes with the app's own files, pictures and fonts are kept separately (sw.js)
const ls = d => fs.readdirSync(A + d).map(f => '../' + d + '/' + f), code = ['nature.html', ...ls('nature/js'), ...ls('nature/css'), '../ve-core/beat.js', '../ve-core/paint.js'];
const art = [...ls('nature/art'), ...ls('nature/assets').filter(f => !/icon-|bar-meadow-/.test(f)), ...ls('nature/fonts'), '../ve-core/art/ship.webp', '../ve-core/fonts/crimson-pro-normal-0.woff2', '../ve-core/fonts/crimson-pro-italic-0.woff2'];
let s = rd('next/sw.js'); const set = (n, v) => { const r = new RegExp(`const ${n} = \\[[^]*?\\];`); if (!r.test(s)) throw Error('sw ' + n); s = s.replace(r, () => `const ${n} = ${JSON.stringify(v)};`); }; set('NATURE', code); set('PICTURES', art);
const own = d => fs.readdirSync(A + 'next/' + d).filter(f => /\.(js|css|woff2)$/.test(f)).map(f => d + '/' + f), files = ['./', 'index.html', ...own('js'), ...own('css'), ...own('fonts'), ...['pen.svg', 'paper.jpg', 'paper-scroll.jpg', 'back.jpg', 'cover.jpg'].map(f => 'assets/' + f), 'refs/references.md', 'manifest.webmanifest', '../icon-jh-180.png', '../icon-jh-192.png']; set('FILES', files);
const hash = L => { const c = require('crypto').createHash('sha1'); for (const f of L) if (f !== './') { const b = fs.readFileSync(path.join(A, 'next', f)); c.update(f).update(/\.(js|css|html|md|svg|webmanifest)$/.test(f) ? b.toString('utf8').replace(/\r\n/g, '\n') : b); } return c.digest('hex').slice(0, 10); };
const raise = (name, tag, L, pre) => { const h2 = hash(L), old = s.match(new RegExp(`const ${name} = '${pre}(\\d+)', ${tag} = '(\\w*)'`)); if (!old) throw Error('sw ' + name); if (old[2] !== h2) s = s.replace(old[0], () => `const ${name} = '${pre}${+old[1] + (name === 'ART' && !old[2] ? 0 : 1)}', ${tag} = '${h2}'`); };
raise('VERSION', 'HASH', [...files, ...code], 'fn-'); raise('ART', 'ARTHASH', art, 'natureart-'); fs.writeFileSync(A + 'next/sw.js', s); console.log(s.match(/const VERSION = '[^']+'/)[0], s.match(/const ART = '[^']+'/)[0]);
console.log('nature.html', h.length, 'code', code.length, 'pictures', art.length);
