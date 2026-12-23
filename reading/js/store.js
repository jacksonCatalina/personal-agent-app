// Everything written in by hand besides to-dos (tasks.md) and habits: calendar items, goals, meeting parts, LDC, SMPW and
// reference cards. Each kind is a list in one of this journal's files; every item has an id. A change shows at once from
// the phone's copy, then is saved; if the save fails it's put back (js/data.js).
import { cached, cachedJSON, setCached, updateFile, ymd } from './data.js';
const FILE = { event: ['calendar/app.json', 'events'], goal: ['theo.json', 'goals'], meeting: ['theo.json', 'meetings'], ldc: ['theo.json', 'ldc'], smpw: ['theo.json', 'smpw'], ref: ['refs.json', 'cards'], workout: ['fitness.json', 'workouts'], meal: ['fitness.json', 'meals'], recipe: ['fitness.json', 'recipes'], goalcal: ['fitness.json', 'goal'], grocery: ['fitness.json', 'groceries'] };
export const list = kind => (cachedJSON(FILE[kind][0]) || {})[FILE[kind][1]] || [];
export const one = kind => list(kind)[0];
export const get = (kind, id) => list(kind).find(x => x.id === id);
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
let writes = Promise.resolve();
function change(kind, fn, message) { const [path, key] = FILE[kind], edit = text => { let j = {}; try { j = text ? JSON.parse(text) : {}; } catch { throw new Error('That file could not be read.'); } j[key] = fn(j[key] || []); return JSON.stringify(j, null, 2) + '\n'; };
  const before = cached(path); setCached(path, edit(before)); dispatchEvent(new CustomEvent('nh:changed'));
  writes = writes.then(() => updateFile(path, edit, message)).catch(e => console.warn('could not save', path, e.message)); }
const NAME = { event: 'Calendar', goal: 'Goal', meeting: 'Meeting', ldc: 'LDC', smpw: 'SMPW', ref: 'Reference', workout: 'Workout', meal: 'Meal', recipe: 'Recipe', goalcal: 'Daily goal', grocery: 'Groceries' };
// add it, or save changes to it (empty answers are left out of the file)
export function put(kind, item) { const it = Object.fromEntries(Object.entries({ ...item, id: item.id || newId() }).filter(([, v]) => v !== null && v !== undefined && v !== '')), isNew = !item.id;
  change(kind, L => isNew ? [...L.filter(x => x.id !== it.id), it] : L.map(x => x.id === it.id ? it : x), `${NAME[kind]}: ${isNew ? 'added' : 'changed'} (from phone)`); return it; }
// change a whole list in one save
export const setList = (kind, fn, message) => change(kind, fn, message);
export const remove = (kind, id) => change(kind, L => L.filter(x => x.id !== id), `${NAME[kind]}: removed (from phone)`);

// ---- dates and times ----
const asDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const time12 = t => { const m = /^(\d+):(\d+)$/.exec(t || ''); return m ? `${+m[1] % 12 || 12}:${m[2]} ${+m[1] < 12 ? 'am' : 'pm'}` : t || null; };
// the days an item falls on between two days: a stretch of days, or a repeat (every week, month or year, until its last day)
export function daysOf(x, from, to) { const out = [], a = asDate(x.date), last = x.until && x.until < to ? x.until : to, skip = new Set(x.skip || []), add = k => { if (k >= from && k <= to && !skip.has(k)) out.push(k); };
  if (!x.repeat) { for (let d = new Date(a), n = 0; ymd(d) <= (x.end || x.date) && n < 400; d.setDate(d.getDate() + 1), n++) add(ymd(d)); return out; }
  for (let i = 0; i < 1200; i++) { const d = x.repeat === 'week' ? new Date(a.getFullYear(), a.getMonth(), a.getDate() + i * 7) : x.repeat === 'month' ? new Date(a.getFullYear(), a.getMonth() + i, a.getDate()) : new Date(a.getFullYear() + i, a.getMonth(), a.getDate());
    if (ymd(d) > last) break; if (x.repeat !== 'week' && d.getDate() !== a.getDate()) continue; add(ymd(d)); }   // a month without that day is skipped
  return out; }
// everything dated outside the to-dos, for the Calendar and Home: [{ on, what, time, cat, kind, id }]
export function dated(from, to) { const out = [], each = (kind, cat, label = x => x.what) => list(kind).forEach(x => { if (x.date) for (const on of daysOf(x, from, to)) out.push({ on, what: label(x), time: on === x.date || x.repeat ? time12(x.time) : null, cat: cat || x.cat || 'other', kind, id: x.id }); });
  each('event'); each('meeting', 'theo'); each('ldc', 'theo', x => /ldc/i.test(x.what) ? x.what : `LDC: ${x.what}`); each('smpw', 'theo', x => `SMPW: ${x.what}`); return out; }
