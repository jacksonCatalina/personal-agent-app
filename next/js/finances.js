// The Finances page (moved in from lab/finances.html, 2026-12-19). Cloth-tape tabs like Theocratic: Week (the main
// card: $500 a week, 4 weeks a month as close to 7 days as possible, a named reset day; leftover/overspend split over
// what's left; daily budget + stamp gauge on the envelope; receipt), Month (ledger), Payoffs (boat, Capital One),
// History. Information only. Numbers first, drawings support them. Real data only; empty until it's loaded.
import { cachedJSON } from './data.js';
const TICK = 167, wait = ms => new Promise(r => setTimeout(r, ms));
const $m = n => '$' + Math.round(n).toLocaleString('en-US');
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// (changed 2026-12-19): always 4 weeks starting on the 1st, as close to 7 days each as possible. The 0–3 extra days of a
// long month are split between the first and last week, so weeks 2–4 all start on the same weekday: that month's reset day.
function monthWeeks(y, m) { const last = new Date(y, m + 1, 0).getDate(), e = last - 28, f = 7 + Math.floor(e / 2);
  return [[1, f], [f + 1, f + 7], [f + 8, f + 14], [f + 15, last]]; }
const resetDay = (y, m) => DAYS_LONG[new Date(y, m, monthWeeks(y, m)[1][0]).getDay()];
const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
// $500 a week; whatever a finished week leaves (or overspends) is split evenly over the weeks still to come
function budget(spent, cur) { const allow = [500, 500, 500, 500], carry = [0, 0, 0, 0];
  for (let j = 0; j < cur; j++) { const diff = allow[j] - spent[j]; carry[j] = diff; for (let k = j + 1; k < 4; k++) allow[k] += diff / (3 - j); }
  return { allow, carry }; }

// ---- the real numbers go here. Tracking starts 2027-01-01 and isn't retroactive; nothing is loaded yet. ----
// Until then the page shows January 2027 with nothing spent.
const START = new Date(2027, 0, 1), NOW = new Date(), BEFORE = NOW < START, D = BEFORE ? START : NOW;
const Y = D.getFullYear(), M = D.getMonth(), TODAY = D.getDate();
const MONTH = D.toLocaleDateString('en-US', { month: 'long' });
const W = monthWeeks(Y, M), CUR = W.findIndex(([a, b]) => TODAY >= a && TODAY <= b);
// The real numbers come from finances/app.json in the private notes repo (js/data.js), which the agent writes from
// Era (hooked up 2026-12-20). The month's budget parts only count when the file is for the month showing.
let CHARGES, SPENT, CATS, B, INCOME, FIXED, BUSINESS, BOAT, CAP1, HISTORY, NOTE, UPDATED;
function loadData() {
  const d = cachedJSON('finances/app.json') || {}, mk = `${Y}-${String(M + 1).padStart(2, '0')}`, m = d.month === mk ? d : {};
  CHARGES = m.charges || [];          // this week's main-card charges: ['Jan 2', 'Store', 12.34]
  SPENT = (m.spent || [0, 0, 0, 0]).slice();  // main card spent in each week of the month
  CATS = m.cats || [];                // main card this month by category: ['Groceries', 412.33]
  if (CUR >= 0 && CHARGES.length) SPENT[CUR] = CHARGES.reduce((a, c) => a + c[2], 0);
  B = budget(SPENT, CUR);
  INCOME = m.income || [];            // ['LLC deposits', 'Chase 1216', 2100]
  FIXED = d.fixed || [];              // [name, this month, last month]: the usual monthly bills, shown every month (2026-12-20)
  BUSINESS = m.business || 0;
  BOAT = d.boat || null;              // { start, left, thisMonth, payoff }
  CAP1 = d.cap1 || null;              // { start, left, thisMonth, payoff, payments }
  HISTORY = d.history || [];          // one entry per finished month: { m, reset, card, income, fixed, biz, cap1, boat, note }
  NOTE = m.note || d.note || '';      // the agent's margin note
  UPDATED = d.updated || '';
}

