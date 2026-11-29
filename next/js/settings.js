// Settings, saved on the phone. Season is picked by hand; time of day follows the clock unless set by hand.
const KEY = 'fn.settings';
const DEFAULTS = { season: 'summer', summerGuy: 'fly', winterGuy: 'vexilar', time: 'auto', testButtons: false };
// only the seasons that have art so far (spring and fall aren't drawn yet)
export const SEASONS = [['summer', 'Summer'], ['winter', 'Winter']];
// the fisherman for each season (picked in Settings)
export const GUYS = { summer: [['fly', 'Fly fisherman'], ['vest', 'Vest guy'], ['redneck', 'Redneck']],
  winter: [['vexilar', 'Vexilar guy'], ['ice', 'Ice fisherman'], ['trapper', 'Trapper']] };
export const TIMES = [['auto', 'Follow the clock'], ['midday', 'Midday'], ['sunset', 'Sunset'], ['night', 'Night']];

export function getSettings() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...DEFAULTS }; }
}
export function setSetting(k, v) { localStorage.setItem(KEY, JSON.stringify({ ...getSettings(), [k]: v })); }

// time of day from the clock: night, sunrise/sunset (same picture), or midday
export function clockTime(d = new Date()) {
  const h = d.getHours() + d.getMinutes() / 60;
  if (h < 6 || h >= 20.5) return 'night';
  if (h < 8 || h >= 17.5) return 'sunset';
  return 'midday';
}
// the time of day the scene shows: the clock, or the one picked in Settings
export const timeOfDay = (d = new Date()) => { const t = getSettings().time; return t && t !== 'auto' ? t : clockTime(d); };
// the fisherman for the current season
export const guyFor = (s = getSettings()) => s.season === 'winter' ? s.winterGuy : s.summerGuy;
