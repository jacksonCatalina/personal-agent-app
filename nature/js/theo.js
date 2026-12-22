// The Theocratic page (moved in from lab/theo.html, 2026-12-19). Cloth-tape index tabs down the right edge, each its
// own colour: Assignments (Next to prepare, To prepare, Duties), LDC, Responsibilities (Literature, Carts, Service
// group), Dates · SMPW (big congregation dates, also on the Calendar; SMPW in purple). Talks are green and get
// "start preparing" 3 weeks out; other parts are blue-green and "prepare by" 3 days out. Empty until the real info is hooked up.
import { cachedJSON } from './data.js';
const TICK = 167, wait = ms => new Promise(r => setTimeout(r, ms));
const seeded = (txt, k) => { let s = [...txt].reduce((a, c) => a * k + c.charCodeAt(0) | 0, 7) >>> 0; return () => (s = (s * 1103515245 + 12345) >>> 0) / 4294967296; };
const hand = (txt, rot = .6) => { const r = seeded(txt, 33); return ` style="translate:${((r() - .4) * 6).toFixed(1)}px ${((r() - .5) * 1.6).toFixed(1)}px;rotate:${((r() - .5) * rot * 2).toFixed(2)}deg"`; };
const H = t => `<h2 class="sec"${hand(t, .8)}><u>${t}</u></h2>`;
const SUB = (t, small = '') => `<h3 class="sub"${hand(t, .8)}>${t}${small ? ` <small>${small}</small>` : ''}</h3>`;
const note = n => n ? `<span class="note${/late|overdue/.test(n) ? ' late' : ''}">${n}</span>` : '';
const row = (tm, what, n = '', cls = '') => `<div class="it"${hand(tm + what)}><span class="tm">${tm}</span><span class="w"><span class="tx ${cls}">${what}</span>${note(n)}</span></div>`;
const open = (what, n = '') => `<div class="it"${hand(what)}><span class="bul">–</span><span class="w"><span class="tx">${what}</span>${note(n)}</span></div>`;

// ---- the real items: congregation/app.json in the private notes repo (js/data.js), written by the agent from
// NW Publisher, JW Hub email and Jackson's notes (hooked up 2026-12-20) ----
const none = t => `<p class="clear">${t}</p>`;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const toD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const short = s => { const d = toD(s); return `${WD[d.getDay()]} ${d.getMonth() + 1}/${d.getDate()}${d - new Date() > 300 * 864e5 ? '/' + String(d.getFullYear()).slice(2) : ''}`; };
const span = (a, b) => b ? `${short(a)}–${toD(b).getMonth() === toD(a).getMonth() ? toD(b).getDate() : short(b).slice(4)}` : short(a);
const addDays = (s, n) => { const d = toD(s); d.setDate(d.getDate() + n); return d; };
const ymdL = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const daysTo = s => Math.round((toD(s) - new Date(new Date().setHours(0, 0, 0, 0))) / 864e5);
let D = {};
// the public magazine on the carts changes every 2 months: show this period's and the next one's
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const offers = () => { const L = D.cartOffers || []; const m = new Date().getMonth() + 1, i = L.findIndex(o => o.months.includes(m)); if (i < 0) return '';
  const one = (o, k) => `<div class="it sub2 offer"${hand(o.mag)}><span class="bul">·</span><span class="w"><span class="tx"><b>${k}</b> ${esc(o.title)}</span>` +
    `<span class="note">${esc(o.mag)} · ${o.months.map(n => MO[n - 1]).join('–')}</span></span></div>`;
  return one(L[i], 'On the carts:') + one(L[(i + 1) % L.length], 'Next:'); };