// the month's main-card spending by category, as a receipt that unrolls under the "Main card" ledger line.
// Biggest first; every line shows the dollars and its share, with a pencil-hatched bar for the share.
function catReceipt(card) {
  const cats = CATS.slice().sort((a, b) => b[1] - a[1]), tot = cats.reduce((a, c) => a + c[1], 0) || card;
  const line = ([n, v]) => { const p = tot ? v / tot * 100 : 0;
    return `<div class="cr"><div class="r"><span class="s">${n}</span><span class="pc">${Math.round(p)}%</span><span>${v.toFixed(2)}</span></div><div class="catbar"><i style="width:${p.toFixed(1)}%"></i></div></div>`; };
  return `<div class="rcpt cats" hidden><span class="pin"></span><div class="r hd2"><span class="s">${MONTH.toUpperCase()} · BY CATEGORY</span></div>
    ${cats.length ? cats.map(line).join('') : `<div class="r none">${BEFORE ? 'starts Jan 1' : 'nothing sorted yet'}</div>`}
    <div class="r tot"><span class="s">MAIN CARD TOTAL</span><span>${tot.toFixed(2)}</span></div></div>`; }
// the fixed bills, rolled up under their total until tapped (Jackson, 2026-12-20: "a drop down with a total")
function fixedReceipt(tot) {
  return `<div class="rcpt cats" hidden><span class="pin"></span><div class="r hd2"><span class="s">FIXED BILLS · EACH MONTH</span></div>
    ${FIXED.map(([n, v]) => `<div class="r"><span class="s">${n}</span><span>${v.toFixed(2)}</span></div>`).join('')}
    <div class="r tot"><span class="s">FIXED TOTAL</span><span>${tot.toFixed(2)}</span></div></div>`; }
const margin = t => t ? `<div class="margin">${t}</div>` : '';
const empty = t => `<p class="empty">${t}</p>`;
// a postage stamp with a gauge on it: the needle runs from F (all of this week's money left) to E (none left)
function stamp(f) {
  const p = Math.max(0, Math.min(1, f)), ang = -90 + 180 * p;
  const ticks = Array.from({ length: 9 }, (_, i) => { const a = (-90 + i * 22.5) * Math.PI / 180, r1 = i % 2 ? 20 : 18;
    return `<path d="M${(32 + Math.sin(a) * r1).toFixed(1)} ${(38 - Math.cos(a) * r1).toFixed(1)}L${(32 + Math.sin(a) * 23).toFixed(1)} ${(38 - Math.cos(a) * 23).toFixed(1)}"/>`; }).join('');
  return `<div class="stamp-g"><div class="in"><svg viewBox="0 0 64 46" aria-hidden="true">
    <path d="M9 38 A23 23 0 0 1 55 38" fill="none" stroke="#1d1812" stroke-width="1.4"/>
    <path d="M9 38 A23 23 0 0 1 16 21.7" fill="none" stroke="#c9442d" stroke-width="3" opacity=".7"/>
    <g stroke="#1d1812" stroke-width="1.1">${ticks}</g>
    <text x="5" y="45" font-size="8" font-family="Shadows Into Light Two" fill="#c9442d">E</text><text x="55" y="45" font-size="8" font-family="Shadows Into Light Two" fill="#2f6b3a">F</text>
    <g class="needle" data-a="${ang.toFixed(1)}" transform="rotate(-90 32 38)"><path d="M32 38 L32 18" stroke="#1d1812" stroke-width="1.8" stroke-linecap="round"/></g>
    <circle cx="32" cy="38" r="2.6" fill="#1d1812"/></svg>
    <div class="pc">${Math.round(p * 100)}% left</div></div></div>`; }
