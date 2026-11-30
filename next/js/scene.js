// The living scene on the Home page: the to-dos are fish in the pond, the fisherman catches one each time something is
// checked off, drops it on his pile, and a plant grows on the shore. (Built and tuned in design/notebook/scene/.)
// There's no to-do system yet: the pond holds sample fish, and window.fieldScene.addTodo() / .checkOff() are the
// hooks the real to-dos will call later.
//
// Layers on top of the taped-in picture (back to front): plants, pond fish, the ice (winter, so fish only show in the
// hole), the caught fish, the pile, the fisherman, the splash. Everything moves on one ~6-a-second beat that only runs
// while Home is on screen; nothing has a live filter (sunset and night colours are baked into each picture once).
// The day (fish left, how many caught, which plants grew) is saved on the phone and starts fresh each new day.
const A = 'assets/scene/', W = 1170, H = 1290, TICK = 167, U = 3;
const TINT = { midday: [1, 1, 1], sunset: [1, .918, .85], night: [.348, .391, .526] };
const NIGHT_DRAWN = { vexilar: 1, trapper: 1 };   // their own night drawings (glowing Vexilar, lantern)
const pct = (v, of) => (v / of * 100).toFixed(3) + '%';
const loadImg = src => new Promise((ok, bad) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => bad(src); im.src = src; });
const json = u => fetch(u).then(r => r.json());

// pictures, time-of-day colour baked in once per picture. Kept for the session, and the coloured copies are also saved
// on the phone (Cache Storage, "tint-1"), so sunset and night only have to be coloured the first time, not every launch.
// (Bump TINTS if the drawings or the colours change.)
// Every coloured copy is test-opened before it's used; one that won't open (iPhone has handed back unreadable saved
// copies) is thrown away and made again, and if that fails too the plain drawing is used, never a broken picture.
const cache = {}, TINTS = 'tint-2';
const tintStore = () => ('caches' in self ? caches.open(TINTS) : Promise.reject());
if ('caches' in self) caches.delete('tint-1').catch(() => {});   // the first version's copies (unreadable on iPhone)
const opens = url => loadImg(url).then(() => url);
function pic(src, t) { const key = src + '|' + t; if (cache[key]) return cache[key];
  if (t === 'midday') return cache[key] = loadImg(src).then(() => src).catch(() => src);
  const saved = `${new URL(src, location.href).href}?tint=${t}`;
  return cache[key] = (async () => {
    try { const store = await tintStore(), hit = await store.match(saved);
      if (hit) { const bytes = await hit.arrayBuffer(), type = hit.headers.get('Content-Type') || 'image/png';
        if (bytes.byteLength) { const url = URL.createObjectURL(new Blob([bytes], { type }));
          try { return await opens(url); } catch { URL.revokeObjectURL(url); } }
        store.delete(saved).catch(() => {}); } } catch {}
    const im = await loadImg(src);
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height), [r, gg, b] = TINT[t]; for (let i = 0; i < d.data.length; i += 4) { d.data[i] *= r; d.data[i + 1] *= gg; d.data[i + 2] *= b; }
    g.putImageData(d, 0, 0);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/png')); if (!blob || !blob.size) return src;
    const bytes = await blob.arrayBuffer(), url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
    try { await opens(url); } catch { URL.revokeObjectURL(url); return src; }
    tintStore().then(s => s.put(saved, new Response(bytes, { headers: { 'Content-Type': 'image/png' } }))).catch(() => {});
    return url; })().catch(() => src); }

const CATCH = [['swim0', 1], ['swim1', 1], ['swim2', 1], ['swim2b', 1], ['swim3', 2], ['bite', 2], ['biteB', 2],
  ['fightA', 1], ['fightC', 1], ['fightB', 1], ['fightC-b', 1], ['fightA-b', 1], ['fightC', 1], ['fightB-c', 1], ['fightC-b', 1], ['fightA', 1], ['fightB', 1],
  ['lift1', 2], ['lift', 2], ['pose', 2], ['poseB', 2], ['poseC', 2], ['pose-b', 2], ['poseB-c', 2], ['swing', 2], ['drop', 2], ['grow', 0], ['dropped', 3]];
