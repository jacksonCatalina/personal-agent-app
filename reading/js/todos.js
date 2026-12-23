// The To-dos page (2026-12-20): tap "Coming up" on Home to get here. Every open to-do in tasks.md, sorted
// into categories (Theocratic, Money, Home & personal), then by when (overdue, this week, the next few weeks, later,
// no date). Tap one and an edit note comes up, like the inbox note: change the words, the due date, the day it starts
// showing on Home, how important, the category; or mark it done, or delete it (tap twice). Saves straight to tasks.md.
import { cached, parseTasks, updateFile, setCached, completeTask, replaceTask, composeTask, addTask, ymd } from './data.js';
import { hand, esc } from './home.js';
import { billsDue } from './bills.js';

const TICK = 167, sleep = ms => new Promise(r => setTimeout(r, ms));
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const asDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const day0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const plus = n => { const d = day0(); d.setDate(d.getDate() + n); return ymd(d); };
const daysTo = s => Math.round((asDate(s) - day0()) / 864e5);
const short = s => { const d = asDate(s); return `${DAYS[d.getDay()]} ${d.getMonth() + 1}/${d.getDate()}${daysTo(s) > 300 ? '/' + String(d.getFullYear()).slice(2) : ''}`; };

// ---- categories: a #theo / #money / #home tag on the to-do wins; otherwise a best guess from the words ----
export const CATS = [['theo', 'Theocratic'], ['money', 'Money'], ['home', 'Home & personal']];
const THEO = /prepare|\btalk\b|\bpart\b|chairman|reader|duty|attendant|conductor|spiritual gems|pioneer|smpw|ldc|shawano|watchtower|literature|\bcarts?\b|jw\b|congregation|assembly|memorial|ministry|field service|info input|kingdom hall|\bKH\b|cleaning volunteer|Jack\b/i;
const MONEY = /\bbmo\b|prime|netflix|disney|bill|\bpay|rent|\bcard\b|loan|\$|budget|statement|subscription|capital one|chase|insurance|tax/i;
// highlighter colours, same as Home and the Calendar: theocratic green, money blue (2026-12-20)
const HL = { theo: ' hl c-theo', money: ' hl c-money' };
export const catOf = t => t.cat || (THEO.test(t.text) ? 'theo' : MONEY.test(t.text) ? 'money' : 'home');
// when, for the groups inside each category
// (undated !! to-dos come first as Urgent; other undated ones are Someday. 2026-12-20)
const GROUPS = [['urgent', 'Urgent · no date'], ['late', 'Overdue'], ['week', 'This week'], ['soon', 'Next few weeks'], ['later', 'Later'], ['none', 'Someday']];
const groupOf = t => { if (!t.due) return t.pri === 2 ? 'urgent' : 'none'; const n = daysTo(t.due); return n < 0 ? 'late' : n <= 7 ? 'week' : n <= 31 ? 'soon' : 'later'; };

