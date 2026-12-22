// Shared by the two Violet versions: every rule the main app follows (what shows when, how lines are written back), with
// no drawing in it. Text comes out exactly as written in the files; the pages must esc() it before putting it on screen.
import { cached, cachedJSON, change, changeJSON } from './data.js';
import { awards } from './awards.js';

// ---- dates ----
const pad = n => String(n).padStart(2, '0');
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const day0 = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const daysTo = (s, now = new Date()) => Math.round((toDate(s) - day0(now)) / 864e5);
export const short = s => { const d = toDate(s); return `${DAYS[d.getDay()].slice(0, 3)} ${d.getMonth() + 1}/${d.getDate()}${daysTo(s) > 300 ? '/' + String(d.getFullYear()).slice(2) : ''}`; };
export const near = s => { const n = daysTo(s); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n < 0 ? `was ${short(s)}` : short(s); };
export const spanText = (a, b) => b && b !== a ? `${short(a)}–${toDate(b).getMonth() === toDate(a).getMonth() ? toDate(b).getDate() : short(b).slice(4)}` : short(a);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const money = n => (n < 0 ? '−' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');

// ---- tasks.md ----
export function parseTasks(md) {
  const tasks = []; let section = '';
  (md || '').replace(/<!--[\s\S]*?-->/g, '').split('\n').forEach(line => {
    const h = line.match(/^##\s+(.*)/); if (h) { section = h[1].trim(); return; }
    const t = line.match(/^\s*[-*]\s+\[ \]\s+(.*)$/);
    if (!t || /^done$/i.test(section)) return;
    const from = (t[1].match(/\bfrom\s+(\d{4}-\d{2}-\d{2})\b/i) || [])[1] || null, added = (t[1].match(/\badded\s+(\d{4}-\d{2}-\d{2})\b/i) || [])[1] || null;
    const rest = t[1].replace(/\s*[—–-]?\s*(from|added)\s+\d{4}-\d{2}-\d{2}/gi, '');
    const due = (rest.match(/\bdue\s+(\d{4}-\d{2}-\d{2})\b/i) || rest.match(/\b(\d{4}-\d{2}-\d{2})\b/) || [])[1] || null;
    const pri = (rest.match(/^(!{1,2})\s/) || [])[1]?.length || 0;
    let text = rest.replace(/\s*[—–-]\s*due\s+\d{4}-\d{2}-\d{2}\s*$/i, '').replace(/^!{1,2}\s+/, '').trim();
    const cat = (text.match(/\s#(theo|money|home)$/) || [])[1] || null;
    if (cat) text = text.slice(0, -(cat.length + 2)).trim();
    tasks.push({ line, text, due, from, added, pri, cat, backlog: /^backlog$/i.test(section) || !due });
  });
  return tasks;
}
export const openTasks = () => parseTasks(cached('tasks.md'));
export function doneOn(md, day = ymd()) { const out = [];
  (md || '').split('\n').forEach(l => { const m = l.match(/^\s*-\s+\[x\]\s+(.*)\s+\(done (\d{4}-\d{2}-\d{2})\)\s*$/i);
    if (m && m[2] === day) { const t = parseTasks(`- [ ] ${m[1]}`)[0]; if (t) out.push({ ...t, line: `- [ ] ${m[1]}` }); } });
  return out; }
export function completeTask(md, line) { const lines = md.split('\n'), i = lines.indexOf(line); if (i === -1) return md;
  lines.splice(i, 1); const doneLine = `- [x] ${line.replace(/^\s*[-*]\s+\[ \]\s+/, '')} (done ${ymd()})`, d = lines.findIndex(l => /^##\s+Done\s*$/i.test(l));
  if (d === -1) lines.push('', '## Done', doneLine); else lines.splice(d + 1, 0, doneLine); return lines.join('\n'); }
export const composeTask = ({ text, pri, cat, from, due, added }) =>
  `- [ ] ${pri ? '!'.repeat(pri) + ' ' : ''}${text.replace(/\s+/g, ' ').trim()}${cat ? ' #' + cat : ''}` + (due ? `${from ? ` — from ${from}` : ''} — due ${due}` : ` — added ${added || ymd()}`);
const skipNote = (lines, at) => { while (/^\s*<!--/.test(lines[at] || '')) { while (at < lines.length && !/-->/.test(lines[at])) at++; at++; } return at; };
function insertIn(lines, section, line) {
  const h = lines.findIndex(l => new RegExp(`^##\\s+${section}\\s*$`, 'i').test(l));
  let at = h === -1 ? lines.findIndex(l => /^##\s+Done\s*$/i.test(l)) : h + 1; if (at === -1) at = lines.length;
  if (h === -1) { lines.splice(at, 0, `## ${section}`, line, ''); return; }
  lines.splice(skipNote(lines, at), 0, line); }
export const addTask = (md, line, section) => { const lines = (md || '').split('\n'); insertIn(lines, section, line); return lines.join('\n'); };
export function replaceTask(md, line, newLine, section) { const lines = md.split('\n'), i = lines.indexOf(line); if (i === -1) return md;
  lines.splice(i, 1); if (newLine) insertIn(lines, section, newLine); return lines.join('\n'); }
export function uncompleteTask(md, line) { const lines = md.split('\n'), body = line.replace(/^\s*[-*]\s+\[ \]\s+/, ''), i = lines.findIndex(l => l.startsWith(`- [x] ${body} (done `)); if (i === -1) return md;
  lines.splice(i, 1); insertIn(lines, /\badded\s+\d{4}/.test(line) || !/\d{4}-\d{2}-\d{2}/.test(line) ? 'Backlog' : 'This week', line); return lines.join('\n'); }
const sectionFor = due => !due ? 'Backlog' : daysTo(due) <= 7 ? 'This week' : 'Upcoming';

// categories: a tag on the to-do wins, otherwise a best guess from the words (the same words as the main app)
export const CATS = [['theo', 'Theocratic'], ['money', 'Money'], ['home', 'Home & personal']];
const THEO = /prepare|\btalk\b|\bpart\b|chairman|reader|duty|attendant|conductor|spiritual gems|pioneer|smpw|ldc|shawano|watchtower|literature|\bcarts?\b|jw\b|congregation|assembly|memorial|ministry|field service|info input|kingdom hall|\bKH\b|cleaning volunteer|Jack\b/i;
const MONEY = /\bbmo\b|prime|netflix|disney|bill|\bpay|rent|\bcard\b|loan|\$|budget|statement|subscription|capital one|chase|insurance|tax/i;
export const catOf = t => t.cat || (THEO.test(t.text) ? 'theo' : MONEY.test(t.text) ? 'money' : 'home');
export const GROUPS = [['late', 'Overdue'], ['week', 'This week'], ['soon', 'Next few weeks'], ['later', 'Later'], ['none', 'Someday']];
export const groupOf = t => { if (!t.due) return t.pri === 2 ? 'urgent' : 'none'; const n = daysTo(t.due); return n < 0 ? 'late' : n <= 7 ? 'week' : n <= 31 ? 'soon' : 'later'; };

// ---- editing a to-do ----
export function saveTask(orig, it) { const guess = catOf({ text: it.text, cat: null });
  const next = composeTask({ ...it, cat: it.cat === guess ? null : it.cat, from: it.due ? it.from : null, added: it.added || ymd() });
  if (next !== orig.line) change('tasks.md', md => replaceTask(md, orig.line, next, sectionFor(it.due)), `Edited: ${it.text.trim()} (from phone)`); }
export const deleteTask = t => change('tasks.md', md => replaceTask(md, t.line, null), `Deleted: ${t.text} (from phone)`);
export const setTaskDone = (t, on) => change('tasks.md', md => on ? completeTask(md, t.line) : uncompleteTask(md, t.line), `${on ? 'Done' : 'Not done'}: ${t.text} (from phone)`);

// ---- monthly bills as to-dos ----
const CAL = 'calendar/app.json';
export function billsDue(now = new Date(), ahead = 31) {
  const K = cachedJSON(CAL) || {}, paid = K.paid || {}, start = K.billsStart || '0000', out = [], end = plus(now, ahead);
  for (let m = new Date(now.getFullYear(), now.getMonth() - 2, 1); m <= end; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) {
    const last = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), month = ymd(m).slice(0, 7);
    (K.bills || []).forEach(b => { const day = b.day === 'last' ? last : Math.min(+b.day, last), due = ymd(new Date(m.getFullYear(), m.getMonth(), day));
      if (due < start || due > ymd(end)) return;
      const key = `${b.what}|${month}`; out.push({ key, what: b.what, due, imp: b.imp || 0, paid: paid[key] || null }); }); }
  return out.sort((a, b) => a.due.localeCompare(b.due)); }
export const markBill = (key, on) => changeJSON(CAL, j => { j.paid ||= {}; if (on) j.paid[key] = ymd(); else delete j.paid[key]; }, `${on ? 'Paid' : 'Not paid'}: ${key.replace('|', ' ')} (from phone)`);

// ---- habits ----
const HAB = 'habits/app.json'; export const MAX_HABITS = 6;
export const loadHabits = () => { const R = cachedJSON(HAB); return R && Array.isArray(R.habits) ? R.habits : []; };
const weekStart = d => ymd(plus(d, -d.getDay()));
export function covered(h, date) {
  if (h.freq === 'week') { const w = weekStart(date); return h.done.some(x => weekStart(toDate(x)) === w); }
  if (h.freq === 'month') { const m = ymd(date).slice(0, 7); return h.done.some(x => x.startsWith(m)); }
  return h.done.includes(ymd(date)); }
export const habitsForDay = (date = new Date()) => { const k = ymd(date);
  return loadHabits().filter(h => h.created <= k && (h.freq === 'day' || h.done.includes(k) || !covered(h, date))).map(h => ({ ...h, doneToday: h.done.includes(k) })); };
export const markHabit = (id, date, on) => { const k = ymd(date);
  return changeJSON(HAB, j => { const h = (j.habits || []).find(x => x.id === id); if (!h) return; h.done = h.done.filter(x => x !== k); if (on) { h.done.push(k); h.done.sort(); } if (on && k < h.created) h.created = k; }, 'Habits (from phone)'); };
export const saveHabit = (id, { name, icon, freq }) => { const created = ymd();
  return changeJSON(HAB, j => { j.habits ||= []; const h = j.habits.find(x => x.id === id);
    if (h) Object.assign(h, { name, icon, freq }); else { const n = Math.max(j.next || 1, ...j.habits.map(x => x.id + 1)); j.habits.push({ id: n, name, icon, freq, created, done: [] }); j.next = n + 1; } }, 'Habits (from phone)'); };
export const removeHabit = id => changeJSON(HAB, j => { j.habits = (j.habits || []).filter(x => x.id !== id); }, 'Habits (from phone)');
// done out of so far this month (today, or this week, only counts once it's done)
export function habitTotal(h, y, m, now = new Date()) { const cur = y === now.getFullYear() && m === now.getMonth(), todayN = cur ? now.getDate() : 0, last = cur ? todayN : new Date(y, m + 1, 0).getDate();
  const days = []; for (let d = 1; d <= last; d++) { const dt = new Date(y, m, d); if (ymd(dt) >= h.created) days.push(dt); }
  if (!days.length) return null;
  if (h.freq === 'month') return [covered(h, days[0]) ? 1 : 0, 1];
  if (h.freq === 'week') { const ws = [...new Set(days.map(weekStart))], cw = todayN ? weekStart(new Date(y, m, todayN)) : null, got = ws.filter(w => covered(h, toDate(w))).length, of = ws.filter(w => w !== cw || covered(h, toDate(w))).length; return of ? [got, of] : null; }
  const done = dt => h.done.includes(ymd(dt)), got = days.filter(done).length, of = days.filter(dt => dt.getDate() !== todayN || done(dt)).length; return of ? [got, of] : null; }
// in a row, up to a day; the current day / week / month only adds once it's done
export function habitStreak(h, asOf = new Date(), live = true) { let d = day0(asOf), n = 0;
  const back = h.freq === 'day' ? x => plus(x, -1) : h.freq === 'week' ? x => plus(x, -7) : x => new Date(x.getFullYear(), x.getMonth() - 1, 1);
  if (h.freq === 'week') d = plus(d, -d.getDay()); if (h.freq === 'month') d = new Date(d.getFullYear(), d.getMonth(), 1);
  if (live && !covered(h, d)) d = back(d); while (covered(h, d)) { n++; d = back(d); } return n; }
export const streakText = (h, asOf, live) => { const n = habitStreak(h, asOf, live); return n ? n + (h.freq === 'week' ? ' wk' : h.freq === 'month' ? ' mo' : n === 1 ? ' day' : ' days') : '–'; };
export const FREQ = { day: 'Daily', week: 'Weekly', month: 'Monthly' };

// ---- the calendar ----
export const CAL_CATS = [['theo', 'Theocratic'], ['appt', 'Appointments'], ['money', 'Bills & money'], ['family', 'Family & friends'], ['other', 'Everything else']];
export function calendarItems(now = new Date()) { const out = [], today = day0(now), C2 = { theo: 'theo', money: 'money', home: 'other' };
  openTasks().forEach(t => { if (t.due) out.push({ kind: 'todo', on: t.due, what: t.text, cat: C2[catOf(t)], imp: t.pri }); });
  const span = (a, b, add) => { for (let d = toDate(a), end = toDate(b || a); d <= end; d = plus(d, 1)) add(ymd(d)); };
  const C = cachedJSON('congregation/app.json') || {};
  [...(C.dates || []), ...(C.ldc || []).filter(x => x.date)].forEach(x => span(x.date, x.end, on => out.push({ kind: 'cal', on, what: x.what, cat: 'theo' })));
  const K = cachedJSON(CAL) || {}, from = plus(today, -62), to = plus(today, 400);
  const months = fn => { for (let m = new Date(from.getFullYear(), from.getMonth(), 1); m <= to; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) fn(m); };
  (K.events || []).forEach(x => {
    if (x.monthly) { const d0 = toDate(x.date); months(m => { const d = new Date(m.getFullYear(), m.getMonth(), d0.getDate()); if (d >= d0 && d.getMonth() === m.getMonth()) out.push({ kind: 'cal', on: ymd(d), time: x.time, what: x.what, cat: x.cat || 'other' }); }); }
    else span(x.date, x.end, on => out.push({ kind: 'cal', on, time: on === x.date ? x.time : null, what: x.what, cat: x.cat || 'other' })); });
  (K.bills || []).forEach(b => months(m => { const last = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), day = b.day === 'last' ? last : Math.min(+b.day, last);
    out.push({ kind: 'todo', on: ymd(new Date(m.getFullYear(), m.getMonth(), day)), what: b.what, cat: 'money', imp: b.imp || 0, bill: true }); }));
  return out; }
const mins = t => { const m = /(\d+):(\d+)\s*(am|pm)/i.exec(t || ''); return m ? (+m[1] % 12 + (/pm/i.test(m[3]) ? 12 : 0)) * 60 + +m[2] : -1; };
export const itemsOn = (items, s, shown) => { const v = items.filter(i => i.on === s && (!shown || shown.has(i.cat))); return { cal: v.filter(i => i.kind === 'cal').sort((a, b) => mins(a.time) - mins(b.time)), todo: v.filter(i => i.kind === 'todo').sort((a, b) => b.imp - a.imp) }; };

// ---- Home ----
// one list of things to check off today (dated to-dos, prep to-dos whose day has come, bills, habits), plus what's
// scheduled, urgent with no date, coming up in 7 days, and someday
export function homeLists(now = new Date()) {
  const md = cached('tasks.md'), today = ymd(now), todos = [], soon = [], undated = [];
  const add = (t, done) => { if (t.from && t.from > today) return; const cat = catOf(t), it = { id: 't:' + t.line, kind: 'task', text: t.text, line: t.line, pri: t.pri, cat, done, task: t, added: t.added, due: t.due, note: '', late: false };
    if (t.backlog) { undated.push(it); return; }
    const n = daysTo(t.due, now);
    if (n <= 0 || (t.from && t.from <= today)) todos.push({ ...it, late: n < 0 && !done, note: n < 0 ? `was due ${short(t.due)}` : n > 0 ? `due ${short(t.due)}` : '' });
    else if (n <= 7 && !done) soon.push({ ...it, days: n }); };
  parseTasks(md).forEach(t => add(t, false)); doneOn(md, today).forEach(t => add(t, true));
  billsDue(now, 7).forEach(b => { const n = daysTo(b.due, now), it = { id: 'b:' + b.key, kind: 'bill', text: b.what, key: b.key, cat: 'money', pri: b.imp, due: b.due, late: false };
    if (b.paid) { if (b.paid === today) todos.push({ ...it, done: true, note: 'paid today' }); return; }
    if (n <= 0) todos.push({ ...it, done: false, pri: n < 0 ? 2 : b.imp, late: n < 0, note: n < 0 ? `was due ${short(b.due)}` : 'due today' });
    else soon.push({ ...it, done: false, days: n }); });
  todos.sort((a, b) => b.pri - a.pri || (b.late - a.late));
  undated.sort((a, b) => (b.added || '').localeCompare(a.added || ''));
  const habits = habitsForDay(now).map(h => ({ id: 'h:' + h.id, kind: 'habit', hid: h.id, icon: h.icon, text: h.name, pri: 0, cat: 'habit', done: h.doneToday, late: false, note: h.freq === 'week' ? 'this week' : h.freq === 'month' ? 'this month' : '' }));
  return { todos, habits, today: itemsOn(calendarItems(now), today).cal, urgent: undated.filter(t => t.pri === 2), someday: undated.filter(t => t.pri !== 2), soon: soon.sort((a, b) => a.days - b.days || b.pri - a.pri) }; }
export const setDone = (it, on) => it.kind === 'habit' ? markHabit(it.hid, new Date(), on) : it.kind === 'bill' ? markBill(it.key, on) : setTaskDone(it.task, on);
export const waited = s => { if (!s) return ''; const n = -daysTo(s); return n < 1 ? 'added today' : n < 7 ? `${n} day${n > 1 ? 's' : ''}` : n < 60 ? `${Math.round(n / 7)} wk${n >= 11 ? 's' : ''}` : `${Math.round(n / 30)} mos`; };

// ---- the inbox ----
const INB = 'inbox/app.json';
export const inbox = () => { const J = cachedJSON(INB) || {}, F = J.filed || {}; return { items: J.items || [], filed: (F.items || []).length ? { since: F.since || '', items: F.items } : null }; };
export const inboxCount = () => { const b = inbox(); return b.items.length + (b.filed ? 1 : 0); };
export const clearFiled = () => changeJSON(INB, j => { j.filed = { since: '', items: [] }; }, 'Inbox: Filed for you seen (from phone)');
export const dropInbox = id => changeJSON(INB, j => { j.items = (j.items || []).filter(x => x.id !== id); }, 'Inbox: sorted one (from phone)');
// it: { id?, what, kind: todo|schedule, imp, theo, do, due, on, time }
export function fileItem(it, from = 'from phone inbox') { const what = it.what.trim(); if (!what) return;
  if (it.kind === 'schedule' && it.on) changeJSON(CAL, j => { (j.events ||= []).push({ date: it.on, ...(it.time ? { time: it.time } : {}), what, cat: it.theo ? 'theo' : 'other', ...(it.notify ? { notify: it.notify } : {}) }); }, `Calendar: ${what} (${from})`);
  else if (it.kind === 'schedule') change('tasks.md', md => addTask(md, composeTask({ text: what + ' (no day yet)', pri: 0, added: ymd() }), 'Backlog'), `Added: ${what} (${from})`);
  else { const due = it.due || it.do || null, start = it.due && it.do && it.do < it.due ? it.do : null, guess = catOf({ text: what }), cat = it.cat ? (it.cat === guess ? null : it.cat) : it.theo && guess !== 'theo' ? 'theo' : null;
    const line = composeTask({ text: what, pri: it.imp || 0, cat, from: start, due, added: ymd() }); change('tasks.md', md => addTask(md, line, sectionFor(due)), `Added: ${what} (${from})`); }
  if (it.id) dropInbox(it.id); }

// ---- Theocratic ----
const MO = MONTHS.map(m => m.slice(0, 3));
export function theo(now = new Date()) { const D = cachedJSON('congregation/app.json') || {}, today = ymd(now), by = (a, b) => a.date.localeCompare(b.date);
  const up = (D.assignments || []).filter(a => a.date >= today).sort(by).map(a => ({ ...a, start: ymd(plus(toDate(a.date), a.kind === 'talk' ? -21 : -3)), by: ymd(plus(toDate(a.date), -1)), days: daysTo(a.date, now) }));
  up.forEach(a => { a.now = a.start <= today; });
  const next = up.find(a => a.now) || up[0] || null, L = (D.ldc || []).filter(l => !l.date || (l.end || l.date) >= today), crews = D.ldcCrews || [];
  const extra = [...new Set(L.filter(l => l.crew && !crews.includes(l.crew)).map(l => l.crew))], groups = [...crews, ...extra].map(c => ({ crew: c, items: L.filter(l => l.crew === c) })), loose = L.filter(l => !l.crew);
  if (loose.length) groups.push({ crew: groups.length ? 'Other' : '', items: loose });
  const O = D.cartOffers || [], i = O.findIndex(o => o.months.includes(now.getMonth() + 1)), offer = o => o && ({ ...o, when: o.months.map(n => MO[n - 1]).join('–') });
  return { next, prepare: up.filter(a => a !== next), count: up.length, duties: (D.duties || []).filter(d => d.date >= today).sort(by), ldc: groups, ldcSoonest: L.filter(l => l.date).sort(by)[0] || null,
    responsibilities: Object.entries(D.responsibilities || {}), offers: i < 0 ? null : [offer(O[i]), offer(O[(i + 1) % O.length])],
    dates: (D.dates || []).filter(d => (d.end || d.date) >= today).sort(by), updated: D.updated || '' }; }

// ---- money ----
// 4 weeks a month starting on the 1st, as close to 7 days as possible; $500 a week; what a finished week (or day) leaves
// or overspends is split evenly over the ones still to come. Tracking starts January 2027.
export const START = new Date(2027, 0, 1), WEEKLY = 500;
export function monthWeeks(y, m) { const last = new Date(y, m + 1, 0).getDate(), f = 7 + Math.floor((last - 28) / 2); return [[1, f], [f + 1, f + 7], [f + 8, f + 14], [f + 15, last]]; }
export function finances(now = new Date()) { const before = now < START, D = before ? START : now, y = D.getFullYear(), m = D.getMonth(), today = D.getDate(), W = monthWeeks(y, m), cur = W.findIndex(([a, b]) => today >= a && today <= b);
  const d = cachedJSON('finances/app.json') || {}, f = d.month === `${y}-${pad(m + 1)}` ? d : {}, charges = f.charges || [], spent = (f.spent || [0, 0, 0, 0]).slice();
  if (charges.length) spent[cur] = charges.reduce((a, c) => a + c[2], 0);
  const allow = Array(4).fill(WEEKLY), carry = [0, 0, 0, 0];
  for (let j = 0; j < cur; j++) { const diff = allow[j] - spent[j]; carry[j] = diff; for (let k = j + 1; k < 4; k++) allow[k] += diff / (3 - j); }
  const weeks = W.map(([a, b], i) => ({ a, b, allow: allow[i], spent: spent[i], left: allow[i] - spent[i], done: i < cur, now: i === cur }));
  const [a, b] = W[cur], n = b - a + 1, t = today - a, ds = Array.from({ length: n }, (_, k) => charges.filter(c => +c[0].split(' ')[1] === a + k).reduce((s, c) => s + c[2], 0)), da = Array(n).fill(allow[cur] / n);
  for (let j = 0; j < t; j++) { const x = da[j] - ds[j]; for (let k = j + 1; k < n; k++) da[k] += x / (n - 1 - j); }
  const days = da.map((al, k) => ({ date: a + k, dow: new Date(y, m, a + k).getDay(), allow: al, spent: ds[k], done: k < t, now: k === t }));
  const income = f.income || [], fixed = d.fixed || [], card = spent.reduce((x, v) => x + v, 0), sum = (L, i) => L.reduce((x, r) => x + (+r[i] || 0), 0), business = f.business || 0, incomeTotal = sum(income, 2), fixedTotal = sum(fixed, 1);
  const pay = o => o && ({ ...o, paid: o.start - o.left, pct: o.start ? 1 - o.left / o.start : 0 });
  return { before, y, m, month: MONTHS[m], mon: MO[m], nextMon: MO[(m + 1) % 12], today, cur, weeks, week: weeks[cur], days, carry, charges, cats: (f.cats || []).slice().sort((p, q) => q[1] - p[1]), card, income, incomeTotal, fixed, fixedTotal, fixedLast: sum(fixed, 2), business,
    leftOver: incomeTotal - fixedTotal - card - business, resetDay: DAYS[new Date(y, m, W[1][0]).getDay()], weekResets: DAYS[new Date(y, m, b + 1).getDay()], boat: pay(d.boat), cap1: pay(d.cap1), history: d.history || [], note: f.note || d.note || '', updated: d.updated || '', loaded: !!cached('finances/app.json') }; }

// ---- lifetime numbers, same rules as the cabin's plaques ----
export const lifetime = () => awards({ tasks: cached('tasks.md'), habits: cachedJSON(HAB), cong: cachedJSON('congregation/app.json'), today: ymd() });

// ---- the reference cards (the same file the main app's pocket reads) ----
const REFS = new URL('../next/refs/references.md', import.meta.url);
export const REF_COLORS = { green: '#6f9a72', blue: '#5b7fb0', orange: '#c08a4a', rose: '#a8647c', gray: '#8a8598', red: '#a94f4a', teal: '#4d9088', brown: '#86674f' };
export async function references() { const t = await fetch(REFS, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('Could not open the reference cards.'); return r.text(); }), out = []; let card = null;
  for (const raw of t.replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, '').split('\n')) { const line = raw.trim(); let m;
    if (!line.startsWith('###') && (m = /^##\s+(.+?)(?:\s+·\s+(\w+))?$/.exec(line))) { out.push({ name: m[1], color: REF_COLORS[(m[2] || '').toLowerCase()] || REF_COLORS.gray, cards: [] }); card = null; }
    else if ((m = /^###\s+(.+)$/.exec(line)) && out.length) { card = { title: m[1].trim(), body: '', img: [] }; out.at(-1).cards.push(card); }
    else if (card && (m = /^!\[[^\]]*\]\(([^)]+)\)$/.exec(line))) card.img.push(new URL(m[1], REFS).href);
    else if (card && line) card.body += (card.body ? '\n' : '') + line; }
  return out; }
export const bold = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