// the week's daily budget, drawn on the envelope: same rule as the month (this week's allowance split evenly over its
// days; whatever a finished day leaves or overspends is split over the days still to come)
function dayRow(a, b, weekAllow) {
  const n = b - a + 1, spent = Array.from({ length: n }, (_, k) => CHARGES.filter(c => +c[0].split(' ')[1] === a + k).reduce((s, c) => s + c[2], 0));
  const allow = Array(n).fill(weekAllow / n), t = TODAY - a;
  for (let j = 0; j < t; j++) { const d = allow[j] - spent[j]; for (let k = j + 1; k < n; k++) allow[k] += d / (n - 1 - j); }
  return `<div class="days" style="grid-template-columns:repeat(${n},1fr)">${allow.map((al, k) => { const day = new Date(Y, M, a + k).getDay(), done = k < t, now = k === t, d = al - spent[k];
    return `<div class="day${done ? ' done' : ''}${now ? ' now' : ''}"><div class="dl">${DAYS[day][0]} ${a + k}</div><div class="da">${$m(al)}</div>
      <div class="ds ${done ? (d < 0 ? 'over' : 'ok') : ''}">${done || now ? (spent[k] ? $m(spent[k]) : '$0') : ''}</div></div>`; }).join('')}</div>`; }
const SECTIONS = [
  { flag: 'Week', color: '#4f7a45', html: () => {
    const [a, b] = W[CUR], left = B.allow[CUR] - SPENT[CUR];
    const wb = (i) => { const [s, e] = W[i], done = i < CUR, now = i === CUR, d = B.allow[i] - SPENT[i];
      return `<div class="wbox${done ? ' done' : ''}${now ? ' now' : ''}${done && d < 0 ? ' over' : ''}"><div class="d">${MON[M]} ${s}–${e}</div>
        <div class="a">${$m(B.allow[i])}</div>
        ${done ? `<div class="s">spent ${$m(SPENT[i])}</div><div class="m ${d < 0 ? 'over' : 'ok'}">${d < 0 ? 'over ' + $m(-d) : '✓ ' + $m(d) + ' under'}</div>`
          : now ? `<div class="s">spent ${$m(SPENT[i])}</div><div class="m">${$m(left)} left</div>` : `<div class="s">to come</div>`}</div>`; };
    const carries = B.carry.slice(0, CUR).map((c, j) => `${c >= 0 ? '+' : '−'}${$m(Math.abs(c) / (3 - j))} a week from ${MON[M]} ${W[j][0]}–${W[j][1]}`).join(' · ');
    return `<h2 class="sec"><u>This week</u> <small>${MON[M]} ${a}–${b}</small></h2>
      <div class="envwrap"><div class="env" id="env"><span class="tape"></span><div class="wk">week ${CUR + 1} · resets ${DAYS[new Date(Y, M, b + 1).getDay()]}</div>${stamp(left / B.allow[CUR])}
        <div class="face"><div class="left">${$m(left)} left</div><div class="of">spent ${$m(SPENT[CUR])} of ${$m(B.allow[CUR])} this week</div>
        ${dayRow(a, b, B.allow[CUR])}</div></div></div>
      <div class="rcpt" id="rcpt"><span class="pin"></span>${CHARGES.slice().reverse().map((c, i) => `<div class="r${i >= 5 ? ' more' : ''}"><span>${c[0]}</span><span class="s">${c[1]}</span><span>${c[2].toFixed(2)}</span></div>`).join('')}
        ${CHARGES.length > 5 ? `<button type="button" class="r unroll">+ ${CHARGES.length - 5} more · tap to see all</button>` : ''}
        ${CHARGES.length ? '' : '<div class="r none">no charges yet</div>'}
        <div class="r tot"><span class="s">MAIN CARD · THIS WEEK</span><span>${SPENT[CUR].toFixed(2)}</span></div></div>
      <h3 class="sub">The month <small>$500 × 4 = $2,000</small></h3>
      <p class="resets">${MONTH}: weeks reset every <b>${resetDay(Y, M)}</b> · fresh start ${MON[(M + 1) % 12]} 1</p>
      <div class="weeks">${[0, 1, 2, 3].map(wb).join('')}</div>
      <p class="carry">${carries}</p>
      ${margin(BEFORE ? `Tracking starts ${DAYS_LONG[START.getDay()]}, Jan 1. Nothing is loaded yet.` : NOTE)}`; } },
  { flag: 'Month', color: '#86672a', html: () => {
    const inc = INCOME.reduce((a, x) => a + x[2], 0), fix = FIXED.reduce((a, x) => a + x[1], 0), fixLast = FIXED.reduce((a, x) => a + x[2], 0);
    const card = SPENT.reduce((a, x) => a + x, 0), lo = inc - fix - card - BUSINESS;
    const chg = (now, was) => now === was ? '' : `<span class="chg ${now > was ? 'up' : 'down'}">${now > was ? '↑' : '↓'} ${$m(Math.abs(now - was))}</span>`;
    return `<h2 class="sec"><u>${MONTH}</u> <small>${BEFORE ? 'starts Jan 1' : 'so far'}</small></h2>
      <div class="ledger">
        <div class="hd">Money in</div>
        ${INCOME.map(x => `<div class="row in"><span class="n">${x[0]}<small>${x[1]}</small></span><span class="v">${$m(x[2])}</span></div>`).join('')}
        ${INCOME.length ? '' : '<div class="row in"><span class="n">nothing yet</span><span class="v">$0</span></div>'}
        <div class="hd">Money out</div>
        <div class="row out${FIXED.length ? ' catsbtn' : ''}"${FIXED.length ? ' role="button" tabindex="0" aria-expanded="false"' : ''}><span class="n">Fixed bills${FIXED.length ? `<small>${FIXED.length} bills · tap ▾</small>${chg(fix, fixLast)}` : '<small>not loaded yet</small>'}</span><span class="v">${$m(fix)}</span></div>
        ${FIXED.length ? fixedReceipt(fix) : ''}
        <div class="row out catsbtn" role="button" tabindex="0" aria-expanded="false"><span class="n">Main card<small>weeks 1–${CUR + 1} · tap ▾</small></span><span class="v">${$m(card)}</span></div>
        ${catReceipt(card)}
        <div class="row biz"><span class="n">Business<span class="stamp">NOT IN BUDGET</span></span><span class="v">${$m(BUSINESS)}</span></div>
        <div class="row total ${lo >= 0 ? 'in' : 'up'}"><span class="n">Left over</span><span class="v">${$m(lo)}</span></div>
      </div>
      <h3 class="sub" style="color:var(--blue);-webkit-text-stroke-color:var(--blue)">Business <small>running total, no limit</small></h3>
      <div class="bizbar"><i style="width:${Math.min(100, BUSINESS / 1000 * 100)}%"></i></div>
      <p class="carry" style="color:var(--blue)">${$m(BUSINESS)} this month · resets ${MON[(M + 1) % 12]} 1</p>
      ${margin(NOTE)}`; } },
  { flag: 'Payoffs', color: '#3f6a86', html: () => {
    const pb = BOAT ? 1 - BOAT.left / BOAT.start : 0, pc = CAP1 ? 1 - CAP1.left / CAP1.start : 0;
    // the lake: shoreline, the dock at the right (paid off), the boat where the loan is now; mile markers = $ left
    const bx = 30 + pb * 250;
    const lake = `<svg class="lake" viewBox="0 0 320 110" aria-hidden="true">
      <path d="M6 70 C40 58 70 74 110 66 S190 58 230 68 S290 72 314 62 L314 104 L6 104 Z" fill="rgba(90,140,180,.18)" stroke="#1d1812" stroke-width="1.4"/>
      <path d="M20 86 h18 M70 92 h22 M130 84 h16 M190 94 h20 M250 86 h18" stroke="rgba(44,90,140,.5)" stroke-width="1.2" stroke-linecap="round"/>
      <g stroke="#1d1812" stroke-width="1.6" fill="none"><path d="M286 64 h28 M290 64 v14 M300 64 v14 M310 64 v14"/></g>
      ${[0, .25, .5, .75].map(f => `<g transform="translate(${30 + f * 250} 50)"><path d="M0 0 v12" stroke="#1d1812" stroke-width="1.2"/><text x="0" y="-3" text-anchor="middle" font-size="10" font-family="Shadows Into Light Two" fill="#6b5f4a">${BOAT ? $m(BOAT.start * (1 - f)) : ''}</text></g>`).join('')}
      <text x="300" y="44" text-anchor="middle" font-size="11" font-family="Shadows Into Light Two" fill="#2f6b3a">paid off</text>
      <g id="boat" transform="translate(${bx} 60)"><path d="M-16 0 h32 l-6 9 h-20 z" fill="#f3ecd8" stroke="#1d1812" stroke-width="1.5" stroke-linejoin="round"/><path d="M-2 0 v-16 l11 13 z" fill="#f3ecd8" stroke="#1d1812" stroke-width="1.3"/></g>
    </svg>`;
    const cells = Array.from({ length: 10 }, (_, i) => { const f = pc * 10 - i; return f >= 1 ? '<i class="f"></i>' : f > 0 ? `<i class="p" style="--p:${(f * 100).toFixed(0)}%"></i>` : '<i></i>'; }).join('');
    const facts = o => !o ? empty('Balance not loaded yet.') : `<div class="facts"><div><b>left</b>${$m(o.left)}</div><div><b>paid so far</b>${$m(o.start - o.left)} · ${Math.round((1 - o.left / o.start) * 100)}%</div><div><b>this month</b>${$m(o.thisMonth)}</div><div><b>paid off around</b>${o.payoff}</div></div>`;
    return `<h2 class="sec"><u>Paying off</u></h2>
      <div class="pay"><div class="top"><span class="ttl">The boat</span><span class="amt">${BOAT ? $m(BOAT.left) + ' left' : ''}</span></div>${lake}${facts(BOAT)}</div>
      <div class="divide"></div>
      <div class="pay"><div class="top"><span class="ttl">Capital One</span><span class="amt">${CAP1 ? $m(CAP1.left) + ' left' : ''}</span></div>
        <div class="cbar">${cells}<span class="paid" id="paid">PAID</span></div>${facts(CAP1)}
        <div class="tally">payments made: <span>${'|'.repeat(CAP1 ? CAP1.payments : 0).replace(/\|\|\|\|\|/g, '<s>||||</s> ')}</span></div></div>
      ${UPDATED ? `<p class="resets">balances as of ${UPDATED}</p>` : ''}
      ${margin(NOTE)}`; } },
  { flag: 'History', color: '#7a5a8a', html: () => {
    const lo = h => h.income - h.fixed - h.card - h.biz;
    const avg = HISTORY.reduce((a, h) => a + lo(h), 0) / HISTORY.length;
    if (!HISTORY.length) return `<h2 class="sec"><u>Past months</u></h2>${empty('Each finished month lands here, starting with January 2027.')}`;
    return `<h2 class="sec"><u>Past months</u></h2>
      <p class="resets">Average left over: <b style="color:var(--green)">${$m(avg)}</b> a month</p>
      ${HISTORY.map(h => { const d = 2000 - h.card, pct = Math.min(130, h.card / 2000 * 100);
        return `<div class="hist"><div class="ht"><span class="hm">${h.m}</span><span class="hl ${lo(h) >= 0 ? 'in' : 'up'}">${$m(lo(h))} left over</span></div>
          <div class="hbar"><i style="width:${(pct / 130 * 100).toFixed(1)}%" class="${d < 0 ? 'o' : ''}"></i><u style="left:${(100 / 130 * 100).toFixed(1)}%"></u></div>
          <div class="hcardline">Card ${$m(h.card)} of $2,000 · <span class="${d < 0 ? 'over' : 'ok'}">${d < 0 ? $m(-d) + ' over' : $m(d) + ' under'}</span></div>
          <div class="hgrid"><div><b>income</b>${$m(h.income)}</div><div><b>fixed</b>${$m(h.fixed)}</div><div><b>business</b><span style="color:var(--blue)">${$m(h.biz)}</span></div>
            <div><b>Capital One left</b>${$m(h.cap1)}</div><div><b>boat left</b>${$m(h.boat)}</div><div><b>reset day</b>${h.reset.slice(0, 3)}</div></div>
          ${h.note ? `<div class="hn">${h.note}</div>` : ''}</div>`; }).join('')}`; } },
];

