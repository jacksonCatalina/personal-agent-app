// The Theocratic page (moved in from lab/theo.html, 2026-12-19). Cloth-tape index tabs down the right edge, each its
// own colour: Assignments (Next to prepare, To prepare, Duties), LDC, Responsibilities (Literature, Carts, Service
// group), Dates · SMPW (big congregation dates, also on the Calendar; SMPW in purple). Talks are green and get
// "start preparing" 3 weeks out; other parts are blue-green and "prepare by" 3 days out. Sample items only.
const TICK = 167, wait = ms => new Promise(r => setTimeout(r, ms));
const seeded = (txt, k) => { let s = [...txt].reduce((a, c) => a * k + c.charCodeAt(0) | 0, 7) >>> 0; return () => (s = (s * 1103515245 + 12345) >>> 0) / 4294967296; };
const hand = (txt, rot = .6) => { const r = seeded(txt, 33); return ` style="translate:${((r() - .4) * 6).toFixed(1)}px ${((r() - .5) * 1.6).toFixed(1)}px;rotate:${((r() - .5) * rot * 2).toFixed(2)}deg"`; };
const H = t => `<h2 class="sec"${hand(t, .8)}><u>${t}</u></h2>`;
const SUB = (t, small = '') => `<h3 class="sub"${hand(t, .8)}>${t}${small ? ` <small>${small}</small>` : ''}</h3>`;
const note = n => n ? `<span class="note${/late|overdue/.test(n) ? ' late' : ''}">${n}</span>` : '';
const row = (tm, what, n = '', cls = '') => `<div class="it"${hand(tm + what)}><span class="tm">${tm}</span><span class="w"><span class="tx ${cls}">${what}</span>${note(n)}</span></div>`;
const open = (what, n = '') => `<div class="it"${hand(what)}><span class="bul">–</span><span class="w"><span class="tx">${what}</span>${note(n)}</span></div>`;

// ---- sample items (made up) ----
const SECTIONS = [
  { flag: 'Assignments', color: '#4f7a45', html: () =>
    H('Assignments') +
    `<div class="next"${hand('next', .5)}><div class="k">Next to prepare</div><div class="big">Chairman</div><div class="when">Sun Dec 13 · <b>prepare by Thu Dec 10</b></div></div>` +
    SUB('To prepare') +
    row('Sun Dec 13', 'Chairman', 'prepare by Thu Dec 10', 'hl c-part must') +
    row('Fri Dec 18', 'Meeting for field service', 'prepare by Tue Dec 15', 'hl c-part must') +
    row('Thu Dec 31', 'Talk: Treasures', 'start preparing Thu Dec 10', 'hl c-theo must') +
    row('Sun Jan 10', 'Watchtower Reader', 'prepare by Thu Jan 7', 'hl c-part must') +
    row('Thu Jan 21', 'Talk: Living as Christians', 'start preparing Thu Dec 31', 'hl c-theo must') +
    SUB('Duties') +
    row('Sun Dec 6', 'Mics', '', 'hl c-part') +
    row('Thu Dec 10', 'Sound', '', 'hl c-part') +
    row('Sun Dec 20', 'Attendant', '', 'hl c-part') +
    row('Thu Jan 7', 'Opening prayer', '', 'hl c-part') },
  { flag: 'LDC', color: '#86672a', html: () =>
    H('LDC') + open('Maintenance training', 'date to come') + open('Renovation crew', 'waiting on an invite') },
  { flag: 'Responsibilities', color: '#3f6a86', html: () =>
    H('Responsibilities') +
    SUB('Literature', '2 open') + open('Order a brochure', 'requested Nov 24') + open('Restock the counter') +
    SUB('Carts', '3 open') + open('Offers sheet, Jan–Feb', 'overdue since Nov 23') + open('Fix the broken cart') + open('Replace a ripped cover') +
    SUB('Service group') + '<p class="clear">all clear</p>' },
  { flag: 'Dates · SMPW', color: '#9a4e35', html: () =>
    H('Dates') +
    row('Sat Dec 19', 'SMPW shift', '', 'hl c-smpw') +
    row('Sat Jan 2', 'Pioneer meeting', 'time to come', 'hl c-theo') +
    row('Sat Jan 16', 'SMPW shift', 'program changes in January', 'hl c-smpw') +
    row('Jan 19–24', 'Circuit overseer visit', '', 'hl c-theo') +
    row('Sun Mar 14', 'Circuit assembly', '', 'hl c-theo') +
    row('Mon Mar 22', 'Memorial', '', 'hl c-theo') +
    row('Aug 6–8', 'Regional convention', '', 'hl c-theo') +
    '<p class="tfoot">Purple is SMPW. These are on the Calendar too.</p>' },
];

let cur = 0;
export function renderTheo(el) {
  const front = document.getElementById('front');
  // the edges of the pages underneath and the tabs ride on the page itself, so they turn with it when the menu opens
  front.insertAdjacentHTML('beforeend', `<div class="edges theo-only" aria-hidden="true"></div><nav class="tabs theo-only" aria-label="Sections">${
    SECTIONS.map((s, i) => `<button type="button" class="tab" data-i="${i}" style="top:calc(env(safe-area-inset-top,0px) + ${112 + i * 112}px);--tc:${s.color}" aria-label="${s.flag}"><span>${s.flag}</span></button>`).join('')}</nav>`);
  const tabs = front.querySelector('.tabs');
  const draw = i => { el.innerHTML = `<div class="home th"><div class="sect">${SECTIONS[i].html()}</div></div>`;
    tabs.querySelectorAll('.tab').forEach((t, j) => t.classList.toggle('on', j === i)); };
  draw(cur);
  let busy = false;
  // pick a tab: it comes forward in 2 drawings while the page inks in its section in 3, at the app's beat
  tabs.addEventListener('click', async e => { const t = e.target.closest('.tab'); if (!t || busy) return; const i = +t.dataset.i; if (i === cur) return;
    busy = true; cur = i; draw(i); t.classList.remove('on'); t.classList.add('f1'); document.getElementById('content').scrollTop = 0;
    const s = el.querySelector('.sect');
    for (const st of ['s1', 's2', '']) { s.className = 'sect ' + st; if (!st) { t.classList.remove('f1'); t.classList.add('on'); } await wait(TICK); }
    busy = false; });
}
