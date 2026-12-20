// The inbox on the inside cover (moved in from lab/inbox.html, 2026-11-29). Sample items only; filing doesn't save
// anywhere yet (that comes when the to-dos and calendar are hooked up).
export function initInbox() {


  // sample items, with the agent's best guess for each (made up, for the test)
  const ITEMS = [
    // each unsure item shows where it came from, a short quote of it, and why the agent wasn't sure (decided 2026-12-19)
    { from: 'Email · dentist office', src: 'Email from Bright Smile Dental, “Appointment reminder”, Dec 17', quote: 'We have you down for a cleaning on Thursday. Please call if you need to reschedule.', why: 'It says Thursday but not which one, or a time.', what: 'Cleaning appointment', kind: 'schedule', on: '2026-12-24', time: '2:00 pm', theo: false, imp: 0 },
    { from: 'WhatsApp · cart group', src: 'WhatsApp, cart witnessing group, Dec 18', quote: 'Anyone free Saturday morning? Need one more for the 9 to 11 spot.', why: 'They asked for a volunteer. Not sure you said yes.', what: 'Cart witnessing shift', kind: 'schedule', on: '2026-12-26', time: '9:00 am', theo: true, imp: 0 },
    { from: 'Email · state DMV', src: 'Email from the state DMV, “Renewal notice”, Dec 16', quote: 'Your registration expires January 15. Renew online to avoid a late fee.', why: 'You have two cars. Not sure which one.', what: 'Renew car registration', kind: 'todo', due: '2027-01-15', theo: false, imp: 2 },
    { from: 'Your capture', src: 'Your capture in the app, Dec 18, 8:42 pm', quote: 'printer paper', why: 'No date, and not sure how much it matters.', what: 'Buy printer paper', kind: 'todo', theo: false, imp: 0 },
    { from: 'NW Publisher', src: 'NW Publisher screenshot, Dec 13', quote: 'Bible Reading · (your name)', why: 'The screenshot cut off the date line.', what: 'Prepare Bible reading for Thursday', kind: 'todo', do: '2026-12-22', due: '2026-12-23', theo: true, imp: 1 },
  ];
  // the "Filed for you" note (decided 2026-12-19): information only, what the agent filed straight in since you last
  // looked. It sits on top; "Got it" crumples it away. No undo here (that's done by telling the agent). Made up.
  const FILED = { info: true, color: '#cfe2f6', since: 'Since Thursday', items: [
    { what: 'Pay the water bill', kind: 'todo', when: 'due Mon Dec 28', imp: 1 },
    { what: 'Family worship', kind: 'schedule', when: 'Mon Dec 21 · 7:00 pm', theo: true },
    { what: 'Change the furnace filter', kind: 'todo', when: 'due Sat Jan 2', imp: 0 },
    { what: 'Prepare Watchtower reading', kind: 'todo', when: 'due Sat Jan 9', imp: 2, theo: true },
  ] };
  const COLORS = ['#fff6cf', '#fde9cc', '#f7f4d4', '#eef4d6', '#fbe5d2'];   // soft, a little faded, like the cover
  // each note in the stack sits a little crooked and off-square: [tilt, nudge x, nudge y]
  const MESS = [[-3, 0, 0], [6, 9, -5], [-7, -10, 3], [9, 6, -11]];
  const stack = document.getElementById('stack'), big = document.getElementById('big'), veil = document.getElementById('veil');
  let queue = ITEMS.map((x, i) => ({ ...x, color: COLORS[i % COLORS.length], bold: false }));
  queue.unshift(FILED);

  function drawStack() {
    if (!queue.length) { stack.hidden = true; document.getElementById('sorted').hidden = false; return; }
    const n = Math.min(queue.length, 4);
    stack.innerHTML = Array.from({ length: n }, (_, k) => { const i = n - 1 - k, it = queue[i];
      const face = it.info ? `<b>Filed for you</b><small>${it.items.length} things</small>` : it.what;
      return `<span class="n${i === 0 ? ' top' : ''}${i === 0 && it.info ? ' info' : ''}" style="background:${it.color};transform:translate(${MESS[i][1]}px,${MESS[i][2]}px) rotate(${MESS[i][0]}deg)">${i === 0 ? face : ''}</span>`; }).join('') +
      `<span class="count">${queue.length}</span>`;
  }
  // the marks on the item's words, live while choosing
  // highlight on the outside, pen underline + bold on the inside, so both can show at once
  const marked = it => `<span class="${it.theo ? 'hl' : ''}"><span class="${[it.kind === 'todo' ? ['', 'u1', 'u2'][it.imp] : '', it.bold ? 'b' : ''].join(' ')}">${it.what}</span></span>`;
  // each circle is stretched to fit its word, so its pen line is measured on screen to draw all the way around
  const measureRings = () => big.querySelectorAll('.ring path').forEach(p => { const pen = p.closest('.pen'), sx = (pen.offsetWidth + 17) / 100, sy = (pen.offsetHeight + 7) / 40, n = 48; let len = 0, prev = null;
    for (let i = 0; i <= n; i++) { const q = p.getPointAtLength(p.getTotalLength() * i / n), x = q.x * sx, y = q.y * sy;   // layout size, not affected by the note's tilt or zoom
      if (prev) len += Math.hypot(x - prev[0], y - prev[1]); prev = [x, y]; }
    p.style.setProperty('--len', Math.ceil(len + 4) + 'px'); });
  const RING = d => `<svg class="ring${d ? ' draw' : ''}" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M18 7C36 1.5 72 1.8 88 8.6C99 13.4 99.2 27 87 32.8C68 40.4 30 40.2 13 33.6C1.4 29 .4 16.4 10 10.4C17 6 27 4.2 40 3.6C47 3.3 53 3.8 58 4.8"/></svg>`;
  let justPicked = '';   // the choice just tapped (its circle gets drawn in)
  let cur = null;   // the note that's open: the top of the stack, or a blank one from the pen
  const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // ---- dates (decided 2026-11-29): a to-do can have a "do it on" day and a "due by" day; a calendar item has its day
  // (and time). Picked with quick words, or "Pick a day" unfolds a little month page. The pond ignores dates. ----
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const day0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const plus = n => { const d = day0(); d.setDate(d.getDate() + n); return iso(d); };
  const QUICK = { today: () => plus(0), tomorrow: () => plus(1), week: () => plus((6 - day0().getDay() + 7) % 7) };   // "this week" = by Saturday
  const asDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmt = s => { const d = asDate(s); return `${DAYS[d.getDay()]} ${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const quickOf = s => Object.keys(QUICK).find(k => QUICK[k]() === s);
  // the line under the item, written small
  const when = it => it.kind === 'schedule' ? (it.on ? `on ${fmt(it.on)}${it.time ? ' · ' + it.time : ''}` : 'no day yet')
    : [it.do && `do ${fmt(it.do)}`, it.due && `due ${fmt(it.due)}`].filter(Boolean).join(' · ') || 'no date';
  // a little month page, unfolded under the line that asked for it
  function monthPage(it, key, opening) { const sel = it[key], m = it.month || asDate(sel || iso(day0())), y = m.getFullYear(), mo = m.getMonth();
    const first = new Date(y, mo, 1).getDay(), n = new Date(y, mo + 1, 0).getDate(), today = iso(day0());
    let cells = Array(first).fill('<span></span>');
    for (let d = 1; d <= n; d++) { const s = iso(new Date(y, mo, d));
      cells.push(`<button type="button" class="pen day${s === today ? ' today' : ''}" aria-pressed="${s === sel}" data-day="${key}:${s}"><span>${d}</span>${s === sel ? RING(`data-day="${key}:${s}"` === justPicked) : ''}</button>`); }
    return `<div class="month${opening ? ' in' : ''}"><div class="mhead"><button type="button" class="pen" data-mon="-1"><span>&lsaquo;</span></button><span class="mname">${MONTHS[mo]} ${y}</span><button type="button" class="pen" data-mon="1"><span>&rsaquo;</span></button></div>
      <div class="mgrid">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(w => `<span class="wd">${w}</span>`).join('')}${cells.join('')}</div></div>`; }
  function dateRow(it, key, label, withWeek, pen) { const v = it[key], q = v && quickOf(v), picked = v && !q;
    const opts = [['today', 'Today'], ['tomorrow', 'Tomorrow'], ...(withWeek ? [['week', 'This week']] : [])];
    return `<div class="row"><span class="k">${label}</span>${opts.map(([k, t]) => pen(q === k, t, `data-when="${key}:${k}"`)).join('')}
      ${pen(picked || it.pick === key, picked ? fmt(v) : 'Pick a day', `data-when="${key}:pick"`)}${key === 'on' ? '' : pen(!v, 'None', `data-when="${key}:none"`)}</div>` +
      (it.pick === key ? monthPage(it, key, justPicked === `data-when="${key}:pick"`) : ''); }
  // a time for calendar items: "At..." with No time, or "Pick a time" unfolding hours, minutes and am/pm
  const parseT = t => { const m = /^(\d+):(\d+) (am|pm)$/.exec(t || ''); return m ? { h: +m[1], m: +m[2], ap: m[3] } : null; };
  const showT = ({ h, m, ap }) => `${h}:${String(m).padStart(2, '0')} ${ap}`;
  function timeRow(it, pen) { const t = parseT(it.time), opening = justPicked === 'data-time="pick"';
    let html = `<div class="row"><span class="k">At...</span>${pen(!it.time && it.pick !== 'time', 'No time', 'data-time="none"')}${pen(!!it.time || it.pick === 'time', it.time || 'Pick a time', 'data-time="pick"')}</div>`;
    if (it.pick === 'time') html += `<div class="month${opening ? ' in' : ''}">
      <div class="tgrid">${Array.from({ length: 12 }, (_, i) => i + 1).map(h => pen(t?.h === h, String(h), `data-time="h:${h}"`).replace('class="pen"', 'class="pen day"')).join('')}</div>
      <div class="trow">${[0, 15, 30, 45].map(m => pen(t && t.m === m, ':' + String(m).padStart(2, '0'), `data-time="m:${m}"`)).join('')}</div>
      <div class="trow">${['am', 'pm'].map(a => pen(t?.ap === a, a, `data-time="ap:${a}"`)).join('')}${pen(false, 'Done', 'data-time="done"')}</div></div>`;
    return html; }
  // notify before: a little bell beside the date line; each tap moves to the next choice. With a time: at the time,
  // 15 min, 1 hr or 1 day before; without one: that morning or the day before. Faint when off.
  const BELL = '<svg viewBox="0 0 20 22" width="19" height="21" aria-hidden="true"><path d="M10 2.4c.9 0 1.4.6 1.4 1.3C14.4 4.6 15.8 7.4 15.6 10.6c-.1 2.4.6 4 2 5.2.4.4.2 1-.3 1H2.8c-.6 0-.8-.6-.4-1 1.4-1.2 2.1-2.8 2-5.2C4.2 7.4 5.6 4.6 8.6 3.7c0-.7.5-1.3 1.4-1.3z" fill="none" stroke="#1d1812" stroke-width="1.4" stroke-linejoin="round"/><path d="M7.8 18.6c.4 1.3 1.2 1.9 2.2 1.9s1.8-.6 2.2-1.9" fill="none" stroke="#1d1812" stroke-width="1.4" stroke-linecap="round"/></svg>';
  const NOTIFY = { timed: [null, 'at the time', '15 min before', '1 hr before', '1 day before'], untimed: [null, 'that morning', '1 day before'] };
  const hasDate = it => it.kind === 'schedule' ? !!it.on : !!(it.do || it.due);
  const notifyList = it => NOTIFY[it.kind === 'schedule' && it.time ? 'timed' : 'untimed'];
  const bell = it => hasDate(it) ? `<button type="button" class="bell${it.notify ? ' on' : ''}${justPicked === 'data-bell' ? ' ring' : ''}" data-bell aria-label="Notify before">${BELL}${it.notify ? `<span>${it.notify}</span>` : ''}</button>` : '';
  // the info note: a list of what was filed, each with the marks it got (highlight, red underlines), and "Got it"
  const lineMarks = x => `<span class="${x.theo ? 'hl' : ''}"><span class="${x.kind === 'todo' ? ['', 'u1', 'u2'][x.imp] : ''}">${x.what}</span></span>`;
  const drawInfo = it => { big.innerHTML = `<div class="from">Filed for you</div><p class="sum">${it.since} · ${it.items.length} things went straight onto your list</p>
      <ul>${it.items.map(x => `<li><span class="d">–</span><span class="w">${lineMarks(x)}<small>${x.kind === 'todo' ? 'to-do' : 'calendar'} · ${x.when}</small></span></li>`).join('')}</ul>
      <div class="acts"><button type="button" class="pen file" data-act="toss">Got it</button></div>`; };
  function drawBig() { const it = cur;
    big.style.background = it.color; big.classList.toggle('info', !!it.info);
    if (it.info) return drawInfo(it);
    const ring = RING; const _r = d => `<svg class="ring${d ? ' draw' : ''}" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M18 7C36 1.5 72 1.8 88 8.6C99 13.4 99.2 27 87 32.8C68 40.4 30 40.2 13 33.6C1.4 29 .4 16.4 10 10.4C17 6 27 4.2 40 3.6C47 3.3 53 3.8 58 4.8"/></svg>`;
    const pen = (on, label, data) => `<button type="button" class="pen" aria-pressed="${on}" ${data}><span>${label}</span>${on ? ring(data === justPicked) : ''}</button>`;
    big.innerHTML = `<div class="from">${it.from}</div>${it.src ? `<div class="src"><div class="where">${it.src}</div><blockquote>“${it.quote}”</blockquote><div class="why"><b>Not sure:</b> ${it.why}</div></div>` : ''}
      ${it.isNew ? `<textarea class="write" rows="2" placeholder="Write it here...">${esc(it.what)}</textarea>` : `<p class="what">${marked(it)}</p>`}<div class="guess"><span>${when(it)}</span>${bell(it)}</div>
      <div class="row"><span class="k">It's a...</span>${pen(it.kind === 'todo', 'To-do', 'data-kind="todo"')}${pen(it.kind === 'schedule', 'On the calendar', 'data-kind="schedule"')}</div>
      ${it.kind === 'todo' ? `<div class="row${justPicked === 'data-kind="todo"' ? ' in' : ''}"><span class="k">How important?</span>${['Not urgent', 'Important', 'Urgent'].map((t, i) => pen(it.imp === i, t, `data-imp="${i}"`)).join('')}</div>` : ''}
      ${it.kind === 'schedule' ? dateRow(it, 'on', 'When?', false, pen) + timeRow(it, pen) : dateRow(it, 'do', 'Do it on...', false, pen) + dateRow(it, 'due', 'Due by...', true, pen)}
      <div class="row"><span class="k">Mark it</span>${pen(it.theo, 'Theocratic', 'data-theo')}${pen(it.bold, '<b>Bold</b>', 'data-bold')}</div>
      <div class="acts"><button type="button" class="pen toss" data-act="toss">Toss</button><button type="button" class="pen file" data-act="file">File it</button></div>`; measureRings();
    big.querySelector('.write')?.addEventListener('input', e => { it.what = e.target.value; }); }
  // ---- motion: a few drawings on the ~6-a-second beat, like everything else in the app ----
  const TICK = 167, sleep = ms => new Promise(r => setTimeout(r, ms));
  let moving = false;
  // where the stack is, as an offset from the screen centre, and how big the stack's note is next to the big one
  let origin = stack;   // where the note comes from and goes back to
  const fromStack = () => { const s = origin.getBoundingClientRect(), b = big.getBoundingClientRect();
    return { dx: s.left + s.width / 2 - innerWidth / 2, dy: s.top + s.height / 2 - innerHeight / 2, k: s.width / b.width }; };
  const at = (dx, dy, rot, k) => big.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${rot}deg) scale(${k})`;
  async function steps(frames, veilTo) { for (const [dx, dy, rot, k, v] of frames) { at(dx, dy, rot, k); veil.style.opacity = v; await sleep(TICK); } }
  async function open() { if (!queue.length || moving) return; moving = true; origin = stack; cur = queue[0]; justPicked = ''; drawBig(); big.classList.remove('landed');
    at(0, 0, 0, 1); const s = fromStack(); big.classList.remove('out'); veil.classList.add('on');
    // peels off the stack, comes up, lands big
    await steps([[s.dx, s.dy, -4, s.k, .1], [s.dx * .45, s.dy * .45, 4, (s.k + 1) * .52, .25], [0, 0, -1.2, 1, .38]]);
    big.classList.add('landed'); moving = false; }
  async function close(how) { if (moving) return; if (how === 'file' && cur.isNew && !cur.what.trim()) return big.querySelector('.write')?.focus();
    moving = true; const it = cur; if (!it.isNew) queue.shift(); big.classList.remove('landed');
    if (how === 'toss')   // crumpled smaller and smaller, then gone
      await steps([[0, 30, 8, .7, .3], [-20, 110, -18, .4, .18], [-40, 190, 30, .16, .06]]);
    else {                 // filed: swept up and off to the side
      const w = innerWidth; await steps([[w * .12, -60, 5, .8, .3], [w * .32, -170, 10, .55, .18], [w * .55, -300, 14, .35, .06]]); }
    big.classList.add('out'); veil.classList.remove('on'); veil.style.opacity = 0;
    drawStack(); newpen.classList.remove('up'); moving = false; }
  // tap outside: it goes back down on the stack
  async function putBack() { if (moving) return; moving = true; big.classList.remove('landed'); const s = fromStack();
    await steps([[s.dx * .45, s.dy * .45, 3, (s.k + 1) * .52, .2], [s.dx, s.dy, -4, s.k, .05]]);
    big.classList.add('out'); veil.classList.remove('on'); veil.style.opacity = 0; newpen.classList.remove('up'); moving = false; }
  stack.addEventListener('click', open);
  veil.addEventListener('click', putBack);
  big.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b || moving) return; const it = cur;
    justPicked = [...b.attributes].filter(a => a.name.startsWith('data-')).map(a => a.value === '' ? a.name : `${a.name}="${a.value}"`).join(' ');
    // switching to the calendar: the importance line folds back up first (3 drawings), then it's gone
    if (b.dataset.kind === 'schedule' && it.kind === 'todo') { const row = big.querySelector('[data-imp]')?.closest('.row');
      if (row) { moving = true; row.classList.remove('in'); void row.offsetWidth; row.classList.add('out'); await sleep(501); moving = false; } }
    if ('bell' in b.dataset) { const L = notifyList(it); it.notify = L[(L.indexOf(it.notify ?? null) + 1) % L.length]; return drawBig(); }
    if (b.dataset.time) { const [part, v] = b.dataset.time.split(':');
      if (part === 'pick') { if (it.pick === 'time') { await foldMonth(); it.pick = null; } else { if (it.pick) await foldMonth(); it.pick = 'time'; } return drawBig(); }
      if (part === 'none' || part === 'done') { if (it.pick) await foldMonth(); it.pick = null; if (part === 'none') it.time = null; justPicked = ''; return drawBig(); }
      const t = parseT(it.time) || { h: 9, m: 0, ap: 'am' }; t[part] = part === 'ap' ? v : +v; it.time = showT(t); if (!notifyList(it).includes(it.notify)) it.notify = null; return drawBig(); }
    if (b.dataset.when) { const [key, v] = b.dataset.when.split(':');
      if (v === 'pick') { if (it.pick === key) { await foldMonth(); it.pick = null; } else { if (it.pick) await foldMonth(); it.pick = key; it.month = null; } return drawBig(); }
      if (it.pick) { await foldMonth(); it.pick = null; }
      it[key] = v === 'none' ? null : QUICK[v](); return drawBig(); }
    if (b.dataset.day) { const [key, v] = b.dataset.day.split(':'); it[key] = v; drawBig(); await sleep(668); await foldMonth(); it.pick = null; justPicked = ''; return drawBig(); }
    if (b.dataset.mon) { const m = it.month || asDate(it[it.pick] || iso(day0())); it.month = new Date(m.getFullYear(), m.getMonth() + +b.dataset.mon, 1); justPicked = ''; return drawBig(); }
    // switching kinds carries the date over (to-do "due by" <-> calendar day)
    if (b.dataset.kind && b.dataset.kind !== it.kind) { it.pick = null; if (b.dataset.kind === 'schedule') it.on = it.on || it.due || it.do || null; else it.due = it.due || it.on || null; }
    if (b.dataset.kind) it.kind = b.dataset.kind; else if (b.dataset.imp) it.imp = +b.dataset.imp;
    else if ('theo' in b.dataset) it.theo = !it.theo; else if ('bold' in b.dataset) it.bold = !it.bold;
    else if (b.dataset.act) return close(b.dataset.act);
    drawBig(); });
  // the month page folds back up (3 drawings) before it goes
  async function foldMonth() { const m = big.querySelector('.month'); if (!m) return; moving = true; m.classList.remove('in'); void m.offsetWidth; m.classList.add('out'); await sleep(501); moving = false; }
  // the pen: picked up (one drawing), then a blank note comes up from it to write on
  const newpen = document.getElementById('newpen');
  newpen.addEventListener('click', async () => { if (moving) return; moving = true; newpen.classList.add('up'); await sleep(TICK);
    origin = newpen; cur = { from: 'New · from you', what: '', kind: 'todo', imp: 0, theo: false, bold: false, isNew: true, color: COLORS[Math.floor(Math.random() * COLORS.length)] };
    justPicked = ''; drawBig(); big.classList.remove('landed'); at(0, 0, 0, 1); const s = fromStack(); big.classList.remove('out'); veil.classList.add('on');
    await steps([[s.dx, s.dy, 6, s.k, .1], [s.dx * .45, s.dy * .45, -3, (s.k + 1) * .52, .25], [0, 0, -1.2, 1, .38]]);
    big.classList.add('landed'); moving = false; newpen.classList.remove('up'); big.querySelector('.write')?.focus(); });
  drawStack();

}
