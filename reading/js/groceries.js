// The Week and Groceries tabs of Fitness. The week: every day has the usual meals (picked on Diet) until one is swapped for that day
// only; it repeats every week. The grocery list is worked out from it, in whole packages, by aisle. What's checked off stays on
// this phone; things added by hand are saved with everything else.
import { list, get, setList, newId } from './store.js';
import { AISLES, FOOD } from './aldi.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), n0 = n => Math.round(n || 0).toLocaleString('en-US');
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MEAL4 = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
// what's eaten: the day's own picks if it has any, else the usual. (none: she said nothing that time)
export const usual = meal => list('meal').filter(m => m.meal === meal && m.day === undefined);
export const ownDay = (meal, day) => list('meal').filter(m => m.meal === meal && m.day === String(day));
export const eaten = (meal, day) => { if (day === undefined) return usual(meal); const own = ownDay(meal, day); return own.length ? own.filter(m => !m.none) : usual(meal); };
// set one meal of one day (null: back to the usual)
export function setDay(meal, day, items) { const d = String(day), mine = items === null ? [] : items.length ? items : usual(meal).length ? [{ meal, what: 'Nothing', none: 1 }] : []; setList('meal', L => [...L.filter(m => !(m.meal === meal && m.day === d)), ...mine.map(m => ({ ...m, meal, day: d, id: newId() }))], `Meals: ${DAYS[day]} ${meal.toLowerCase()} (from phone)`); }

export function weekHTML() { const now = new Date().getDay(); return `<h2 class="sec"><u>Week</u></h2><p class="lead">Your usual meals, every day. Tap a meal to change it for that day only.</p><div class="week">${DAYS.map((d, i) => { const all = MEAL4.flatMap(m => eaten(m, i)), cal = all.reduce((a, m) => a + (m.cal || 0), 0), p = all.reduce((a, m) => a + (m.p || 0), 0);
  return `<section class="wday mday${i === now ? ' today' : ''}"><h3>${d} <small>${i === now ? 'today · ' : ''}${all.length ? `${n0(cal)} cal · ${n0(p)}g protein` : 'nothing picked yet'}</small></h3>${MEAL4.map(m => { const own = ownDay(m, i), L = eaten(m, i); return `<button type="button" class="mrow${own.length ? ' own' : ''}" data-week-meal="${m}|${i}"><span class="mm">${m}</span><span class="mf">${L.map(x => esc(x.what)).join(', ') || (own.length ? 'nothing' : '<i>choose</i>')}</span></button>`; }).join('')}</section>`; }).join('')}</div>`; }

// ---- the list ----
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const people = () => read('nh.people', 1), got = () => read('nh.got', {}), have = () => read('nh.have', {});
export function shopping() { const need = {}, serv = new Map(), hand = new Set(), lines = [], n = people();
  for (let d = 0; d < 7; d++) for (const meal of MEAL4) for (const m of eaten(meal, d)) { const r = m.recipe && get('recipe', m.recipe); if (r) serv.set(r.id, [r, (serv.get(r.id)?.[1] || 0) + (m.size || 1) * n]); else hand.add(m.what); }
  // something cooked is made a whole batch at a time; put-together meals are counted exactly
  const cook = []; for (const [r, s] of serv.values()) { const makes = r.serves || 1, times = makes > 1 && !r.quick ? Math.ceil(s / makes - .01) : s / makes; if (makes > 1 && !r.quick) cook.push([r, times, s]);
    if (r.shop) for (const x of r.shop.split(' ')) { const [k0, q] = x.split(':'), f = FOOD[k0]; if (!f) continue; const k = f[5] || k0; need[k] = (need[k] || 0) + +q * times * (f[5] ? 1 / f[2] : 1); }
    else for (const l of (r.ingredients || '').split('\n').map(x => x.trim()).filter(Boolean)) lines.push([`${l}${times > 1 ? ` (x${Math.ceil(times)})` : ''}`, r.title]); }
  const rows = [], check = []; let cost = 0; for (const [k, q] of Object.entries(need)) { const [name, aisle, per, pack, price] = FOOD[k]; if (!aisle) { check.push(name); continue; }
    if (pack === 'lb') { const lb = Math.ceil(q * 4 - .05) / 4; cost += lb * price; rows.push({ k, name, aisle, how: `${lb} lb`, $: lb * price }); } else { const c = Math.max(1, Math.ceil(q / per - .03)); cost += c * price; rows.push({ k, name, aisle, how: pack ? `${c} ${pack}${c > 1 && !/oz$|dozen/.test(pack) ? (/ch$/.test(pack) ? 'es' : 's') : ''}`.replace(/^(\d+) (\d)/, (_, n, d) => n === '1' ? d : `${n} x ${d}`) : `${c}`, $: c * price }); } }
  const H = have(); cost = rows.reduce((a, r) => a + (H[r.k] ? 0 : r.$), 0);
  return { rows, check: check.sort(), lines, hand: [...hand], cook, cost }; }