let msg = '';   // a note at the top of the page (a save that didn't go through)
export function renderTodos(el) {
  const all = parseTasks(cached('tasks.md'));
  const late = all.filter(t => t.due && daysTo(t.due) < 0).length, week = all.filter(t => t.due && daysTo(t.due) >= 0 && daysTo(t.due) <= 7).length;
  const row = (t, i) => { const n = t.due ? daysTo(t.due) : null;
    const when = n === null ? '' : n < 0 ? `was ${short(t.due)}` : n === 0 ? 'today' : n === 1 ? 'tomorrow' : short(t.due);
    const note = t.from && t.from > ymd() ? `shows on Home ${short(t.from)}` : '';
    return `<button type="button" class="it trow" data-i="${i}"${hand(t.line)}><span class="tm${n !== null && n < 0 ? ' late' : ''}">${when || '–'}</span>` +
      `<span class="w"><span class="tx${HL[catOf(t)] || ''}${t.pri ? ` pri${t.pri}` : ''}">${esc(t.text)}</span>${note ? `<span class="note">${note}</span>` : ''}</span></button>`; };
  const sorted = all.map((t, i) => [t, i]).sort(([a], [b]) => (a.due || '9999').localeCompare(b.due || '9999') || (b.added || '').localeCompare(a.added || ''));
  const urgent = sorted.filter(([t]) => groupOf(t) === 'urgent');
  // monthly bills (js/bills.js): every unpaid one through the next month, late ones first in red. Checked off on Home.
  const bl = billsDue(new Date(), 31).filter(b => !b.paid), billN = bl.length;
  const billsHTML = bl.length ? `<h3 class="tdg${bl.some(b => daysTo(b.due) < 0) ? ' late' : ''}"${hand('bills')}>Bills to pay</h3>` + bl.map(b => { const n = daysTo(b.due);
    return `<div class="it trow"${hand(b.key)}><span class="tm${n < 0 ? ' late' : ''}">${n < 0 ? `was ${short(b.due)}` : n === 0 ? 'today' : n === 1 ? 'tomorrow' : short(b.due)}</span>` +
      `<span class="w"><span class="tx hl c-money${n < 0 ? ' pri2' : b.imp ? ` pri${b.imp}` : ''}">${esc(b.what)}</span><span class="note">monthly · check it off on Home when it's due</span></span></div>`; }).join('') : '';
  el.innerHTML = `<div class="home td"><p class="tdsum"${hand('tdsum')}>${all.length} to-dos · <span class="${late ? 'late' : ''}">${late} overdue</span> · ${week} this week</p>` +
    (msg ? `<p class="tdmsg">${esc(msg)}</p>` : '') +
    // every urgent undated to-do in one block at the very top, whatever its category (2026-12-20)
    (urgent.length ? `<h2 class="sec"${hand('Urgent', .8)}><u>Urgent</u> <small>${urgent.length} · no date</small></h2>` + urgent.map(([t, i]) => row(t, i)).join('') : '') +
    CATS.map(([c, name]) => { const mine = sorted.filter(([t]) => catOf(t) === c && groupOf(t) !== 'urgent'), bills = c === 'money' ? billsHTML : '';
      if (!mine.length && !bills) return '';
      return `<h2 class="sec"${hand(name, .8)}><u>${name}</u> <small>${mine.length + (c === 'money' ? billN : 0)}</small></h2>` + bills + GROUPS.map(([g, gname]) => {
        const these = mine.filter(([t]) => groupOf(t) === g); if (!these.length) return '';
        return `<h3 class="tdg${g === 'late' || g === 'urgent' ? ' late' : ''}"${hand(c + g)}>${gname}</h3>` + these.map(([t, i]) => row(t, i)).join(''); }).join(''); }).join('') +
    (all.length ? '' : '<p class="empty">No to-dos. Nice.</p>') + '</div>';
  msg = '';
  el.firstElementChild.addEventListener('click', e => { const b = e.target.closest('.trow[data-i]'); if (b) openEdit(all[+b.dataset.i], b, () => renderTodos(el)); });
}

// ---- the edit note ----
const RING = d => `<svg class="ring${d ? ' draw' : ''}" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M18 7C36 1.5 72 1.8 88 8.6C99 13.4 99.2 27 87 32.8C68 40.4 30 40.2 13 33.6C1.4 29 .4 16.4 10 10.4C17 6 27 4.2 40 3.6C47 3.3 53 3.8 58 4.8"/></svg>`;
let card, veil, cur, moving = false, picked = '', origin = null, redraw = null, sure = false;
function ensure() { if (card) return;
  veil = Object.assign(document.createElement('div'), { className: 'veil' });
  card = Object.assign(document.createElement('div'), { className: 'big out', id: 'ed' });
  card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Edit to-do');
  document.body.append(veil, card);
  veil.addEventListener('click', () => close('back'));
  card.addEventListener('click', onClick);
  card.addEventListener('input', e => { if (e.target.matches('.write')) cur.text = e.target.value; }); }
const measureRings = () => card.querySelectorAll('.ring path').forEach(p => { const pen = p.closest('.pen'), sx = (pen.offsetWidth + 17) / 100, sy = (pen.offsetHeight + 7) / 40, n = 48; let len = 0, prev = null;
  for (let i = 0; i <= n; i++) { const q = p.getPointAtLength(p.getTotalLength() * i / n), x = q.x * sx, y = q.y * sy; if (prev) len += Math.hypot(x - prev[0], y - prev[1]); prev = [x, y]; }
  p.style.setProperty('--len', Math.ceil(len + 4) + 'px'); });
