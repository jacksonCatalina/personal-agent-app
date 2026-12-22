// The cabin's lifetime numbers (2026-12-21), worked out from the synced files each time a plaque is opened, so there is
// no separate tally to keep right. A number is null (the plaque shows a dash) until its file or habit is there.
// Pure: awards({ tasks, habits, cong, today }) with the text of tasks.md, the two parsed json files and today's YYYY-MM-DD.
const utc = k => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const DAY = 864e5, key = t => new Date(t).toISOString().slice(0, 10);

// to-dos really finished: "(done YYYY-MM-DD)" at the end of the line. Ones the agent cleared as past or no longer needed
// have other words in there and don't count.
const finished = md => (md.match(/^\s*[-*]\s+\[x\]\s.*\(done \d{4}-\d{2}-\d{2}\)\s*$/gim) || []).length;

// the longest run of days ever, over all the daily habits
function longestStreak(habits) {
  let best = 0;
  for (const h of habits.filter(h => h.freq === 'day')) { let run = 0, prev = null;
    for (const t of [...new Set(h.done)].sort().map(utc)) { run = prev !== null && t - prev === DAY ? run + 1 : 1; prev = t; best = Math.max(best, run); } }
  return best;
}
// whole weeks (Sunday to Saturday, like the tracker) with every day marked
function fullWeeks(h) {
  const perWeek = {};
  for (const t of new Set(h.done.map(utc))) { const sunday = t - new Date(t).getUTCDay() * DAY; perWeek[sunday] = (perWeek[sunday] || 0) + 1; }
  return Object.values(perWeek).filter(n => n === 7).length;
}
// LDC days (Jackson's rule, 2026-12-21): the tally starts at ldcSince; each day of a project he accepted counts once it
// has passed. Invited or unanswered ones don't, and two projects on one day are one day.
function ldcDays(cong, today) {
  const days = new Set(), since = cong.ldcSince || '';
  for (const p of cong.ldc || []) { if (p.accepted !== true || !p.date) continue;
    for (let t = utc(p.date); t <= utc(p.end || p.date); t += DAY) { const k = key(t); if (k >= since && k < today) days.add(k); } }
  return days.size;
}

export function awards({ tasks, habits, cong, today }) {
  const H = Array.isArray(habits?.habits) ? habits.habits : null;
  const bible = H?.find(h => h.freq === 'day' && (/bible/i.test(h.name) || h.icon === 'bible')), dates = H?.find(h => /date night/i.test(h.name));
  return {
    musky: tasks ? finished(tasks) : null,
    walleye: H ? longestStreak(H) : null,
    deer: Array.isArray(cong?.ldc) ? ldcDays(cong, today) : null,
    bass: bible ? fullWeeks(bible) : null,
    trout: dates ? new Set(dates.done).size : null,
  };
}
