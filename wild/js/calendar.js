// The Calendar page (moved in from lab/calendar.html, 2026-11-29). renderCalendar(el) draws it into the page; its own
// pages (day, week) turn over inside the app's page. Real items (2026-12-20): every dated to-do in tasks.md, the big
// congregation dates and LDC days (congregation/app.json), and calendar/app.json: the agent's snapshot of the iPhone
// calendar plus the monthly bills, which show as to-dos on their due day.
import { calVista, vistaHTML, wake as wakeVista } from './vista.js';
import { cached, cachedJSON, parseTasks } from './data.js';
import { catOf } from './todos.js';
function realItems(today, iso, addDays, asDate) {
  const out = [], esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CAT = { theo: 'theo', money: 'money', home: 'other' };
  parseTasks(cached('tasks.md')).forEach(t => { if (t.due) out.push({ kind: 'todo', due: t.due, what: esc(t.text), cat: CAT[catOf(t)], imp: t.pri }); });
  // spans (CO visit, LDC, convention) go on every day they cover
  const span = (from, to, add) => { for (let d = asDate(from), end = asDate(to || from); d <= end; d = addDays(d, 1)) add(iso(d)); };
  const C = cachedJSON('congregation/app.json') || {};
  (C.dates || []).forEach(x => span(x.date, x.end, on => out.push({ kind: 'cal', on, what: esc(x.what), cat: 'theo' })));
  (C.ldc || []).filter(x => x.date).forEach(x => span(x.date, x.end, on => out.push({ kind: 'cal', on, what: esc(x.what), cat: 'theo' })));
  const K = cachedJSON('calendar/app.json') || {};
  const from = addDays(today, -62), to = addDays(today, 400);   // the months anyone will page to
  (K.events || []).forEach(x => {
    if (x.monthly) { const d0 = asDate(x.date), day = d0.getDate();
      for (let m = new Date(from.getFullYear(), from.getMonth(), 1); m <= to; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) {
        const d = new Date(m.getFullYear(), m.getMonth(), day); if (d >= d0 && d.getMonth() === m.getMonth()) out.push({ kind: 'cal', on: iso(d), time: x.time, what: esc(x.what), cat: x.cat || 'other' }); } }
    else span(x.date, x.end, on => out.push({ kind: 'cal', on, time: on === x.date ? x.time : null, what: esc(x.what), cat: x.cat || 'other' })); });
  // the monthly bills: a to-do on the due day each month (a day past the month's end lands on its last day)
  (K.bills || []).forEach(b => {
    for (let m = new Date(from.getFullYear(), from.getMonth(), 1); m <= to; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) {
      const last = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), day = b.day === 'last' ? last : Math.min(+b.day, last);
      out.push({ kind: 'todo', due: iso(new Date(m.getFullYear(), m.getMonth(), day)), what: esc(b.what), cat: 'money', imp: b.imp || 0 }); } });
  return out;
}
const MARKUP = "<div id=\"cal-stack\"><div class=\"sheet\" id=\"cal-month\"></div></div>\n<svg class=\"flayer\" aria-hidden=\"true\"><g fill=\"#1d1208\"><polygon id=\"cal-sh1\" opacity=\".06\"/><polygon id=\"cal-sh2\" opacity=\".06\"/><polygon id=\"cal-sh3\" opacity=\".07\"/></g></svg>\n<div class=\"flapback\" id=\"cal-flap\"></div>\n<svg class=\"flayer\" aria-hidden=\"true\">\n <defs><clipPath id=\"cal-flapClip\"><polygon id=\"cal-flapClipP\"/></clipPath></defs>\n <g clip-path=\"url(#cal-flapClip)\"><path id=\"cal-hatch\" stroke=\"#5a4526\" stroke-width=\"1\" stroke-linecap=\"round\" fill=\"none\" opacity=\".45\"/></g>\n <g fill=\"none\" stroke=\"#43293a\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon id=\"cal-edge2\" stroke-width=\".7\" opacity=\".35\"/><polygon id=\"cal-edge\" stroke-width=\"1.5\"/></g>\n</svg>";
// what's scheduled on a day (calendar items, not to-dos), for Home's "Today": [{ time, what, cat }]
export function eventsOn(s) {
  const p = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const asDate = q => { const [y, m, d] = q.split('-').map(Number); return new Date(y, m - 1, d); };
  return realItems(asDate(s), iso, addDays, asDate).filter(i => i.kind === 'cal' && i.on === s).map(i => ({ time: i.time || 'all day', what: i.what, cat: i.cat }));
}
export function renderCalendar(root, { again = false } = {}) {
  root.innerHTML = '<div class="cal">' + MARKUP + '</div>';

  // ---- the items (none until the real calendar is hooked up) ----
  const CATS = [['theo', 'Theocratic'], ['appt', 'Appointments'], ['money', 'Bills & money'], ['family', 'Family & friends'], ['other', 'Everything else']];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const asDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const T = n => iso(addDays(today, n));
  // kind: cal (has a time or is on a day) | todo (do = do it on, due = due by)
  const ITEMS = realItems(today, iso, addDays, asDate);
  let shown = new Set(CATS.map(c => c[0])), month = new Date(today.getFullYear(), today.getMonth(), 1);
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const md = d => `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  // everything on a day: calendar items (by time) first, then to-dos (to do that day, then due that day)
  const mins = t => { if (!t) return -1; const [, h, m, ap] = /(\d+):(\d+) (am|pm)/.exec(t); return (+h % 12 + (ap === 'pm' ? 12 : 0)) * 60 + +m; };
  function onDay(s) { const vis = ITEMS.filter(i => shown.has(i.cat));
    return { cal: vis.filter(i => i.kind === 'cal' && i.on === s).sort((a, b) => mins(a.time) - mins(b.time)),
      todo: vis.filter(i => i.kind === 'todo' && i.do === s), due: vis.filter(i => i.kind === 'todo' && i.due === s && i.do !== s) }; }
  const marks = i => [i.kind === 'todo' ? ['', 'u1', 'u2'][i.imp || 0] : '', i.bold ? 'b' : ''].join(' ');

  // ---- the month page ----
  function monthHTML() { const y = month.getFullYear(), m = month.getMonth(), start = addDays(month, -month.getDay());
    let rows = 0; for (let w = 0; w < 6; w++) { if (w > 3 && addDays(start, w * 7).getMonth() !== m) break; rows++; }
    // the weeks stretch to fill the screen, so a 5-week month has room for a third item in each day
    const fit = rows <= 5 ? 3 : 2;
    let cells = '';
    for (let w = 0; w < rows; w++) { const ws = addDays(start, w * 7);
      cells += `<button class="wk" data-week="${iso(ws)}" aria-label="Week of ${md(ws)}">&rsaquo;</button>`;
      for (let k = 0; k < 7; k++) { const d = addDays(ws, k), s = iso(d), o = onDay(s), all = [...o.cal, ...o.todo, ...o.due];
        cells += `<button class="day${d.getMonth() !== m ? ' other' : ''}${s === iso(today) ? ' today' : ''}" data-day="${s}"><span class="n">${d.getDate()}</span>` +
          all.slice(0, fit).map(i => `<span class="e"><span class="hl c-${i.cat}">${i.what}</span></span>`).join('') +
          (all.length > fit ? `<span class="more">+${all.length - fit}</span>` : '') + `</button>`; } }
    // the month name is the page's heading; the category filters sit under the grid like a key
    return `<div class="mhead"><button class="pg" data-mon="-1" aria-label="Last month">&lsaquo;</button><h1 class="name ink">${MONTHS[m]} ${y}</h1><button class="pg" data-mon="1" aria-label="Next month">&rsaquo;</button></div>
      <div class="grid" style="--rows:${rows}"><span class="wd"></span>${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => `<span class="wd">${d}</span>`).join('')}${cells}</div>
      <div class="cats">${CATS.map(([k, n]) => `<button class="cat${shown.has(k) ? '' : ' off'}" data-cat="${k}"><span class="hl c-${k}">${n}</span></button>`).join('')}</div>`; }

  // ---- page turns, the same fold as the app's page: a corner lifts, the page folds back along a crease showing its back
  // (pen hatching along the fold, wobbly ink edge, a soft shadow), in 6 drawings at 8 a second. Forward (open a
  // day/week, next): the top-right corner of this page turns over to the left, uncovering the new page underneath. Back
  // (previous, back to the month): the page comes back over from the left the same way, in reverse. ----
  const TICK = 167, sleep = ms => new Promise(r => setTimeout(r, ms));
  const stack = document.getElementById('cal-stack'), flapEl = document.getElementById('cal-flap');
  const $ = id => document.getElementById('cal-' + id);
  let cur = document.getElementById('cal-month'), busy = false, view = null;   // view: null (month) | {type:'day'|'week', date}
  const clipPoly = (poly, keep) => { const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ka = keep(a), kb = keep(b);
      if (ka) out.push(a); if (ka !== kb) { const fa = keep.f(a), fb = keep.f(b), t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out; };
  const pts = p => p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
  const poly = p => 'polygon(' + (p.length ? p : [[0, 0], [0, 0], [0, 0]]).map(q => q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px').join(',') + ')';
  const nz = (x, y, sd) => Math.sin(x * .11 + y * .07 + sd) * .6 + Math.sin(x * .031 - y * .045 + sd * 1.7) * .9 + Math.sin(x * .27 + y * .19 + sd * 2.3) * .25;
  const wob = (p, sd, amp) => { const out = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, n = Math.max(1, Math.ceil(L / 9)), ux = -dy / L, uy = dx / L;
      for (let j = 0; j < n; j++) { const t = j / n, x = a[0] + dx * t, y = a[1] + dy * t, o = j ? nz(x, y, sd) * amp : 0; out.push([x + ux * o, y + uy * o]); } } return out; };
  // draw page `el` turned by k (0 flat .. 1 gone off the left edge)
  function fold(el, k) { const R = (root.closest('.content') || document.documentElement).getBoundingClientRect(), W = R.width, H = R.height, C = [W, 0];
    if (k <= 0) { el.style.clipPath = ''; flapEl.style.display = 'none'; ['sh1', 'sh2', 'sh3', 'edge', 'edge2', 'flapClipP'].forEach(id => $(id).setAttribute('points', '')); $('hatch').setAttribute('d', ''); return; }
    const P = [W - k * 2.1 * W, H * .34 * k * (1 - k)];
    const vx = P[0] - C[0], vy = P[1] - C[1], len = Math.hypot(vx, vy), nx = vx / len, ny = vy / len, M = [(C[0] + P[0]) / 2, (C[1] + P[1]) / 2], md = M[0] * nx + M[1] * ny;
    const f = X => X[0] * nx + X[1] * ny - md, rect = [[0, 0], [W, 0], [W, H], [0, H]];
    const keepFront = X => f(X) >= 0; keepFront.f = f; const keepFlap = X => f(X) < 0; keepFlap.f = X => -f(X);
    const fr = clipPoly(rect, keepFront), fl = clipPoly(rect, keepFlap);
    const a = 1 - 2 * nx * nx, b = -2 * nx * ny, d = 1 - 2 * ny * ny, e = 2 * md * nx, g = 2 * md * ny;
    const mir = fl.map(([x, y]) => [a * x + b * y + e, b * x + d * y + g]);
    el.style.clipPath = poly(fr);
    flapEl.style.display = 'block'; flapEl.style.transform = `matrix(${a},${b},${b},${d},${e},${g})`; flapEl.style.clipPath = poly(fl);
    [[-2, 3], [-4, 6], [-7, 10]].forEach(([ox, oy], i) => $('sh' + (i + 1)).setAttribute('points', pts(mir.map(([x, y]) => [x + ox, y + oy]))));
    $('edge').setAttribute('points', pts(wob(mir, 0, 1.3))); $('edge2').setAttribute('points', pts(wob(mir.map(([x, y]) => [x - 1.4, y + 1.1]), 4, 1.6)));
    $('flapClipP').setAttribute('points', pts(mir));
    const tx = -ny, ty = nx, reach = Math.hypot(W, H); let h = '', s = 0;
    for (let q = -reach; q < reach; q += 3.5 + ((s % 7) * .6)) { s = (s * 9301 + 49297) % 233280; const r = s / 233280;
      const x0 = M[0] + tx * q, y0 = M[1] + ty * q, L = 5 + r * r * 22, lean = (r - .5) * 6 + 3;
      h += `M${x0.toFixed(1)} ${y0.toFixed(1)} l${(nx * L + tx * lean).toFixed(1)} ${(ny * L + ty * lean).toFixed(1)} `; }
    $('hatch').setAttribute('d', h); }
  // 6 drawings on a slightly quicker beat (8 a second) than the scene's, so the turn reads a hair smoother
  const STEPS = [.12, .28, .45, .62, .8, 1], TURN = 125;
  // a page = its writing on one layer of its own (the ink texture is drawn once, then the fold only clips it, so the phone
  // never redraws the filtered text while the page turns) + the footer buttons pinned to the bottom of the screen
  // the month's painting (its season follows the month being looked at), taped in at the top of the month page
  const monthPlate = () => vistaHTML(calVista(month.getMonth())), wake = (el, still = true) => { const f = el.querySelector('.vista'), p = calVista(month.getMonth()); document.body.style.setProperty('--grow', `url(${new URL(`../assets/${p.front}.webp`, import.meta.url).href})`); if (f) wakeVista(f, p, { again: still, delay: 220 }); };
  function makeSheet(html) { const el = document.createElement('div'); el.className = 'sheet'; const i = html.indexOf('<div class="tfoot"');
    el.innerHTML = `${html.includes('class="grid') ? monthPlate() : ''}<div class="ink-layer">${i < 0 ? html : html.slice(0, i)}</div>${i < 0 ? '' : html.slice(i)}`; return el; }
  async function turnTo(html, back = false, onStep) { busy = true; const el = makeSheet(html);
    if (back) fold(el, 1); stack.appendChild(el); fitWords(el); wake(el); if (!back) stack.insertBefore(el, cur);
    const ks = back ? [...STEPS].reverse().slice(1).concat(0) : STEPS, folding = back ? el : cur;
    for (let i = 0; i < ks.length; i++) { fold(folding, ks[i]); onStep?.(i, el); await sleep(TURN); }
    if (!back) fold(cur, 0);
    cur.remove();
    cur = el; busy = false; return el; }
  // as a day page is uncovered: the date is written across in 3 strokes, then the items come in (2 drawings). It starts
  // while the old page is still lifting away, so the page is ready about when the turn ends.
  async function writeIn(el) { const t = el.querySelector('.dtitle'), it = el.querySelector('.items-in');
    for (const c of ['w1', 'w2', 'w3']) { t.classList.add(c); await sleep(TURN); } it.classList.add('s1'); await sleep(TURN); it.classList.add('s2'); }const written = html => html.replace('class="dtitle ink"', 'class="dtitle ink w3"').replace('class="items-in"', 'class="items-in s2"');
  // ---- the day planner page ----
  function dayHTML(s) { const d = asDate(s), o = onDay(s);
    const row = (i, tm) => `<div class="it">${tm}<span><span class="hl c-${i.cat}"><span class="${marks(i)}">${i.what}</span></span></span></div>`;
    return `<div class="dtitle ink">${DAYS[d.getDay()]} ${md(d)}-${String(d.getFullYear()).slice(2)}</div><div class="items-in">
      <div class="sec ink">Scheduled</div>${o.cal.length ? o.cal.map(i => row(i, `<span class="tm">${i.time || 'all day'}</span>`)).join('') : '<div class="empty">nothing scheduled</div>'}
      <div class="sec ink">To-dos</div>${o.todo.length ? o.todo.map(i => row(i, '<span class="cb"></span>')).join('') : '<div class="empty">nothing to do</div>'}
      ${o.due.length ? `<div class="sec ink">Due today</div>${o.due.map(i => row(i, '<span class="cb"></span>')).join('')}` : ''}</div>
      <div class="tfoot"><button class="pg" data-go="-1">&lsaquo; ${DAYS[addDays(d, -1).getDay()].slice(0, 3)}</button><button class="pg small" data-back>back to the month</button><button class="pg" data-go="1">${DAYS[addDays(d, 1).getDay()].slice(0, 3)} &rsaquo;</button></div>`; }

  // ---- the week planner rundown ----
  function weekHTML(s) { const ws = asDate(s);
    return `<div class="dtitle ink w3">Week of ${md(ws)}</div>` + Array.from({ length: 7 }, (_, k) => { const d = addDays(ws, k), ds = iso(d), o = onDay(ds);
      const es = [...o.cal.map(i => `<span><span class="hl c-${i.cat}">${i.time ? i.time + ' ' : ''}${i.what}</span></span>`),
        ...[...o.todo, ...o.due].map(i => `<span>&#9633; <span class="hl c-${i.cat}"><span class="${marks(i)}">${i.what}</span></span>${o.due.includes(i) ? ' <small>(due)</small>' : ''}</span>`)];
      return `<button class="strip${ds === iso(today) ? ' today' : ''}" data-day="${ds}"><span class="dn ink">${DAYS[d.getDay()].slice(0, 3)}<small>${md(d)}</small></span><span class="es">${es.join('') || '<span class="empty">&mdash;</span>'}</span></button>`; }).join('') +
      `<div class="tfoot"><button class="pg" data-wgo="-1">&lsaquo; last week</button><button class="pg small" data-back>back to the month</button><button class="pg" data-wgo="1">next week &rsaquo;</button></div>`; }

  // month entries: keep only the whole words that fit in the day box (never cut a word in half). Measured off-screen
  // with the same pen (no layout per word), so the month draws quickly.
  const meas = document.createElement('canvas').getContext('2d');
  function fitWords(root) { const es = root.querySelectorAll('.day .e'); if (!es.length) return; const room = es[0].clientWidth - 6;
    const w = (txt, fs) => { meas.font = `600 ${fs}px "Crimson Pro"`; return meas.measureText(txt).width; };
    es.forEach(e => { const hl = e.firstElementChild, words = (hl.dataset.full || hl.textContent).split(' '); hl.dataset.full = words.join(' ');
      let n = words.length; while (n > 1 && w(words.slice(0, n).join(' '), 13) > room) n--;
      hl.textContent = words.slice(0, n).join(' ');
      // a single word that's still too long gets written a little smaller instead of cut
      let fs = 13; while (fs > 9 && w(hl.textContent, fs) > room) fs -= .5; e.style.fontSize = fs < 13 ? fs + 'px' : ''; }); }async function openDay(s, back) { view = { type: 'day', date: s }; const h = dayHTML(s);
    if (back) await turnTo(written(h), true); else { let w; await turnTo(h, false, (i, el) => { if (i === 3) w = writeIn(el); }); await w; } }
  async function openWeek(s, back) { view = { type: 'week', date: s }; await turnTo(weekHTML(s), back); }
  async function toMonth() { view = null; await turnTo(monthHTML(), true); }
  stack.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || busy) return;
    if (b.dataset.mon) { const n = +b.dataset.mon; month = new Date(month.getFullYear(), month.getMonth() + n, 1); turnTo(monthHTML(), n < 0); }
    else if (b.dataset.cat) { const k = b.dataset.cat; shown.has(k) ? shown.delete(k) : shown.add(k); cur.querySelector('.ink-layer').innerHTML = monthHTML(); fitWords(cur); }
    else if (b.dataset.week) openWeek(b.dataset.week);
    else if ('back' in b.dataset) toMonth();
    else if (b.dataset.go) openDay(iso(addDays(asDate(view.date), +b.dataset.go)), +b.dataset.go < 0);
    else if (b.dataset.wgo) openWeek(iso(addDays(asDate(view.date), 7 * b.dataset.wgo)), +b.dataset.wgo < 0);
    else if (b.dataset.day) openDay(b.dataset.day); });
  let sx0 = null; stack.addEventListener('touchstart', e => sx0 = e.touches[0].clientX, { passive: true });
  stack.addEventListener('touchend', e => { if (sx0 === null || busy || !view) return; const dx = e.changedTouches[0].clientX - sx0; sx0 = null; if (Math.abs(dx) < 60) return;
    const dir = dx < 0 ? 1 : -1; if (view.type === 'day') openDay(iso(addDays(asDate(view.date), dir)), dir < 0); else openWeek(iso(addDays(asDate(view.date), 7 * dir)), dir < 0); });
  cur.innerHTML = `${monthPlate()}<div class="ink-layer">${monthHTML()}</div>`; wake(cur, again); document.fonts.ready.then(() => fitWords(cur));

}