const pen = (on, label, data) => `<button type="button" class="pen" aria-pressed="${on}" ${data}><span>${label}</span>${on ? RING(data === picked) : ''}</button>`;
function monthPage(key, opening) { const it = cur, sel = it[key], m = it.month || asDate(sel || ymd()), y = m.getFullYear(), mo = m.getMonth();
  const first = new Date(y, mo, 1).getDay(), n = new Date(y, mo + 1, 0).getDate(), today = ymd();
  const cells = Array(first).fill('<span></span>');
  for (let d = 1; d <= n; d++) { const s = ymd(new Date(y, mo, d)), data = `data-day="${key}:${s}"`;
    cells.push(`<button type="button" class="pen day${s === today ? ' today' : ''}" aria-pressed="${s === sel}" ${data}><span>${d}</span>${s === sel ? RING(data === picked) : ''}</button>`); }
  return `<div class="month${opening ? ' in' : ''}"><div class="mhead"><button type="button" class="pen" data-mon="-1"><span>&lsaquo;</span></button><span class="mname">${MONTHS[mo]} ${y}</span><button type="button" class="pen" data-mon="1"><span>&rsaquo;</span></button></div>
    <div class="mgrid">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(w => `<span class="wd">${w}</span>`).join('')}${cells.join('')}</div></div>`; }
const QUICK = { today: () => plus(0), tomorrow: () => plus(1) };
function dateRow(key, label) { const v = cur[key], q = v && Object.keys(QUICK).find(k => QUICK[k]() === v), other = v && !q;
  return `<div class="row"><span class="k">${label}</span>${key === 'due' ? pen(q === 'today', 'Today', `data-when="due:today"`) + pen(q === 'tomorrow', 'Tomorrow', `data-when="due:tomorrow"`) : ''}` +
    `${pen(other || cur.pick === key, other ? short(v) : 'Pick a day', `data-when="${key}:pick"`)}${pen(!v, key === 'due' ? 'No date' : 'Right away', `data-when="${key}:none"`)}</div>` +
    (cur.pick === key ? monthPage(key, picked === `data-when="${key}:pick"`) : ''); }
function draw() { const it = cur;
  const line = [it.due ? `due ${short(it.due)}` : 'no date (backlog)', it.due && it.from ? `on Home from ${short(it.from)}` : ''].filter(Boolean).join(' · ');
  card.innerHTML = `<div class="from">${it.line ? 'Edit to-do' : 'New: To-do'}</div><textarea class="write" rows="2" aria-label="To-do" placeholder="What needs doing?">${esc(it.text)}</textarea><div class="guess"><span>${line}</span></div>
    ${dateRow('due', 'Due...')}
    ${it.due ? dateRow('from', 'Show it on Home from...') : ''}
    <div class="row"><span class="k">How important?</span>${['Not urgent', 'Important', 'Urgent'].map((t, i) => pen(it.pri === i, t, `data-pri="${i}"`)).join('')}</div>
    <div class="row"><span class="k">It's...</span>${CATS.map(([c, n]) => pen((it.cat || catOf({ text: it.text, cat: null })) === c, n, `data-cat="${c}"`)).join('')}</div>
    <div class="acts">${it.line ? `<button type="button" class="pen del${sure ? ' sure' : ''}" data-act="del"><span>${sure ? 'Delete it?' : 'Delete'}</span></button>` : '<button type="button" class="pen del" data-act="back"><span>Cancel</span></button>'}` +
    (it.line ? `<button type="button" class="pen done" data-act="done"><span>Done&nbsp;✓</span></button>` : '') + `<button type="button" class="pen file" data-act="save"><span>${it.line ? 'Save' : 'Add'}&nbsp;→</span></button></div>`;
  measureRings(); }
