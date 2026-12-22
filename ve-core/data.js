// Shared by the two Violet versions (violet/ and letters/): reading and writing the files in Jackson's private GitHub
// repo. Same settings ('pa-cfg') and same saved copies ('pa-cache:') as the main app, so a browser that's already hooked
// up just works. No personal data lives in this public folder: everything comes from the private repo.
//
// What's different from the main app's data.js:
// - one queue for every save (change()), shown on screen at once, then written to GitHub in the order tapped
// - a refresh never overwrites a change that hasn't been written yet
// - if a save fails, the change is put back and 've:save' says so, instead of failing quietly
const CFG_KEY = 'pa-cfg', CACHE = 'pa-cache:';
export const FILES = ['tasks.md', 'finances/app.json', 'congregation/app.json', 'calendar/app.json', 'inbox/app.json', 'habits/app.json'];
const OPTIONAL = [];                 // files a version adds that may not exist yet (letters/ keeps letters/app.json)
export const addFile = f => { if (!OPTIONAL.includes(f)) OPTIONAL.push(f); };

export const getCfg = () => { try { return JSON.parse(localStorage.getItem(CFG_KEY)); } catch { return null; } };
export const setCfg = c => localStorage.setItem(CFG_KEY, JSON.stringify(c));
export const isSetUp = () => !!getCfg()?.token;
const say = (state, message = '') => dispatchEvent(new CustomEvent('ve:save', { detail: { state, message } }));

const b64decode = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, '')), c => c.charCodeAt(0)));
const b64encode = s => { let bin = ''; new TextEncoder().encode(s).forEach(x => (bin += String.fromCharCode(x))); return btoa(bin); };

async function gh(path, opts = {}) {
  const c = getCfg();
  if (!c?.token) throw new Error('Not hooked up yet. Open Settings.');
  const url = `https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/${path.split('/').map(encodeURIComponent).join('/')}`;
  let r; try { r = await fetch(url, { ...opts, cache: 'no-store',
    headers: { Authorization: `Bearer ${c.token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } }); }
  catch { throw new Error('No connection.'); }
  if (!r.ok) { const body = await r.json().catch(() => ({}));
    const err = new Error(r.status === 401 ? 'Token rejected. Check Settings.' : r.status === 404 ? `Not found: ${path}. Check the owner, repo and token.` : r.status === 403 ? 'The token isn’t allowed to do that. It needs read and write for Contents.' : `${r.status} ${body.message || ''}`);
    err.status = r.status; throw err; }
  return r.json();
}
export const setCached = (path, text) => { try { localStorage.setItem(CACHE + path, text); } catch {} };
export const cached = path => { try { return localStorage.getItem(CACHE + path); } catch { return null; } };
export const cachedJSON = path => { try { return JSON.parse(cached(path)); } catch { return null; } };

const base = {}, good = {}, pending = {};   // last version seen on GitHub ({ text, sha }), its text, and how many saves are waiting, per file
async function fetchFile(path) { const j = await gh(path), text = b64decode(j.content).replace(/\r\n/g, '\n'); return { text, sha: j.sha }; }
export async function readFile(path) { const f = await fetchFile(path); base[path] = f; good[path] = f.text; if (!pending[path]) setCached(path, f.text); return f; }

async function write(path, transform, message) {
  for (let attempt = 0; attempt < 3; attempt++) {
    let cur; try { cur = attempt === 0 && base[path] ? base[path] : await fetchFile(path); }
    catch (e) { if (e.status === 404 && OPTIONAL.includes(path)) cur = { text: '', sha: undefined }; else throw e; }
    base[path] = cur; good[path] = cur.text;
    const next = transform(cur.text);
    if (next === cur.text) return;
    try { const j = await gh(path, { method: 'PUT', body: JSON.stringify({ message, content: b64encode(next), ...(cur.sha ? { sha: cur.sha } : {}) }) });
      base[path] = { text: next, sha: j.content.sha }; good[path] = next; return; }
    catch (e) { delete base[path]; if (attempt < 2 && (e.status === 409 || e.status === 422)) continue; throw e; }
  }
}
// make a change: on screen now, then saved. transform(text) must give the same result on a fresher copy of the file.
let queue = Promise.resolve(), waiting = 0;
export function change(path, transform, message) {
  const before = cached(path) || '';
  setCached(path, transform(before)); pending[path] = (pending[path] || 0) + 1; waiting++;
  queue = queue.then(async () => {
    say('saving');
    try { await write(path, transform, message); pending[path]--; waiting--;
      if (!pending[path] && base[path]) setCached(path, base[path].text);
      if (!waiting) say('saved'); }
    catch (e) { pending[path]--; waiting--; setCached(path, good[path] ?? before);
      say('failed', `That didn’t save, so it’s been put back. ${e.message}`); dispatchEvent(new CustomEvent('ve:synced')); }
  });
  return queue;
}
export const changeJSON = (path, fn, message) => change(path, text => { let j; try { j = text ? JSON.parse(text) : {}; } catch { throw new Error(`${path} can’t be read`); } fn(j); return JSON.stringify(j, null, 2) + '\n'; }, message);

// fetch fresh copies of every file at once; 've:synced' fires if anything on screen could have changed
let syncing = null; export let lastSync = 0, lastError = '';
export function sync() {
  if (!isSetUp()) return Promise.resolve(false);
  return syncing ||= (async () => {
    await queue; let changed = false, errors = [];
    await Promise.all([...FILES, ...OPTIONAL].map(async f => { const before = cached(f);
      try { const { text } = await readFile(f); if (text !== before && !pending[f]) changed = true; }
      catch (e) { if (!(e.status === 404 && OPTIONAL.includes(f))) errors.push(e.message); } }));
    syncing = null; lastError = errors[0] || ''; if (!errors.length) lastSync = Date.now();
    if (changed) dispatchEvent(new CustomEvent('ve:synced'));
    dispatchEvent(new CustomEvent('ve:syncdone', { detail: { error: lastError } }));
    return changed;
  })();
}
// check that a new owner / repo / token really works before calling it hooked up
export async function connect(cfg) { const old = getCfg(); setCfg(cfg); Object.keys(base).forEach(k => delete base[k]);
  try { await readFile('tasks.md'); } catch (e) { if (old) setCfg(old); else localStorage.removeItem(CFG_KEY); throw e; }
  await sync(); dispatchEvent(new CustomEvent('ve:synced')); return lastError; }
export function startSync() {
  setTimeout(sync, 700); setInterval(() => { if (!document.hidden) sync(); }, 10 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
}
