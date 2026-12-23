// The reference pocket on the inside cover: cards written in by hand, filed under whatever name they are given.
import { list } from './store.js';
import { addNew, change } from './add.js';
const TINT = ['green', 'rose', 'blue', 'orange', 'teal', 'brown', 'gray'];
const COLORS = { green: '#7aa36b', blue: '#5f8fb5', orange: '#c08a3e', rose: '#b5687a', gray: '#8a8579', red: '#b5523f', teal: '#4f9a92', brown: '#8a6a45' };
const TICK = 167, sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');

export function initPocket() {
  const cover = document.querySelector('.cover .card');
  cover.insertAdjacentHTML('beforeend', `<button type="button" class="rf-pocket" id="rfPocket" aria-label="Reference file">
    <span class="gp g1"></span><span class="gp g2"></span><span class="kraft"></span><span class="lip"></span><span class="stamp">References</span>
    <i class="staple" style="right:2px;top:34%;transform:rotate(88deg)"></i><i class="staple" style="right:2px;top:80%;transform:rotate(91deg)"></i>
    <i class="staple" style="left:30%;bottom:8px;transform:rotate(-2deg)"></i><i class="staple" style="left:74%;bottom:8px;transform:rotate(1.5deg)"></i></button>`);
  document.body.insertAdjacentHTML('beforeend', `<div class="rf-veil" id="rfVeil"></div><div class="rf-sheet" id="rfSheet" hidden></div>
    <div class="rf-veil2" id="rfVeil2"></div><div class="rf-card" id="rfCard" hidden></div>
    <div class="rf-page" id="rfPage" hidden><div class="cbar"><span class="ct2"></span><button type="button" class="exit" aria-label="Close">✕</button></div><div class="scroll"></div></div>`);
  // the typed look needs its typewriter face; fetched only when the pocket is first opened
  let fontIn = false; const needFont = () => { if (fontIn) return; fontIn = true;
    document.head.insertAdjacentHTML('beforeend', ''); };

  const $ = id => document.getElementById(id), pocket = $('rfPocket'), sheet = $('rfSheet'), veil = $('rfVeil'), card = $('rfCard'), veil2 = $('rfVeil2'), page = $('rfPage');
  let FILE = [], moving = false, cat = null;
  // the cards, grouped by where they're filed
  const load = async () => { const by = new Map(); for (const c of list('ref')) { const k = c.section || 'Everything'; by.has(k) || by.set(k, []); by.get(k).push({ t: c.title, b: c.text || '', img: [], id: c.id }); } FILE = [...by].sort((a, b) => a[0].localeCompare(b[0])).map(([k, cards], i) => ({ k, c: COLORS[TINT[i % TINT.length]], cards })); };
  addEventListener('nh:changed', () => { const name = FILE[cat]?.k; load(); if (!sheet.hidden) { const i = FILE.findIndex(f => f.k === name); i >= 0 ? drawCat(i) : drawIndex(); } });
  load();

  // the index: every section with a coloured file tab, how many cards, and the first few titles
  function drawIndex() { cat = null; const total = FILE.reduce((a, f) => a + f.cards.length, 0);
    sheet.innerHTML = `<span class="no">FILE NO. 1</span><h1>REFERENCE FILE</h1><div class="sub">${FILE.length} sections · ${total} cards</div>
      <ul class="rf-cats">${FILE.map((f, i) => `<li><button type="button" data-cat="${i}"><span class="ftab" style="background:${f.c}"></span>
        <span class="nm">${esc(f.k)}<span class="ln">${f.cards.length ? f.cards.slice(0, 3).map(c => esc(c.t)).join(' · ') : 'empty'}</span></span><span class="ct">${f.cards.length}</span></button></li>`).join('')}</ul>${FILE.length ? '' : '<div class="sub">Nothing here yet. Write your first card: a recipe, plant care, books to read...</div>'}
      <div class="bar"><button type="button" data-new>+ NEW CARD</button><button type="button" class="x" data-close>FOLD UP ×</button></div>`; }
  // one section: its cards as strips
  function drawCat(i) { cat = i; const f = FILE[i];
    sheet.innerHTML = `<span class="no" style="color:${f.c};border-color:${f.c}">${esc(f.k.toUpperCase())}</span><h1>${esc(f.k.toUpperCase())}</h1><div class="sub">${f.cards.length} card${f.cards.length === 1 ? '' : 's'}</div>
      <div class="rf-strips">${f.cards.map((c, j) => `<button type="button" class="rf-strip" data-card="${j}"><b>${esc(c.t)}</b><span>${esc(c.b.replace(/\*\*/g, '').split('\n')[0])}</span></button>`).join('') || '<div class="sub">Nothing filed here yet.</div>'}</div>
      <div class="bar"><button type="button" data-back>‹ INDEX</button><button type="button" data-new>+ NEW</button><button type="button" class="x" data-close>FOLD UP ×</button></div>`; sheet.scrollTop = 0; }

  // pulled out of the pocket folded small, then opened up to a full sheet, in 4 drawings (and back the same way)
  const FRAMES = [[.18, 62, 38, -40, .1], [.45, 34, 20, -18, .25], [.8, 8, 4, -5, .38], [1, 0, 0, -1, .45]];
  const at = ([k, dx, dy, rot]) => sheet.style.transform = `translate(calc(-50% + ${dx}vw), calc(-50% + ${dy}dvh)) rotate(${rot}deg) scale(${k}, ${Math.max(k * k, .08)})`;
  async function open() { if (moving) return; moving = true; needFont(); await load();
    drawIndex(); sheet.hidden = false; sheet.classList.add('fold'); veil.classList.add('on');
    for (const f of FRAMES) { at(f); veil.style.opacity = f[4]; await sleep(TICK); }
    sheet.classList.remove('fold'); moving = false; }
  async function close() { if (moving) return; moving = true; sheet.classList.add('fold');
    for (const f of [...FRAMES].reverse().slice(1)) { at(f); veil.style.opacity = f[4]; await sleep(TICK); }
    sheet.hidden = true; veil.style.opacity = 0; veil.classList.remove('on'); moving = false; }
  // a text card lifted off the sheet to read, in 3 drawings
  const cardAt = (k, y, r) => card.style.transform = `translate(-50%, calc(-50% + ${y}px)) rotate(${r}deg) scale(${k})`;
  async function showCard(c) { card.innerHTML = `<div class="t">${esc(c.t)}</div><div class="b">${md(c.b)}</div><button type="button" class="rf-edit" data-id="${c.id}">Change it</button>`; card.hidden = false; card.classList.remove('still'); veil2.classList.add('on');
    for (const f of [[.6, 120, 5], [.9, 30, 2], [1, 0, -1.2]]) { cardAt(...f); await sleep(TICK); }
    card.classList.add('still'); }
  async function hideCard() { card.classList.remove('still');
    for (const f of [[.9, 30, 2], [.6, 120, 5]]) { cardAt(...f); await sleep(TICK); }
    card.hidden = true; veil2.classList.remove('on'); }
  // a picture card opens as its own scrolling page, with an exit button, in 3 drawings
  const pageAt = (y, o) => { page.style.transform = `translateY(${y}%)`; page.style.opacity = o; };
  async function showPicture(c) { page.querySelector('.ct2').textContent = c.t;
    const sc = page.querySelector('.scroll'); sc.innerHTML = c.img.map(src => `<img src="${esc(src)}" alt="">`).join(''); sc.scrollTop = 0; page.hidden = false;
    for (const f of [[60, .5], [16, .9], [0, 1]]) { pageAt(...f); await sleep(TICK); } }
  async function hidePicture() { for (const f of [[16, .9], [60, .5]]) { pageAt(...f); await sleep(TICK); } page.hidden = true; }

  pocket.addEventListener('click', open);
  veil.addEventListener('click', close);
  veil2.addEventListener('click', hideCard); card.addEventListener('click', async e => { const b = e.target.closest('.rf-edit'); await hideCard(); if (b) change('ref', b.dataset.id); });
  page.querySelector('.exit').addEventListener('click', hidePicture);
  sheet.addEventListener('click', e => { if (moving) return;
    const c = e.target.closest('[data-cat]'); if (c) return drawCat(+c.dataset.cat);
    const k = e.target.closest('[data-card]'); if (k) { const it = FILE[cat].cards[+k.dataset.card]; return it.img.length ? showPicture(it) : showCard(it); }
    if (e.target.closest('[data-new]')) return addNew('ref', cat !== null && FILE[cat] ? { section: FILE[cat].k } : {});
    if (e.target.closest('[data-back]')) return drawIndex();
    if (e.target.closest('[data-close]')) return close(); });
}
