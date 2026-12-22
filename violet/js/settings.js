// The scene's settings, kept on this phone (separate from the main app's, so each can look different).
const KEY = 'vl.settings', BASE = { season: 'summer', summerGuy: 'fly', winterGuy: 'vexilar', time: 'auto' };
export const SEASONS = [['summer', 'Summer'], ['winter', 'Winter']];
export const GUYS = { summer: [['fly', 'Fly fisherman'], ['vest', 'Vest guy'], ['redneck', 'Redneck']], winter: [['vexilar', 'Vexilar guy'], ['ice', 'Ice fisherman'], ['trapper', 'Trapper']] };
export const TIMES = [['auto', 'Follow the clock'], ['midday', 'Midday'], ['sunset', 'Sunset'], ['night', 'Night']];
// first time here: start with whatever the main app is set to
const first = () => { try { const o = JSON.parse(localStorage.getItem('fn.settings') || '{}'); return Object.fromEntries(Object.entries(o).filter(([k]) => k in BASE)); } catch { return {}; } };
export function getSettings() { try { const s = JSON.parse(localStorage.getItem(KEY)); return { ...BASE, ...(s || first()) }; } catch { return { ...BASE }; } }
export const setSetting = (k, v) => localStorage.setItem(KEY, JSON.stringify({ ...getSettings(), [k]: v }));
export function timeOfDay(d = new Date()) { const t = getSettings().time; if (t !== 'auto') return t; const h = d.getHours() + d.getMinutes() / 60; return h < 6 || h >= 20.5 ? 'night' : h < 8 || h >= 17.5 ? 'sunset' : 'midday'; }
export const guyFor = (s = getSettings()) => s.season === 'winter' ? s.winterGuy : s.summerGuy;