const at = (dx, dy, rot, k) => card.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${rot}deg) scale(${k})`;
const fromRow = () => { const s = origin.getBoundingClientRect(), b = card.getBoundingClientRect();
  return { dx: s.left + s.width / 2 - innerWidth / 2, dy: s.top + s.height / 2 - innerHeight / 2, k: Math.min(1, s.height * 2 / b.height) }; };
async function steps(frames) { for (const [dx, dy, rot, k, v] of frames) { at(dx, dy, rot, k); veil.style.opacity = v; await sleep(TICK); } }

// a new one: the same note, blank
export function newTodo({ due = null } = {}) { const plus = document.getElementById('plus'); openEdit({ line: null, text: '', pri: 0, cat: 'home', due, from: null, added: null }, plus, () => dispatchEvent(new CustomEvent('nh:changed'))); card.querySelector('.write').focus({ preventScroll: true }); }
export function openEdit(t, rowEl, after) { ensure(); if (moving) return; moving = true; origin = rowEl; redraw = after; sure = false; picked = '';
  cur = { orig: t, line: t.line, text: t.text, pri: t.pri, cat: t.line ? catOf(t) : null, due: t.due, from: t.from, added: t.added, pick: null, month: null };
  draw(); card.classList.remove('landed', 'out'); at(0, 0, 0, 1); const s = fromRow(); veil.classList.add('on');
  // lifts off the page and comes up big, in 3 drawings on the beat
  steps([[s.dx * .7, s.dy * .7, -3, s.k, .1], [s.dx * .3, s.dy * .3, 3, (s.k + 1) * .5, .25], [0, 0, -1.2, 1, .38]]).then(() => { card.classList.add('landed'); moving = false; });
}
async function close(how) { if (moving) return; moving = true; card.classList.remove('landed');
  if (how === 'del') await steps([[0, 30, 8, .7, .3], [-20, 110, -18, .4, .18], [-40, 190, 30, .16, .06]]);   // crumpled away
  else { const s = fromRow(); await steps([[s.dx * .3, s.dy * .3, 3, (s.k + 1) * .5, .2], [s.dx * .7, s.dy * .7, -3, s.k, .05]]); }   // back down onto the page
  card.classList.add('out'); veil.classList.remove('on'); veil.style.opacity = 0; moving = false; }
const foldMonth = async () => { const m = card.querySelector('.month'); if (!m) return; moving = true; m.classList.remove('in'); void m.offsetWidth; m.classList.add('out'); await sleep(501); moving = false; };

// write the change: shown at once (the phone's copy), then saved to tasks.md on GitHub; put back if that fails
let writes = Promise.resolve();
function commit(transform, message) {
  const before = cached('tasks.md'); setCached('tasks.md', transform(before || '')); redraw?.();
  writes = writes.then(() => updateFile('tasks.md', transform, message)).catch(e => {
    setCached('tasks.md', before || ''); msg = `Didn't save: ${e.message}`; redraw?.(); });
}
async function onClick(e) { const b = e.target.closest('button'); if (!b || moving) return; const it = cur;
  picked = [...b.attributes].filter(a => a.name.startsWith('data-')).map(a => `${a.name}="${a.value}"`).join(' ');
  if (b.dataset.act !== 'del') sure = false;
  if (b.dataset.when) { const [key, v] = b.dataset.when.split(':');
    if (v === 'pick') { if (it.pick === key) { await foldMonth(); it.pick = null; } else { if (it.pick) await foldMonth(); it.pick = key; it.month = null; } return draw(); }
    if (it.pick) { await foldMonth(); it.pick = null; }
    it[key] = v === 'none' ? null : QUICK[v](); if (!it.due) it.from = null; return draw(); }
  if (b.dataset.day) { const [key, v] = b.dataset.day.split(':'); it[key] = v; draw(); await sleep(668); await foldMonth(); it.pick = null; picked = ''; return draw(); }
  if (b.dataset.mon) { const m = it.month || asDate(it[it.pick] || ymd()); it.month = new Date(m.getFullYear(), m.getMonth() + +b.dataset.mon, 1); picked = ''; return draw(); }
  if (b.dataset.pri) { it.pri = +b.dataset.pri; return draw(); }
  if (b.dataset.cat) { it.cat = b.dataset.cat; return draw(); }
  const act = b.dataset.act; if (!act) return; if (act === 'back') return close('back');
  const line = it.line, short1 = it.text.trim() || it.orig.text;
  if (act === 'del') { if (!sure) { sure = true; picked = ''; return draw(); }   // tap twice: "Delete it?" first
    await close('del'); return commit(md => replaceTask(md, line, null), `Deleted: ${short1} (from phone)`); }
  if (act === 'done') { await close('back'); return commit(md => completeTask(md, line), `Done: ${short1} (from phone)`); }
  if (!it.text.trim()) return card.querySelector('.write').focus();
  // the category tag is only written when it differs from the best guess, so the agent's lines stay plain
  const guess = catOf({ text: it.text, cat: null });
  const next = composeTask({ ...it, text: it.text, cat: !it.cat || it.cat === guess ? null : it.cat, from: it.due ? it.from : null, added: it.added || ymd() });
  const section = !it.due ? 'Backlog' : daysTo(it.due) <= 7 ? 'This week' : 'Upcoming';
  await close('back');
  if (!line) commit(md => addTask(md, next, section), `Added: ${short1} (from phone)`); else if (next !== line) commit(md => replaceTask(md, line, next, section), `Edited: ${short1} (from phone)`);
}
