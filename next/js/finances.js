// The Finances page (moved in from lab/finances.html, 2026-12-19). Cloth-tape tabs like Theocratic: Week (the main
// card: $500 a week, 4 weeks a month as close to 7 days as possible, a named reset day; leftover/overspend split over
// what's left; daily budget + stamp gauge on the envelope; receipt), Month (ledger), Payoffs (boat, Capital One),
// History. Information only. Numbers first, drawings support them. Made-up numbers until the real-data step.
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

// ---- made-up sample numbers (December, today = Sat Dec 19) ----
const Y = 2026, M = 11, TODAY = 19;
const W = monthWeeks(Y, M), CUR = W.findIndex(([a, b]) => TODAY >= a && TODAY <= b);
const SPENT = [455, 590, 0, 0];
const CHARGES = [['Dec 16', 'Grocery store', 64.12], ['Dec 16', 'Gas station', 41.5], ['Dec 16', 'Bakery', 12.4], ['Dec 16', 'Parking', 8.1], ['Dec 17', 'Pharmacy', 18.9],
  ['Dec 17', 'Grocery store', 76.4], ['Dec 17', 'Car wash', 20], ['Dec 18', 'Hardware store', 27.35], ['Dec 19', 'Coffee shop', 9.75]];
SPENT[CUR] = CHARGES.reduce((a, c) => a + c[2], 0);
const B = budget(SPENT, CUR);
const INCOME = [['Paycheck', 'BMO', 2100], ['Paycheck', 'BMO', 2100], ['Business', 'Chase', 1650]];
const FIXED = [['Rent', 1420, 1420], ['Boat loan', 310, 310], ['Electric & gas', 128, 104], ['Phone', 95, 95], ['Car insurance', 142, 142], ['Subscriptions', 38, 52]];   // [name, this month, last month]
const BUSINESS = 640;
const BOAT = { start: 18000, left: 11240, thisMonth: 310, payoff: 'Mar 2030' };
const CAP1 = { start: 4800, left: 2160, thisMonth: 400, payoff: 'Jun 2027', payments: 7 };

