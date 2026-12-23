// node tools/make-nature-page.js : writes next/nature.html from nature/index.html. It's the nature version opened from inside
// the normal app's folder, so the home-screen app stays full screen and keeps its icon. Run it again after changing
// nature/index.html. Then raise VERSION in next/sw.js (and ART there if a picture or font changed).
const fs = require('fs'), path = require('path'), A = path.join(__dirname, '..') + path.sep, rd = f => fs.readFileSync(A + f, 'utf8').replace(/\r\n/g, '\n');
let h = rd('nature/index.html').replace(/(["'`(=])(assets|art|fonts|css|js)\//g, '$1../nature/$2/');
const swap = (a, b) => { if (h.split(a).length !== 2) throw Error('not found once: ' + a); h = h.replace(a, () => b); };
swap('href="../nature/assets/icon-180.png"', 'href="../icon-jh-180.png"'); swap('href="../nature/assets/icon-192.png"', 'href="../icon-jh-192.png"');
swap('<meta charset="utf-8">', `<meta charset="utf-8">\n<!-- made by tools/make-nature-page.js; don't edit by hand -->\n<!-- only shown while "Nature" is the look picked in Settings -->\n<script>try { if (localStorage.getItem('fn.look') !== 'nature') location.replace('./' + location.search); } catch (e) {}</script>`);
fs.writeFileSync(A + 'next/nature.html', h);
// everything it needs offline: code goes with the app's own files, pictures and fonts are kept separately (sw.js)
const ls = d => fs.readdirSync(A + d).map(f => '../' + d + '/' + f), code = ['nature.html', ...ls('nature/js'), ...ls('nature/css'), '../ve-core/beat.js', '../ve-core/paint.js'];
const art = [...ls('nature/art'), ...ls('nature/assets').filter(f => !/icon-|bar-meadow-/.test(f)), ...ls('nature/fonts'), '../ve-core/art/ship.webp', '../ve-core/fonts/crimson-pro-normal-0.woff2', '../ve-core/fonts/crimson-pro-italic-0.woff2'];
let s = rd('next/sw.js'); const set = (n, v) => { const r = new RegExp(`const ${n} = \\[[^]*?\\];`); if (!r.test(s)) throw Error('sw ' + n); s = s.replace(r, () => `const ${n} = ${JSON.stringify(v)};`); }; set('NATURE', code); set('PICTURES', art); fs.writeFileSync(A + 'next/sw.js', s);
console.log('nature.html', h.length, 'code', code.length, 'pictures', art.length);
