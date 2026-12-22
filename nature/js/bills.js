// Monthly bills as to-dos (Jackson, 2026-12-20: "those bills should show up somewhere as to-dos"). The bills list is
// calendar/app.json `bills` (day of month, what, imp), written by the agent from areas/money.md: only bills Jackson pays
// himself, no autopay or subscriptions. Each month's payment is its own to-do: it shows in Coming up the week before,
// in To do on the due day (and stays there, late, until checked), and checking it off records it in calendar/app.json
// `paid` ({ "<what>|YYYY-MM": "YYYY-MM-DD paid" }). Nothing before `start` shows (earlier months were already handled).
import { cachedJSON, setCached, updateFile, ymd } from './data.js';
const PATH = 'calendar/app.json';
const iso = d => ymd(d);
// every payment from start (or 2 months back) through `ahead` days from now: [{ key, what, due, imp, paid }]
export function billsDue(now = new Date(), ahead = 31) {
  const K = cachedJSON(PATH) || {}, paid = K.paid || {}, start = K.billsStart || '0000', out = [];
  const end = new Date(now); end.setDate(end.getDate() + ahead);
  for (let m = new Date(now.getFullYear(), now.getMonth() - 2, 1); m <= end; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) {
    const last = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), month = iso(m).slice(0, 7);
    (K.bills || []).forEach(b => { const day = b.day === 'last' ? last : Math.min(+b.day, last), due = iso(new Date(m.getFullYear(), m.getMonth(), day));
      if (due < start || due > iso(end)) return;
      const key = `${b.what}|${month}`; out.push({ key, what: b.what, due, imp: b.imp || 0, paid: paid[key] || null }); }); }
  return out.sort((a, b) => a.due.localeCompare(b.due));
}
// check off (or back on) one month's payment
let writes = Promise.resolve();
export function markBill(key, on) {
  const edit = text => { const j = text ? JSON.parse(text) : {}; j.paid ||= {}; if (on) j.paid[key] = ymd(); else delete j.paid[key]; return JSON.stringify(j, null, 2) + '\n'; };
  try { setCached(PATH, edit(JSON.stringify(cachedJSON(PATH) || {}))); } catch {}
  writes = writes.then(() => updateFile(PATH, edit, `${on ? 'Paid' : 'Not paid'}: ${key.replace('|', ' ')} (from phone)`)).catch(e => console.warn('could not save the bill', e.message));
}
