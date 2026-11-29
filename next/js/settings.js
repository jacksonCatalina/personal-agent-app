// Settings, saved on the phone. Season is picked by hand; time of day comes from the clock.
const KEY = 'fn.settings';
const DEFAULTS = { season: 'summer' };
// only the seasons that have art so far (spring and fall aren't drawn yet)
export const SEASONS = [['summer', 'Summer'], ['winter', 'Winter']];

export function getSettings() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...DEFAULTS }; }
}
export function setSetting(k, v) { localStorage.setItem(KEY, JSON.stringify({ ...getSettings(), [k]: v })); }

// time of day from the clock: night, sunrise/sunset (same picture), or midday
export function timeOfDay(d = new Date()) {
  const h = d.getHours() + d.getMinutes() / 60;
  if (h < 6 || h >= 20.5) return 'night';
  if (h < 8 || h >= 17.5) return 'sunset';
  return 'midday';
}