const OPEN = { summer: [['wind', 2], ['cast', 2], ['unroll', 2], ['land', 2], ['sink', 2], ['rest', 1], ['rest-b', 1], ['rest-c', 1], ['rest', 1]],
  winter: [['open1', 3], ['open2', 3], ['open3', 2], ['down1', 2], ['down2', 2], ['rest', 1], ['rest-b', 1], ['rest-c', 1], ['rest', 1]] };
const REOPEN = { summer: OPEN.summer,
  // the redneck takes a sip of his beer once his bobber's out (can up, tipped back, back down)
  redneck: [['wind', 2], ['cast', 2], ['unroll', 2], ['land', 2], ['sink', 2], ['rest', 2], ['sip', 2], ['sipB', 2], ['sipB-b', 2], ['sip', 1], ['rest', 1], ['rest-b', 1], ['rest-c', 1], ['rest', 1]], winter: [['open3', 2], ['down1', 2], ['down2', 2], ['rest', 1], ['rest-b', 1], ['rest-c', 1], ['rest', 1]] };

const BIG = ['musky', 'tiger-musky', 'pike', 'sturgeon', 'salmon', 'catfish', 'carp'], MED = ['walleye', 'bass', 'trout', 'koi'], SMALLF = ['sunfish', 'perch', 'crappie', 'goldfish'];
const ALLF = [...BIG, ...MED, ...SMALLF], LONG = ['musky', 'tiger-musky', 'pike', 'sturgeon'];
const FSIZE = { small: 64, medium: 98, big: 150, huge: 215 }, LONGW = { small: 76, medium: 116 };
const POND = { x0: 112, x1: 1062, top: { summer: 738, winter: 762 }, bottom: 1000 };
const HOLE = { x: 711, water: 719, iceBottom: 741 };
const BOX = 128, scaleAt = y => .62 + (y - 546) / (664 - 546) * (1 - .62), SMALL_SIZE = .68, FLOWER_SIZE = .48;
const sizeVar = i => .88 + ((i * 7) % 13) / 12 * .24, LEAN = [0, 5, -3, 0, 7, -6, 0, 3, -4, 0, 6, -2, 0];
const TREES = new Set(['maple', 'oak', 'white-pine', 'birch', 'fir', 'aspen', 'apple-tree', 'spire-spruce', 'willow', 'snowy-pine', 'bare-oak', 'bare-birch', 'snowy-cedar', 'bare-aspen', 'little-spruce']);
const FLOWERS = new Set(['susan', 'coneflower', 'lupine', 'daisy', 'wild-bergamot', 'milkweed', 'goldenrod']);
const SAMPLE_TODOS = 6;   // fish to start a day with when no count is given

const STYLE = `.sc{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.sc img,.sc .sc-fish,.sc .sc-sh,.sc .sc-mound{position:absolute}
.sc-fish .b{position:absolute;inset:0;width:100%;height:100%}
.sc-fish .front{clip-path:inset(-20% 32% -20% -5%)} .sc-fish .tail{clip-path:inset(-20% -5% -20% 60%);transform-origin:62% 50%}
.sc-fish.w1 .tail{transform:rotate(-14deg)} .sc-fish.w2 .tail{transform:rotate(14deg)} .sc-fish.w1 .front{transform:rotate(1.5deg)} .sc-fish.w2 .front{transform:rotate(-1.5deg)}
.sc-ice{position:absolute;inset:0;background-size:100% 100%;z-index:2000}
.sc-iceL{clip-path:inset(54.729% 41.197% 42.326% 0)} .sc-iceR{clip-path:inset(54.729% 0 42.326% 62.735%)}
.sc-sh{border-radius:50%;background:radial-gradient(closest-side,rgba(38,58,26,.42),rgba(38,58,26,.18) 60%,transparent)}
.sc.winter .sc-sh{background:radial-gradient(closest-side,rgba(70,86,112,.26),rgba(70,86,112,.1) 60%,transparent)}
.sc.night .sc-sh{opacity:.45}
.sc-mound{-webkit-mask:url(${A}plant/mound-fill.webp) 0 0/100% 100% no-repeat;mask:url(${A}plant/mound-fill.webp) 0 0/100% 100% no-repeat}
.sc-guy img{visibility:hidden} .sc-guy img.on{visibility:visible}`;