// Month: tapping "Main card" unrolls the by-category receipt under it (3 frames), tapping again rolls it back up
let rolling = false;
async function toggleCats(b) { if (rolling) return; const r = b.nextElementSibling; if (!r || !r.classList.contains('cats')) return;
  rolling = true; const open = r.hidden; b.setAttribute('aria-expanded', open);
  if (open) r.hidden = false;
  for (const f of open ? ['u1', 'u2', ''] : ['u2', 'u1']) { r.classList.remove('u1', 'u2'); if (f) r.classList.add(f); await wait(TICK); }
  if (!open) { r.hidden = true; r.classList.remove('u1', 'u2'); }
  rolling = false; }
function catsClick(e) { const b = e.target.closest('.catsbtn'); if (b) toggleCats(b); }
function catsKey(e) { const b = e.target.closest('.catsbtn'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggleCats(b); } }

let cur = 0;
export function renderFinances(el) {
  loadData();
  const front = document.getElementById('front');
  front.insertAdjacentHTML('beforeend', `<div class="edges theo-only" aria-hidden="true"></div><nav class="tabs theo-only" aria-label="Sections">${SECTIONS.map((s, i) =>
    `<button type="button" class="tab" data-i="${i}" style="top:calc(env(safe-area-inset-top,0px) + ${112 + i * 112}px);--tc:${s.color}" aria-label="${s.flag}"><span>${s.flag}</span></button>`).join('')}</nav>`);
  const tabs = front.querySelector('.tabs');
  let busy = false;
  // once the section is in: the stamp's needle swings up and the boat moves along the lake (3 drawings each)
  async function settle() {
    const nd = el.querySelector('.needle'); if (nd) { const to = +nd.dataset.a; for (const f of [.35, .7, 1]) { nd.setAttribute('transform', `rotate(${(-90 + (to + 90) * f).toFixed(1)} 32 38)`); await wait(TICK); } }
    const boat = el.querySelector('#boat'); if (boat) { const x = +/translate\(([\d.]+)/.exec(boat.getAttribute('transform'))[1];
      for (const f of [.4, .75, 1]) { boat.setAttribute('transform', `translate(${(30 + (x - 30) * f).toFixed(1)} 60)`); await wait(TICK); } } }
  const draw = i => { el.innerHTML = `<div class="home th fin"><div class="sect">${SECTIONS[i].html()}</div></div>`;
    tabs.querySelectorAll('.tab').forEach((t, j) => t.classList.toggle('on', j === i)); settle(); };
  draw(cur);
  // the page element is reused across visits: same function references, so these are only ever added once
  el.addEventListener('click', catsClick);
  el.addEventListener('keydown', catsKey);
  // the receipt unrolls (2 frames) to show every charge
  el.addEventListener('click', async e => { const u = e.target.closest('.unroll'); if (!u) return; const r = u.closest('.rcpt');
    const more = [...r.querySelectorAll('.r.more')]; more.slice(0, Math.ceil(more.length / 2)).forEach(m => m.style.display = 'flex');
    u.style.display = 'none'; await wait(TICK); r.classList.add('open'); });
  tabs.addEventListener('click', async e => { const t = e.target.closest('.tab'); if (!t || busy) return; const i = +t.dataset.i; if (i === cur) return;
    busy = true; cur = i; draw(i); t.classList.remove('on'); t.classList.add('f1'); document.getElementById('content').scrollTop = 0;
    const s = el.querySelector('.sect');
    for (const st of ['s1', 's2', '']) { s.className = 'sect ' + st; if (!st) { t.classList.remove('f1'); t.classList.add('on'); } await wait(TICK); }
    busy = false; });
}