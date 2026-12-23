// Which look the app opens in: the original (this folder) or the nature version (nature.html, code in ../nature/). Picked in
// Settings in either one, saved on the phone, and used every time the app opens (index.html and nature.html check it first).
const KEY = 'fn.look';
export const LOOKS = [['original', 'Original'], ['nature', 'Nature']];
export const getLook = () => { try { return localStorage.getItem(KEY) === 'nature' ? 'nature' : 'original'; } catch { return 'original'; } };
// a note for the worker (sw.js), so opening goes straight to the right one
const note = look => { try { return caches.open('look-note').then(c => c.put('look-is', new Response(look))).catch(() => {}); } catch { return Promise.resolve(); } };
note(getLook());
// change it: the season and time of day come along, then the other one opens
export async function setLook(look) { const read = k => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } }, [from, to] = look === 'nature' ? ['fn.settings', 'fw.settings'] : ['fw.settings', 'fn.settings'];
  const a = read(from), b = read(to); for (const k of ['season', 'time']) if (a[k]) b[k] = a[k]; localStorage.setItem(to, JSON.stringify(b)); localStorage.setItem(KEY, look); await note(look);
  location.replace(new URL(look === 'nature' ? '../nature.html' : '../index.html', import.meta.url).href + location.search); }