let live = null;   // the scene currently on screen

// fish: how many fish the pond opens with (Home passes the to-dos still to do)
// start: optional promise; he holds his ready-to-cast pose until it resolves (the app's first open: the page showing)
export async function mountScene(fig, { season, time, guy, fish: startFish = SAMPLE_TODOS, start }) {
  live?.destroy();
  if (!document.getElementById('sc-style')) { const s = document.createElement('style'); s.id = 'sc-style'; s.textContent = STYLE; document.head.appendChild(s); }
  const root = document.createElement('div'); root.className = `sc ${season} ${time}`;
  root.innerHTML = `<div class="sc-plants"></div><div class="sc-fishes"></div>${season === 'winter' ? '<div class="sc-ice sc-iceL"></div><div class="sc-ice sc-iceR"></div>' : ''}
    <div class="sc-caught"></div><img class="sc-pile" alt="" style="z-index:2200;display:none"><div class="sc-guy" style="position:absolute;inset:0;z-index:2300"></div><img class="sc-spl" alt="" style="z-index:3000;display:none">`;
  fig.appendChild(root);
  const q = c => root.querySelector(c), bg = fig.querySelector('img')?.getAttribute('src');
  root.querySelectorAll('.sc-ice').forEach(e => e.style.backgroundImage = `url(${bg})`);
  const gt = NIGHT_DRAWN[guy] && time === 'night' ? 'night' : 'midday', tt = gt === 'night' ? 'midday' : time;
  let alive = true;

  // ---- the beat (only while this scene is on screen and the app is in front) ----
  const beat = new Set(), wiggling = new Set(); let phase = 0, timer = 0;
  const tick = () => { phase ^= 1; beat.forEach(fn => fn()); wiggling.forEach(f => { f.el.classList.toggle('w1', !phase); f.el.classList.toggle('w2', !!phase); }); };
  const run = () => { clearInterval(timer); if (alive && !document.hidden) timer = setInterval(tick, TICK); };
  const onVis = () => run(); document.addEventListener('visibilitychange', onVis);
  const onBeats = n => new Promise(ok => { let k = 0; const fn = () => { if (++k >= n) { beat.delete(fn); ok(); } }; beat.add(fn); });

  // ---- data ----
  const [SPOTS, PILEMAN, FISHPOS, MAN] = await Promise.all([json(A + 'spots.json'), json(A + 'pile/manifest.json'), json(`${A}guy/fishpos-${season}.json`), json(`${A}guy/${guy}/${gt}/manifest.json`)]);
  // each fish picture's height/width, measured once from the pictures (it only depends on the size), so the app doesn't
  // download every fish just to measure it
  const ASPECT = new Proxy({}, { get: (_, key) => { const [, k, s] = String(key).match(/^(.*)-(small|medium|big|huge)$/) || [];
    return s === 'small' ? .5 : s === 'medium' ? (LONG.includes(k) ? .4914 : .4898) : s === 'big' ? .4933 : s === 'huge' ? .4884 : undefined; } });
  if (!alive) return;

  // ---- the day, saved on the phone ----
  const today = new Date().toDateString(), KEY = 'fn.scene';
  let day; try { day = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { day = null; }
  const save = () => localStorage.setItem(KEY, JSON.stringify({ ...day, fish: fish.map(({ size, kind, scale, x, y, flip }) => ({ size, kind, scale, x, y, flip })) }));
  let fish = [];

  // ---- the fisherman ----
  const guyEl = q('.sc-guy'), names = Object.keys(MAN.items), [x0, y0, x1, y1] = MAN.box;
  guyEl.innerHTML = names.map(n => `<img data-n="${n}" alt="" style="left:${pct(x0, W)};top:${pct(y0, H)};width:${pct(x1 - x0, W)}">`).join('');
  const frameFile = n => season === 'summer' && /^swim/.test(n) ? 'rest' : n;
  const showFrame = n => { const f = frameFile(n); guyEl.querySelectorAll('img').forEach(i => i.classList.toggle('on', i.dataset.n === f)); };
  // he starts in the first pose of his cast (ready to cast) and holds it until it's time to cast. Only that pose is
  // needed before Home shows; his other drawings load behind it and are all in before he moves.
  const OPENING = REOPEN[guy] || OPEN[season], readyPose = frameFile(OPENING[0][0]);
  // loaded, then a short moment to decode (never held up long by it)
  const loadPose = async el => { el.src = await pic(`${A}guy/${guy}/${gt}/${el.dataset.n}.webp`, tt);
    if (!el.complete) await new Promise(ok => { el.onload = el.onerror = ok; });
    await Promise.race([el.decode().catch(() => 0), new Promise(r => setTimeout(r, 200))]); };
  const imgs = [...guyEl.querySelectorAll('img')], first = imgs.find(i => i.dataset.n === readyPose) || imgs[0];
  await Promise.race([loadPose(first), new Promise(r => setTimeout(r, 1500))]);
  const allPoses = Promise.race([Promise.all(imgs.filter(i => i !== first).map(loadPose)), new Promise(r => setTimeout(r, 4000))]);
  showFrame(OPENING[0][0]);
  async function play(seq, perFrame) { for (const [n, k] of seq) { if (!alive) return; if (n === 'grow') { await perFrame?.(n); continue; } showFrame(n); await perFrame?.(n); await onBeats(k); } }

  // ---- the pile ----
  const pileFor = d => d >= 8 ? 'large' : d >= 4 ? 'medium' : d >= 1 ? 'small' : '';
  async function drawPile() { const p = pileFor(day.done), el = q('.sc-pile'); if (!p) { el.style.display = 'none'; return; }
    const key = `${season}-${p}`, [a, b, c] = PILEMAN.items[key]; el.src = await pic(`${A}pile/${key}.webp`, time);
    Object.assign(el.style, { left: pct(a, W), top: pct(b, H), width: pct(c - a, W), display: 'block' }); }

  // ---- plants ----
  const plantOf = i => SPOTS[i][season === 'summer' ? 3 : 4];
  const flips = (() => { const seen = {}, f = {}; SPOTS.map((s, i) => i).sort((a, b) => SPOTS[a][1] - SPOTS[b][1]).forEach(i => { const p = plantOf(i); f[i] = (seen[p] = (seen[p] || 0) + 1) % 2 === 0; }); return f; })();
  let SNOW = null;   // winter: snow colour under each plant, read from the picture
  if (season === 'winter') try { const day0 = await loadImg(`assets/scenes/winter-midday.webp`), now = await loadImg(bg);
    const px = im => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(im, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
    SNOW = { day: px(day0), now: px(now) }; } catch { SNOW = null; }
  const moundColor = (x, y, w) => { if (!SNOW) return '#eef1f3'; const R = [], G = [], B = [];
    for (let u = Math.round(x - .45 * w); u <= x + .45 * w; u++) for (let v = Math.round(y - .1 * w); v <= y + .02 * w; v++) { const k = (v * W + u) * 4, d = SNOW.day;
      if ((d[k] + d[k + 1] + d[k + 2]) / 3 > 175 && Math.abs(d[k] - d[k + 2]) < 40) { R.push(SNOW.now[k]); G.push(SNOW.now[k + 1]); B.push(SNOW.now[k + 2]); } }
    if (!R.length) return '#eef1f3'; const med = a => a.sort((p, r) => p - r)[a.length >> 1]; return `rgb(${med(R)},${med(G)},${med(B)})`; };
  async function plantEl(i, stage) { const [, x, y] = SPOTS[i], p = plantOf(i), small = !TREES.has(p);
    const w = BOX * scaleAt(y) * (FLOWERS.has(p) ? FLOWER_SIZE : small ? SMALL_SIZE : 1) * (SPOTS[i][6] ?? sizeVar(i)), h = w * 1.25;
    const tilt = SPOTS[i][5] ?? LEAN[i % LEAN.length] * (small ? 1 : .4), sw = w * (small ? .5 : .62), sh = w * .11;
    const box = `left:${pct(x - w / 2, W)};top:${pct(y - h * .92, H)};width:${pct(w, W)}`, ml = [50, 70, 90, 110, 135].reduce((a, b) => Math.abs(b - w) < Math.abs(a - w) ? b : a);
    const div = document.createElement('div');
    div.innerHTML = `<div class="sc-sh" style="left:${pct(x - sw / 2, W)};top:${pct(y - sh * .55, H)};width:${pct(sw, W)};height:${pct(sh, H)}"></div>` +
      (season === 'winter' ? `<div class="sc-mound" style="${box};height:${pct(h, H)};z-index:${y};background:${moundColor(x, y, w)}"></div><img src="${await pic(`${A}plant/mound-line-${ml}.webp`, time)}" alt="" style="${box};z-index:${y}">` : '') +
      `<img class="pl" src="${await pic(`${A}plant/${p}-${stage}.webp`, time)}" alt="" style="${box};z-index:${y};transform-origin:50% 92%;transform:rotate(${tilt}deg)${flips[i] ? ' scaleX(-1)' : ''}">`;
    return div; }
  async function growPlant() { const i = day.order.find(k => !day.grown.includes(k) && plantOf(k)); if (i === undefined) return; day.grown.push(i); save();
    const el = await plantEl(i, 1); q('.sc-plants').appendChild(el); const img = el.querySelector('img.pl'), p = plantOf(i);
    const st = await Promise.all([2, 3, 4].map(n => pic(`${A}plant/${p}-${n}.webp`, time))); for (const s of st) { await onBeats(2); img.src = s; } }

  // ---- pond fish ----
  const blocks = () => [[792, 700, 888, 1200], [362, 860, 404, 1000], [722, 925, 802, 1000], season === 'summer' ? [546, 700, 614, 905] : [680, 700, 742, 935]];
  const rnd = Math.random;
  const todo = size => { const u = rnd(); size = size || (u < .2 ? 'big' : u < .55 ? 'medium' : 'small');
    const pool = size === 'big' ? BIG : size === 'medium' ? (rnd() < .7 ? MED : ALLF) : (rnd() < .65 ? SMALLF : ALLF), kind = pool[Math.floor(rnd() * pool.length)];
    return { size: size === 'big' && LONG.includes(kind) && rnd() < .5 ? 'huge' : size, kind, scale: .96 + rnd() * .08, flip: rnd() < .5 }; };
  const widthOf = f => (LONG.includes(f.kind) ? (LONGW[f.size] || FSIZE[f.size]) : FSIZE[f.size]) * f.scale;
  function spotFor(f) { const top = POND.top[season], w = widthOf(f), h = w * (ASPECT[`${f.kind}-${f.size}`] || .45);
    const band = { small: [top, top + 150], medium: [top + 40, top + 210], big: [top + 110, POND.bottom], huge: [top + 130, POND.bottom] }[f.size];
    for (let pass = 0; pass < 10; pass++) { const gap = pass === 9 ? -1e4 : 10 - pass * Math.min(w, 70) * .06;
      for (let t = 0; t < 300; t++) { const [a, b] = rnd() < .75 ? band : [top, POND.bottom];
        const cx = POND.x0 + w / 2 + rnd() * (POND.x1 - POND.x0 - w), cy = Math.max(top + h / 2, Math.min(POND.bottom - h / 2, a + rnd() * (b - a)));
        const bx = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
        if (blocks().some(k => bx[0] < k[2] && k[0] < bx[2] && bx[1] < k[3] && k[1] < bx[3])) continue;
        if (fish.some(p => bx[0] < p.x + p.w / 2 + gap && p.x - p.w / 2 < bx[2] + gap && bx[1] < p.y + p.h / 2 + gap * .6 && p.y - p.h / 2 < bx[3] + gap * .6)) continue;
        return { x: cx, y: cy, w, h }; } }
    return { x: (POND.x0 + POND.x1) / 2, y: POND.bottom - h, w, h }; }
  const pos = f => { const el = f.el; Object.assign(el.style, { width: pct(f.w, W), height: pct(f.h, H), zIndex: f.onLine ? 2250 : Math.round(1000 + f.y / 10) });
    if (f.mouth) Object.assign(el.style, { left: pct(f.mouth[0] - f.w * 14 / 82, W), top: pct(f.mouth[1] - f.h / 2, H), transformOrigin: `${14 / 82 * 100}% 50%`, transform: `rotate(${f.mouth[2]}deg)${f.mouth[3] ? ' scaleX(-1)' : ''}` });
    else Object.assign(el.style, { left: pct(f.x - f.w / 2, W), top: pct(f.y - f.h / 2, H), transformOrigin: '50% 50%', transform: (f.rot ? `rotate(${f.rot}deg) ` : '') + (f.flip ? 'scaleX(-1)' : '') }); };
  async function addEl(f) { const el = document.createElement('div'); el.className = 'sc-fish'; f.el = el;
    const src = await pic(`${A}fish/${f.kind}-${f.size}.webp`, time); el.innerHTML = `<img class="b front" src="${src}" alt=""><img class="b tail" src="${src}" alt="">`; pos(f); q('.sc-fishes').appendChild(el); }
  const wig = (f, on) => { if (on) wiggling.add(f); else { wiggling.delete(f); f.el?.classList.remove('w1', 'w2'); } };
  function swimTo(f, tx, ty, { mouth = false, steps } = {}) { f.mouth = null; const right = tx > f.x; f.flip = right;
    const ex = tx + (mouth ? (right ? -1 : 1) * f.w * .47 : 0), ey = ty, sx = f.x, sy = f.y;
    const n = steps || Math.max(2, Math.min(9, Math.round(Math.hypot(ex - sx, ey - sy) / 420 / (TICK / 1000)))); wig(f, true);
    return new Promise(ok => { let i = 0; const fn = () => { i++; f.x = sx + (ex - sx) * i / n; f.y = sy + (ey - sy) * i / n; pos(f); if (i >= n) { beat.delete(fn); ok(); } }; beat.add(fn); }); }
  async function splash(x, y) { const set = season === 'winter' ? 'w' : 'a', fr = await Promise.all([1, 2, 3, 4].map(n => pic(`${A}splash/${set}-${n}.webp`, time))), el = q('.sc-spl');
    Object.assign(el.style, { left: pct(x - 70, W), top: pct(y - 92, H), width: pct(140, W), display: 'block' }); for (const s of fr) { el.src = s; await onBeats(1); } el.style.display = 'none'; }

  // ---- the two events (queued, one at a time) ----
  async function addTodo(size) { const f = todo(size); Object.assign(f, spotFor(f)); const target = { x: f.x, y: f.y };
    if (season === 'winter') { f.rot = -90; f.flip = false; f.x = HOLE.x; f.y = HOLE.water - f.w / 2 + 4; fish.push(f); await addEl(f);
      const sp = splash(HOLE.x, HOLE.water); await swimTo(f, HOLE.x, HOLE.iceBottom + f.w / 2 + 6, { steps: 4 }); await sp; f.rot = 0; }
    else { const sx = Math.max(POND.x0 + 40, Math.min(POND.x1 - 40, f.x)); await splash(sx, POND.top.summer - 2); f.x = sx; f.y = POND.top.summer + f.h / 2 + 4; fish.push(f); await addEl(f); }
    await swimTo(f, target.x, target.y); wig(f, false); save(); }
  async function checkOff() { if (!fish.length) return; const f = fish.splice(Math.floor(rnd() * fish.length), 1)[0]; save();
    const at = n => { const k = n.replace(/-[bc]$/, ''); return FISHPOS[k] ? JSON.parse(FISHPOS[k]) : null; }, bite = at('bite'); let swimming = null;
    await play([...CATCH, ...(REOPEN[guy] || REOPEN[season])], async n => {
      if (/^swim/.test(n)) { if (!swimming) swimming = swimTo(f, bite[0] * U, bite[1] * U, { mouth: true, steps: 6 }); return; }
      if (n === 'grow') { wig(f, false); f.el.remove(); day.done++; save(); drawPile(); growPlant(); return; }
      const p = at(n); if (p && f.el.isConnected) { if (!f.onLine) { f.onLine = true; q('.sc-caught').appendChild(f.el); }
        f.mouth = [p[0] * U, p[1] * U, p[2], p[3]]; pos(f); wig(f, /^fight/.test(n)); } }); }
  const queue = []; let busy = false;
  const go = async () => { if (busy) return; busy = true; while (queue.length && alive) await queue.shift()(); busy = false; };

  // ---- start: today's pond (or a fresh day), then he casts out like every time the app opens ----
  if (!day || day.date !== today) {
    day = { date: today, done: 0, grown: [], order: SPOTS.map((s, i) => i).sort(() => rnd() - .5) };
    for (let i = 0; i < startFish; i++) { const f = todo(); Object.assign(f, spotFor(f)); fish.push(f); } save();
  } else if (day.season !== season) {   // season changed in Settings: same fish, new spots (winter water starts lower, under the ice)
    for (const f0 of day.fish || []) { const f = { ...f0 }; Object.assign(f, spotFor(f)); fish.push(f); }
  } else { fish = (day.fish || []).map(f => ({ ...f, ...spotSize(f) })); }
  // the pond always opens with one fish per to-do still to do: extra fish leave, missing ones are already swimming
  // (the ones that stay keep their spots, so the pond doesn't reshuffle every time)
  if (fish.length > startFish) fish.length = Math.max(0, startFish);
  while (fish.length < startFish) { const f = todo(); Object.assign(f, spotFor(f)); fish.push(f); }
  day.season = season; save();
  function spotSize(f) { const w = widthOf(f); return { w, h: w * (ASPECT[`${f.kind}-${f.size}`] || .45) }; }
  for (const f of fish) await addEl(f);
  // today's plants; a spot grown in another season may have no plant in this one (e.g. switched to winter) — skip it
  for (const i of day.grown) if (plantOf(i)) q('.sc-plants').appendChild(await plantEl(i, 4));
  await drawPile();
  run(); queue.push(async () => { await Promise.all([start, allPoses]); return play(OPENING); }); go();

  live = { destroy() { alive = false; clearInterval(timer); document.removeEventListener('visibilitychange', onVis); queue.length = 0; root.remove(); if (live === this) live = null; },
    addTodo: size => { queue.push(() => addTodo(size)); go(); }, checkOff: () => { if (fish.length) { queue.push(checkOff); go(); } }, count: () => ({ left: fish.length, done: day.done }) };
  window.fieldScene = live;   // hooks for the to-do list later
  return live;
}
export const stopScene = () => live?.destroy();