const SECTIONS = [
  { flag: 'Assignments', color: '#4f7a45', html: () => {
    const today = ymdL(new Date()), up = (D.assignments || []).filter(a => a.date >= today).sort((a, b) => a.date.localeCompare(b.date));
    // a talk shows "start preparing" 3 weeks out; other parts "prepare by" 3 days out; prep is due the day before
    const from = a => ymdL(addDays(a.date, a.kind === 'talk' ? -21 : -3)), by = a => short(ymdL(addDays(a.date, -1)));
    const nx = up.find(a => from(a) <= today) || up[0];
    const cls = a => `hl c-${a.kind === 'talk' ? 'theo' : 'part'}`;
    const nextBox = nx ? `<div class="next"${hand('next' + nx.date)}><div class="k">${from(nx) <= today ? 'Next to prepare' : 'Next up'}</div>` +
      `<div class="nx">${esc(nx.what)}</div><div class="when">${short(nx.date)} · ${daysTo(nx.date)} days · prepare by <b>${by(nx)}</b></div></div>` : '';
    const duties = (D.duties || []).filter(d => d.date >= today).sort((a, b) => a.date.localeCompare(b.date));
    return H('Assignments') + nextBox + SUB('To prepare', up.length ? `${up.length} coming` : '') +
      (up.filter(a => a !== nx).map(a => row(short(a.date), esc(a.what), from(a) <= today ? `prepare by ${by(a)}` : `start ${short(from(a))}`, cls(a))).join('') || none('nothing else yet')) +
      SUB('Duties', duties.length ? `${duties.length}` : '') + (duties.map(d => row(short(d.date), esc(d.what))).join('') || none('nothing yet')); } },
  // LDC (2026-12-20): projects grouped under each crew Jackson is on; a crew with nothing coming says "nothing for now".
  // Anything without a crew (a training waiting on an answer) goes under "Other"; undated ones show a dash.
  { flag: 'LDC', color: '#86672a', html: () => { const today = ymdL(new Date());
    const L = (D.ldc || []).filter(l => !l.date || (l.end || l.date) >= today), crews = D.ldcCrews || [];
    const r = l => row(l.date ? span(l.date, l.end) : '–', esc(l.what), esc(l.note || ''));
    // any other group name (e.g. "PCC training") gets its own heading after the crews; no group at all → "Other"
    const extra = [...new Set(L.filter(l => l.crew && !crews.includes(l.crew)).map(l => l.crew))], loose = L.filter(l => !l.crew);
    const grp = c => { const mine = L.filter(l => l.crew === c);
      return SUB(esc(c), mine.length ? `${mine.length}` : '') + (mine.map(r).join('') || none('nothing for now')); };
    return H('LDC') + [...crews, ...extra].map(grp).join('') +
      (loose.length ? (crews.length || extra.length ? SUB('Other') : '') + loose.map(r).join('') : crews.length || extra.length ? '' : none('nothing yet')); } },
  { flag: 'Responsibilities', color: '#3f6a86', html: () => H('Responsibilities') +
    (Object.entries(D.responsibilities || {}).map(([g, items]) => SUB(esc(g)) + items.map(r =>
      open(esc(r.what), esc(r.note || '')) + (/^Carts/.test(r.what) ? offers() : '') + (r.open || []).map(o => `<div class="it sub2"${hand(o)}><span class="bul">·</span><span class="w"><span class="tx">${esc(o)}</span></span></div>`).join('')).join('')).join('') || none('nothing yet')) },
  { flag: 'Dates · SMPW', color: '#9a4e35', html: () => H('Dates') +
    ((D.dates || []).filter(d => (d.end || d.date) >= ymdL(new Date())).sort((a, b) => a.date.localeCompare(b.date))
      .map(d => row(span(d.date, d.end), esc(d.what), '', d.smpw ? 'hl c-smpw' : '')).join('') || none('nothing yet')) +
    `<p class="tfoot">Purple is SMPW. These are on your iPhone calendar too.${D.updated ? ` Updated ${short(D.updated)}.` : ''}</p>` },
];
let cur = 0;
export function renderTheo(el) {
  D = cachedJSON('congregation/app.json') || {};
  const front = document.getElementById('front');
  // the edges of the pages underneath and the tabs ride on the page itself, so they turn with it when the menu opens
  front.insertAdjacentHTML('beforeend', `<div class="edges theo-only" aria-hidden="true"></div><nav class="tabs theo-only" aria-label="Sections">${
    SECTIONS.map((s, i) => `<button type="button" class="tab" data-i="${i}" style="top:calc(env(safe-area-inset-top,0px) + ${188 + i * 112}px);--tc:${s.color}" aria-label="${s.flag}"><span>${s.flag}</span></button>`).join('')}</nav>`);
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
