// One note for writing in or changing anything: a sheet of letter paper with a few plain questions. Dates and times use the
// phone's own pickers. form({ title, item, fields, save, remove, extra }) opens it; menu(title, [[label, fn]]) is a short list.
import { stairs } from '../../ve-core/beat.js';
import { ymd } from './data.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const RING = '<svg class="ring" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M18 7C36 1.5 72 1.8 88 8.6C99 13.4 99.2 27 87 32.8C68 40.4 30 40.2 13 33.6C1.4 29 .4 16.4 10 10.4C17 6 27 4.2 40 3.6C47 3.3 53 3.8 58 4.8"/></svg>';
let veil, card, cur = null, sure = false, busy = false;
function ensure() { if (card) return; veil = Object.assign(document.createElement('div'), { className: 'veil' }); card = Object.assign(document.createElement('div'), { className: 'big out', id: 'nf' }); card.setAttribute('role', 'dialog'); document.body.append(veil, card);
  veil.addEventListener('click', close); card.addEventListener('click', tap);
  card.addEventListener('input', e => { const f = e.target.dataset.f; if (!f) return; cur.v[f] = e.target.value; e.target.classList.remove('need'); if (e.target.matches('textarea')) grow(e.target); if (e.target.type === 'date') draw(true); }); }
const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
const pen = (on, label, data) => `<button type="button" class="pen" aria-pressed="${on}" ${data}><span>${esc(label)}</span>${on ? RING : ''}</button>`;
function row(f) { const v = cur.v[f.k]; if (f.show && !f.show(cur.v)) return '';
  if (f.type === 'pick') return `<div class="row"><span class="k">${f.label}</span>${f.opts.map(([k, l]) => pen((v || '') === k, l, `data-pick="${f.k}:${k}"`)).join('')}</div>`;
  const id = `data-f="${f.k}" aria-label="${esc(f.label || f.ph)}"`;
  if (f.type === 'text') return `<textarea class="write" rows="1" ${id} placeholder="${esc(f.ph || '')}">${esc(v)}</textarea>`;
  if (f.type === 'area') return `<div class="row"><span class="k">${f.label}</span><textarea class="line" rows="1" ${id} placeholder="${esc(f.ph || '')}">${esc(v)}</textarea></div>`;
  if (f.type === 'date') return `<div class="row"><span class="k">${f.label}</span><input class="line when" type="date" ${id} value="${v || ''}">${f.quick === false ? '' : pen(v === day(0), 'Today', `data-pick="${f.k}:${day(0)}"`) + pen(v === day(1), 'Tomorrow', `data-pick="${f.k}:${day(1)}"`)}${f.need || !v ? '' : pen(false, 'Clear', `data-pick="${f.k}:"`)}</div>`;
  if (f.type === 'time') return `<div class="row"><span class="k">${f.label}</span><input class="line when" type="time" ${id} value="${v || ''}">${v ? pen(false, 'Clear', `data-pick="${f.k}:"`) : ''}</div>`;
  if (f.type === 'num') return `<div class="row num"><span class="k">${f.label}</span><input class="line" type="text" inputmode="decimal" ${id} placeholder="${esc(f.ph || '')}" value="${v ?? ''}"></div>`;
  return `<div class="row"><span class="k">${f.label}</span><input class="line" type="text" autocomplete="off" ${id} placeholder="${esc(f.ph || '')}" value="${esc(v)}"></div>`; }
