// The Theocratic page: a goals board first, then meeting assignments, LDC and SMPW behind the other cloth tabs. Every goal is
// a houseplant that grows as it gets closer: bare soil, a sprout, leaves, buds, and full bloom when it's reached. The
// numbers are always written beside it. All of it is written in by hand (js/add.js); tap anything to change it.
import { list, get, put, time12, daysOf } from './store.js';
import { ymd } from './data.js';
import { stairs } from '../../ve-core/beat.js';
const TICK = 150, wait = ms => new Promise(r => setTimeout(r, ms)), WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const toD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }, plus = (s, n) => { const d = toD(s); d.setDate(d.getDate() + n); return ymd(d); };
const short = s => { const d = toD(s); return `${WD[d.getDay()]} ${d.getMonth() + 1}/${d.getDate()}${d - new Date() > 300 * 864e5 ? '/' + String(d.getFullYear()).slice(2) : ''}`; };
const span = (a, b) => b && b !== a ? `${short(a)}–${toD(b).getMonth() === toD(a).getMonth() ? toD(b).getDate() : short(b).slice(4)}` : short(a), daysTo = s => Math.round((toD(s) - toD(ymd())) / 864e5);
const H = (t, small = '') => `<h2 class="sec"><u>${t}</u>${small ? ` <small>${small}</small>` : ''}</h2>`, SUB = (t, small = '') => `<h3 class="sub">${t}${small ? ` <small>${small}</small>` : ''}</h3>`, none = t => `<p class="clear">${t}</p>`;
const row = (item, tm, what, note = '', cls = '') => `<button type="button" class="it" data-item="${item}"><span class="tm">${tm}</span><span class="w"><span class="tx ${cls}">${what}</span>${note ? `<span class="note">${note}</span>` : ''}</span></button>`;
const n0 = n => (Math.round((n || 0) * 100) / 100).toLocaleString('en-US');
// how grown a goal is, 0 to 5 (5 only when it's reached)
export const stage = g => g.done ? 5 : !g.target ? 1 : Math.max(g.have > 0 ? 1 : 0, Math.min(4, Math.floor((g.have || 0) / g.target * 5)));
const goalCard = g => { const pct = g.target ? Math.min(100, Math.floor((g.have || 0) / g.target * 100)) : 0, d = g.by && !g.done ? daysTo(g.by) : null;
  return `<div class="goal${g.done ? ' grown' : ''}" data-item="goal|${g.id}" role="button" tabindex="0"><img class="pot" src="assets/plant-${stage(g)}.webp" alt="" draggable="false"><div class="gt"><h3>${esc(g.what)}</h3>
    ${g.target ? `<p class="gn"><b>${n0(g.have)}</b> of ${n0(g.target)}${g.unit ? ' ' + esc(g.unit) : ''} <span>${pct}%</span></p><i class="gbar"><i style="width:${pct}%"></i></i>` : ''}
    ${g.done ? `<p class="gw">reached ${short(g.done)}</p>` : d !== null ? `<p class="gw${d < 0 ? ' late' : ''}">by ${short(g.by)} · ${d < 0 ? `${-d} day${d === -1 ? '' : 's'} past` : d === 0 ? 'today' : `${d} day${d === 1 ? '' : 's'}`}</p>` : ''}${g.why ? `<p class="gy">${esc(g.why)}</p>` : ''}</div>
    ${g.done ? '' : g.target ? `<button type="button" class="gstep" data-step="${g.id}" aria-label="One more">+1</button>` : `<button type="button" class="gstep did" data-did="${g.id}" aria-label="Reached it">✓</button>`}</div>`; };