export function groceriesHTML() { const S = shopping(), G = got(), H = have(), own = list('grocery'), HAVE = [], hb = (key, name) => `<button type="button" class="chg" data-have="${esc(key)}" aria-label="Already have ${esc(name)}">have it</button>`, row = (key, name, how, extra = hb(key, name)) => H[key] && !key.startsWith('g:') ? (HAVE.push([key, name]), '') : `<div class="gro${G[key] ? ' in' : ''}"><button type="button" data-got="${esc(key)}" aria-pressed="${!!G[key]}"><i class="bx"></i><span>${esc(name)}</span>${how ? `<small>${esc(how)}</small>` : ''}</button>${extra}</div>`;
  const n = people(), some = S.rows.length || S.lines.length || own.length;
  return `<h2 class="sec"><u>Groceries</u>${S.rows.length ? ` <small>about $${n0(S.cost)}</small>` : ''}</h2><div class="ppl"><span>Cooking for</span>${[1, 2].map(x => `<button type="button" data-people="${x}" class="${x === n ? 'on' : ''}">${x === 1 ? 'just me' : '2 of us'}</button>`).join('')}</div>` +
    (some ? '' : '<p class="clear">Pick your meals on Diet or Week, and the list writes itself.</p>') +
    AISLES.map(a => { const L = S.rows.filter(r => r.aisle === a).sort((x, y) => x.name.localeCompare(y.name)); const h = L.map(r => row(r.k, r.name, r.how)).join(''); return h ? `<h3 class="sub">${a.replace('&', '&amp;')}</h3>${h}` : ''; }).join('') +
    (h => h ? `<h3 class="sub">From your own recipes</h3>${h}` : '')(S.lines.map(([l, t]) => row('l:' + t + l, l, t)).join('')) +
    `<h3 class="sub">Added by you</h3>${own.map(g => row('g:' + g.id, g.what, g.how, `<button type="button" class="chg" data-item="grocery|${g.id}">change</button>`)).join('')}<button type="button" class="madd" data-new="grocery">+ add something</button>` +
    (HAVE.length ? `<h3 class="sub">Already have <small>off the list</small></h3>${HAVE.map(([k, n]) => `<div class="gro had"><span>${esc(n)}</span><button type="button" class="chg" data-have="${esc(k)}">put back</button></div>`).join('')}` : '') +
    (S.check.length ? `<h3 class="sub">Check you have</h3><p class="lead">${S.check.join(', ').replace(/^./, c => c.toUpperCase())}</p>` : '') +
    (S.cook.length ? `<h3 class="sub">To cook this week</h3>${S.cook.map(([r, t, s]) => `<button type="button" class="it recipe" data-recipe="${r.id}"><span class="w"><span class="tx">${esc(r.title)}</span><span class="note">${t > 1 ? `make it ${t} times` : 'make it once'} · ${Math.round(s * 10) / 10} of ${t * r.serves} servings planned</span></span></button>`).join('')}` : '') +
    (S.hand.length ? `<p class="lead">Not on the list, because they were written in: ${S.hand.map(esc).join(', ')}.</p>` : '') + (Object.keys(G).length || HAVE.length ? '<button type="button" class="madd" data-newlist>Start a new list (clears checks and "have it")</button>' : ''); }
// checking things off, how many people, and starting over
export function initGroceries(redraw) { document.addEventListener('click', e => { const hv = e.target.closest('[data-have]'); if (hv) { const H = have(), k = hv.dataset.have; H[k] ? delete H[k] : H[k] = 1; write('nh.have', H); return redraw(); }
  const g = e.target.closest('[data-got]'), p = e.target.closest('[data-people]'); if (g) { const G = got(), k = g.dataset.got; G[k] ? delete G[k] : G[k] = 1; write('nh.got', G); g.parentElement.classList.toggle('in', !!G[k]); g.setAttribute('aria-pressed', !!G[k]); return; }
  if (p) { write('nh.people', +p.dataset.people); redraw(); } if (e.target.closest('[data-newlist]')) { write('nh.got', {}); write('nh.have', {}); redraw(); } }); }