function draw(keep) { const o = cur.o, at = card.scrollTop, on = keep && document.activeElement?.dataset?.f;
  card.setAttribute('aria-label', o.title); card.innerHTML = `<div class="from">${esc(o.title)}</div>${o.menu ? `<div class="picks">${o.menu.map(([l, , sub], i) => `<button type="button" class="pickone" data-go="${i}"><b>${esc(l)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`).join('')}</div>` : o.html !== undefined ? `<div class="readit">${o.html}</div>` : o.fields.map(row).join('')}
    <div class="acts">${o.html !== undefined ? `<button type="button" class="pen del" data-act="left"><span>${esc(o.left[0])}</span></button><button type="button" class="pen file" data-act="right"><span>${esc(o.right[0])}</span></button></div>` : `${o.remove ? `<button type="button" class="pen del${sure ? ' sure' : ''}" data-act="del"><span>${sure ? 'Delete it?' : 'Delete'}</span></button>` : `<button type="button" class="pen del" data-act="back"><span>Cancel</span></button>`}${o.extra ? `<button type="button" class="pen done" data-act="extra"><span>${esc(o.extra[0])}</span></button>` : ''}${o.menu ? '' : `<button type="button" class="pen file" data-act="save"><span>${o.item?.id || o.word === 'Save' ? 'Save' : 'Add'}&nbsp;→</span></button>`}</div>`}`;
  card.querySelectorAll('textarea').forEach(grow); card.scrollTop = at; if (on) card.querySelector(`[data-f="${on}"]`)?.focus({ preventScroll: true }); }
const lift = (a, b, ms) => calm ? Promise.resolve() : Promise.race([card.animate([a, b], { duration: ms, easing: stairs(ms, 'cubic-bezier(.2,.85,.3,1)'), fill: 'both' }).finished.catch(() => {}), new Promise(r => setTimeout(r, ms + 120))]).then(() => card.getAnimations().forEach(x => x.cancel()));
const DOWN = { transform: 'translate(-50%,calc(-50% + 70px)) rotate(2deg) scale(.86)', opacity: 0 }, UP = { transform: 'translate(-50%,-50%) rotate(-.6deg) scale(1)', opacity: 1 };
function open(o) { ensure(); cur = { o, v: { ...(o.item || {}) } }; for (const f of o.fields || []) if (cur.v[f.k] === undefined && f.def !== undefined) cur.v[f.k] = f.def; sure = busy = false; card.scrollTop = 0; draw(); card.style.transform = UP.transform; card.classList.remove('out'); veil.classList.add('on'); veil.style.opacity = .42; lift(DOWN, UP, 300); if (!o.menu && o.html === undefined && !o.item?.id) card.querySelector('textarea.write,input')?.focus({ preventScroll: true }); }
export async function close() { if (busy || !cur) return; busy = true; document.activeElement?.blur?.(); veil.style.opacity = 0; await lift(UP, DOWN, 200); card.classList.add('out'); veil.classList.remove('on'); cur = null; busy = false; }
export const read = open, form = open, menu = (title, items) => open({ title, menu: items });
async function tap(e) { const b = e.target.closest('button'); if (!b || busy || !cur) return; const o = cur.o;
  if (b.dataset.go) { const fn = o.menu[+b.dataset.go][1]; await close(); return fn(); }
  if (b.dataset.pick) { const i = b.dataset.pick.indexOf(':'), k = b.dataset.pick.slice(0, i); cur.v[k] = b.dataset.pick.slice(i + 1); return draw(); }
  const act = b.dataset.act; if (act !== 'del') sure = false; if (act === 'back') return close();
  if (act === 'del') { if (!sure) { sure = true; return draw(); } await close(); return o.remove(); }
  if (act === 'left' || act === 'right') { const fn = o[act][1]; await close(); return fn(); }
  if (act === 'extra') { await close(); return o.extra[1](); }
  if (act === 'save') { const v = cur.v; for (const f of o.fields) { if (f.show && !f.show(v)) { delete v[f.k]; continue; } if (typeof v[f.k] === 'string') v[f.k] = v[f.k].trim(); if (f.type === 'num' && v[f.k] !== undefined && v[f.k] !== '') { const n = parseFloat(String(v[f.k]).replace(/[,$\s]/g, '')); v[f.k] = Number.isFinite(n) ? n : ''; }
      if (f.need && (v[f.k] === undefined || v[f.k] === '')) { const el = card.querySelector(`[data-f="${f.k}"]`); el?.classList.add('need'); el?.focus(); return; } }
    if (v.end && v.date && v.end < v.date) v.end = ''; await close(); o.save(v); } }