const margin = t => `<div class="margin">${t}</div>`;
// past months (made up): card spent vs the $2,000, income, fixed, business, left over, Capital One + boat left at month end
const HISTORY = [
  { m: 'November 2026', reset: 'Sunday', card: 1940, income: 5900, fixed: 2123, biz: 410, cap1: 2560, boat: 11550, note: 'Under the card budget by $60.' },
  { m: 'October 2026', reset: 'Thursday', card: 2210, income: 6050, fixed: 2131, biz: 820, cap1: 2960, boat: 11860, note: 'Car repair put the card $210 over.' },
  { m: 'September 2026', reset: 'Tuesday', card: 1875, income: 5850, fixed: 2098, biz: 300, cap1: 3360, boat: 12170, note: '' },
  { m: 'August 2026', reset: 'Saturday', card: 2050, income: 5700, fixed: 2098, biz: 560, cap1: 3760, boat: 12480, note: '' },
];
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
        <div class="r tot"><span class="s">MAIN CARD · THIS WEEK</span><span>${SPENT[CUR].toFixed(2)}</span></div></div>
      <h3 class="sub">The month <small>$500 × 4 = $2,000</small></h3>
      <p class="resets">${MON[M] === 'Dec' ? 'December' : MON[M]}: weeks reset every <b>${resetDay(Y, M)}</b> · fresh start ${MON[(M + 1) % 12]} 1</p>
      <div class="weeks">${[0, 1, 2, 3].map(wb).join('')}</div>
      <p class="carry">${carries}</p>
      ${margin(`Week 2 went ${$m(SPENT[1] - B.allow[1])} over, so the last two weeks are a bit tighter. ${$m(left)} to finish this one.`)}`; } },
  { flag: 'Month', color: '#86672a', html: () => {
    const inc = INCOME.reduce((a, x) => a + x[2], 0), fix = FIXED.reduce((a, x) => a + x[1], 0), fixLast = FIXED.reduce((a, x) => a + x[2], 0);
    const card = SPENT.reduce((a, x) => a + x, 0), lo = inc - fix - card - BUSINESS;
    const chg = (now, was) => now === was ? '' : `<span class="chg ${now > was ? 'up' : 'down'}">${now > was ? '↑' : '↓'} ${$m(Math.abs(now - was))}</span>`;
    return `<h2 class="sec"><u>December</u> <small>so far</small></h2>
      <div class="ledger">
        <div class="hd">Money in</div>
        ${INCOME.map(x => `<div class="row in"><span class="n">${x[0]}<small>${x[1]}</small></span><span class="v">${$m(x[2])}</span></div>`).join('')}
        <div class="hd">Money out</div>
        <div class="row out"><span class="n">Fixed bills${chg(fix, fixLast)}</span><span class="v">${$m(fix)}</span></div>
        ${FIXED.map(x => `<div class="row out" style="min-height:26px"><span class="n" style="font-size:16px;padding-left:16px">${x[0]}${chg(x[1], x[2])}</span><span class="v" style="font-size:17px">${$m(x[1])}</span></div>`).join('')}
        <div class="row out"><span class="n">Main card<small>weeks 1–${CUR + 1}</small></span><span class="v">${$m(card)}</span></div>
        <div class="row biz"><span class="n">Business<span class="stamp">NOT IN BUDGET</span></span><span class="v">${$m(BUSINESS)}</span></div>
        <div class="row total ${lo >= 0 ? 'in' : 'up'}"><span class="n">Left over</span><span class="v">${$m(lo)}</span></div>
      </div>
      <h3 class="sub" style="color:var(--blue);-webkit-text-stroke-color:var(--blue)">Business <small>running total, no limit</small></h3>
      <div class="bizbar"><i style="width:${Math.min(100, BUSINESS / 1000 * 100)}%"></i></div>
      <p class="carry" style="color:var(--blue)">${$m(BUSINESS)} this month · resets Jan 1</p>
      ${margin(`Fixed bills are ${$m(fix - fixLast)} more than November: electric &amp; gas went up with the cold.`)}`; } },
  { flag: 'Payoffs', color: '#3f6a86', html: () => {
    const pb = 1 - BOAT.left / BOAT.start, pc = 1 - CAP1.left / CAP1.start;
    // the lake: shoreline, the dock at the right (paid off), the boat where the loan is now; mile markers = $ left
    const bx = 30 + pb * 250;
    const lake = `<svg class="lake" viewBox="0 0 320 110" aria-hidden="true">
      <path d="M6 70 C40 58 70 74 110 66 S190 58 230 68 S290 72 314 62 L314 104 L6 104 Z" fill="rgba(90,140,180,.18)" stroke="#1d1812" stroke-width="1.4"/>
      <path d="M20 86 h18 M70 92 h22 M130 84 h16 M190 94 h20 M250 86 h18" stroke="rgba(44,90,140,.5)" stroke-width="1.2" stroke-linecap="round"/>
      <g stroke="#1d1812" stroke-width="1.6" fill="none"><path d="M286 64 h28 M290 64 v14 M300 64 v14 M310 64 v14"/></g>
      ${[0, .25, .5, .75].map(f => `<g transform="translate(${30 + f * 250} 50)"><path d="M0 0 v12" stroke="#1d1812" stroke-width="1.2"/><text x="0" y="-3" text-anchor="middle" font-size="10" font-family="Shadows Into Light Two" fill="#6b5f4a">${$m(BOAT.start * (1 - f))}</text></g>`).join('')}
      <text x="300" y="44" text-anchor="middle" font-size="11" font-family="Shadows Into Light Two" fill="#2f6b3a">paid off</text>
      <g id="boat" transform="translate(${bx} 60)"><path d="M-16 0 h32 l-6 9 h-20 z" fill="#f3ecd8" stroke="#1d1812" stroke-width="1.5" stroke-linejoin="round"/><path d="M-2 0 v-16 l11 13 z" fill="#f3ecd8" stroke="#1d1812" stroke-width="1.3"/></g>
    </svg>`;
    const cells = Array.from({ length: 10 }, (_, i) => { const f = pc * 10 - i; return f >= 1 ? '<i class="f"></i>' : f > 0 ? `<i class="p" style="--p:${(f * 100).toFixed(0)}%"></i>` : '<i></i>'; }).join('');
    const facts = o => `<div class="facts"><div><b>left</b>${$m(o.left)}</div><div><b>paid so far</b>${$m(o.start - o.left)} · ${Math.round((1 - o.left / o.start) * 100)}%</div><div><b>this month</b>${$m(o.thisMonth)}</div><div><b>paid off around</b>${o.payoff}</div></div>`;
    return `<h2 class="sec"><u>Paying off</u></h2>
      <div class="pay"><div class="top"><span class="ttl">The boat</span><span class="big">${$m(BOAT.left)} left</span></div>${lake}${facts(BOAT)}</div>
      <div class="divide"></div>
      <div class="pay"><div class="top"><span class="ttl">Capital One</span><span class="big">${$m(CAP1.left)} left</span></div>
        <div class="cbar">${cells}<span class="paid" id="paid">PAID</span></div>${facts(CAP1)}
        <div class="tally">payments made: <span>${'|'.repeat(CAP1.payments).replace(/\|\|\|\|\|/g, '<s>||||</s> ')}</span></div></div>
      ${margin(`At ${$m(CAP1.thisMonth)} a month Capital One is gone by ${CAP1.payoff}. Another $100 a month would bring it to about April.`)}`; } },
  { flag: 'History', color: '#7a5a8a', html: () => {
    const lo = h => h.income - h.fixed - h.card - h.biz;
    const avg = HISTORY.reduce((a, h) => a + lo(h), 0) / HISTORY.length;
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

let cur = 0;
export function renderFinances(el) {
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