const SECTIONS = [
  { flag: 'Goals', kind: 'goal', color: '#4f7a45', html: () => { const L = list('goal'), open = L.filter(g => !g.done).sort((a, b) => (a.by || '9999').localeCompare(b.by || '9999')), done = L.filter(g => g.done).sort((a, b) => b.done.localeCompare(a.done));
    return H('Goals', open.length ? `${open.length} growing` : '') + (open.map(goalCard).join('') || none('Nothing planted yet. Tap + to write your first goal.')) + (done.length ? SUB('In bloom', `${done.length} reached`) + done.map(goalCard).join('') : ''); } },
  { flag: 'Meetings', kind: 'meeting', color: '#3f6a86', html: () => { const t = ymd(), up = list('meeting').filter(a => a.date >= t).sort((a, b) => a.date.localeCompare(b.date)), parts = up.filter(a => a.kind !== 'duty'), duty = up.filter(a => a.kind === 'duty'), nx = parts[0], more = a => [a.with ? `with ${esc(a.with)}` : '', esc(a.note || '')].filter(Boolean).join(' · ');
    return H('Meetings') + (nx ? `<div class="next" data-item="meeting|${nx.id}" role="button" tabindex="0"><div class="k">Next to prepare</div><div class="nx">${esc(nx.what)}</div><div class="when">${short(nx.date)} · ${daysTo(nx.date) === 0 ? 'today' : `${daysTo(nx.date)} day${daysTo(nx.date) === 1 ? '' : 's'}`}${daysTo(nx.date) > 1 ? ` · prepare by <b>${short(plus(nx.date, -1))}</b>` : ''}</div>${more(nx) ? `<div class="k">${more(nx)}</div>` : ''}</div>` : none('No assignments yet. Tap + to write one in.')) +
      (parts.length > 1 ? SUB('After that', `${parts.length - 1} coming`) + parts.slice(1).map(a => row(`meeting|${a.id}`, short(a.date), esc(a.what), more(a), 'hl c-theo')).join('') : '') + (duty.length ? SUB('Helping out', `${duty.length}`) + duty.map(a => row(`meeting|${a.id}`, short(a.date), esc(a.what), more(a))).join('') : ''); } },
  { flag: 'LDC', kind: 'ldc', color: '#86672a', html: () => { const t = ymd(), S = { invited: 'invited, not answered yet', waiting: 'waiting to hear back', accepted: 'going' }, L = list('ldc').filter(l => !l.date || (l.end || l.date) >= t).sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
    return H('LDC') + (L.map(l => row(`ldc|${l.id}`, l.date ? span(l.date, l.end) : '–', esc(l.what), [S[l.status] || '', esc(l.note || '')].filter(Boolean).join(' · '))).join('') || none('Nothing for now. Tap + to add a project.')); } },
  { flag: 'SMPW', kind: 'smpw', color: '#7a5a9a', html: () => { const t = ymd(), end = plus(t, 120), L = list('smpw').flatMap(s => daysOf(s, t, end).slice(0, 6).map(on => ({ ...s, on }))).sort((a, b) => a.on.localeCompare(b.on) || (a.time || '').localeCompare(b.time || ''));
    return H('SMPW', L.length ? `${L.length} coming` : '') + (L.map(s => row(`smpw|${s.id}|${s.on}`, short(s.on), esc(s.what), [s.time ? time12(s.time) + (s.to ? `–${time12(s.to)}` : '') : '', s.with ? `with ${esc(s.with)}` : ''].filter(Boolean).join(' · '), 'hl c-smpw')).join('') || none('No shifts yet. Tap + to add one.')); } } ];
let cur = 0;
export const theoKind = () => SECTIONS[cur].kind;
export function renderTheo(el) {
  document.getElementById('where').insertAdjacentHTML('beforebegin', `<div class="edges theo-only" aria-hidden="true"></div><nav class="tabs theo-only" aria-label="Sections">${SECTIONS.map((s, i) => `<button type="button" class="tab" data-i="${i}" style="top:${i * 101}px;--tc:${s.color}" aria-label="${s.flag}"><span>${s.flag}</span></button>`).join('')}</nav>`);
  const tabs = document.querySelector('.leaf>.tabs'), draw = i => { el.innerHTML = `<div class="home th"><div class="sect">${SECTIONS[i].html()}</div></div>`; tabs.querySelectorAll('.tab').forEach((t, j) => t.classList.toggle('on', j === i)); }; draw(cur); let busy = false;
  tabs.addEventListener('click', async e => { const t = e.target.closest('.tab'); if (!t || busy) return; const i = +t.dataset.i; if (i === cur) return; busy = true; cur = i; draw(i); t.classList.remove('on'); t.classList.add('f1'); const s = el.querySelector('.sect'); for (const st of ['s1', 's2', '']) { s.className = 'sect ' + st; if (!st) { t.classList.remove('f1'); t.classList.add('on'); } await wait(TICK); } busy = false; });
}
// one step closer: the number goes up, and the plant gives a little stretch (or opens, when the goal is reached)
document.addEventListener('click', e => { const s = e.target.closest('[data-step]'), d = e.target.closest('[data-did]'); if (!s && !d) return; const id = (s || d).dataset.step || (s || d).dataset.did, g = get('goal', id); if (!g) return;
  const have = s ? (g.have || 0) + 1 : g.have, done = d || have >= g.target ? ymd() : undefined; put('goal', { ...g, have, done });
  document.querySelector(`[data-item="goal|${id}"] .pot`)?.animate([{ transform: 'scale(.9,.84)' }, { transform: 'scale(1.06,1.1)', offset: .5 }, { transform: 'none' }], { duration: 500, easing: stairs(500, 'ease-out') }); });
