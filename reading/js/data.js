// The real data. The app holds no personal data itself: it reads and writes files in a private GitHub repo with a token
// kept only on this phone. This journal has its own folder there (HOME below) for everything written in it. Finances is the
// one shared page: it's read from the other journal's file and never written. save() refuses anything outside HOME.
// The last copy of each file is kept on the phone so pages draw at once and work offline;
// sync() then fetches fresh copies and tells the page to redraw if anything changed.
const CFG_KEY = 'pa-cfg', CACHE = 'nh-cache:', HOME = 'nh/', SHARED = ['finances/app.json'];
export const FILES = ['tasks.md', 'finances/app.json', 'theo.json', 'calendar/app.json', 'refs.json', 'habits/app.json', 'fitness.json'];
const where = path => SHARED.includes(path) ? path : HOME + path;   // the file's real place in the repo

export const getCfg = () => { try { return JSON.parse(localStorage.getItem(CFG_KEY)); } catch { return null; } };
export const setCfg = c => localStorage.setItem(CFG_KEY, JSON.stringify(c));
export const isSetUp = () => !!getCfg()?.token;

const b64decode = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, '')), c => c.charCodeAt(0)));
const b64encode = s => { let bin = ''; new TextEncoder().encode(s).forEach(x => (bin += String.fromCharCode(x))); return btoa(bin); };

async function gh(path, opts = {}) {
  const c = getCfg();
  if (!c?.token) throw new Error('Not set up yet. Open Settings.');
  const place = where(path); if (opts.method && !place.startsWith(HOME)) throw new Error('That page is only for looking.');
  const url = `https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/${place.split('/').map(encodeURIComponent).join('/')}`;
  const r = await fetch(url, { ...opts, cache: 'no-store',
    headers: { Authorization: `Bearer ${c.token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
  if (!r.ok) { const body = await r.json().catch(() => ({}));
    const err = new Error(r.status === 401 ? 'Token rejected. Check Settings.' : r.status === 404 ? `Not found: ${path}` : `${r.status} ${body.message || ''}`);
    err.status = r.status; throw err; }
  return r.json();
}
const remember = (path, text) => { try { localStorage.setItem(CACHE + path, text); } catch {} };
export const setCached = remember;   // a change shown at once, before GitHub has it (put back if the write fails)

// the last copy on this phone (null if none yet)
export const cached = path => { try { return localStorage.getItem(CACHE + path); } catch { return null; } };
export const cachedJSON = path => { try { return JSON.parse(cached(path)); } catch { return null; } };

// the last version of each file seen on GitHub ({ text, sha }), so a save can skip re-reading it first
const base = {};
const pending = {};   // saves on their way: a sync in the meantime mustn't bring back the old copy
export async function readFile(path, quiet = false) {
  const j = await gh(path);
  const text = b64decode(j.content).replace(/\r\n/g, '\n');
  if (quiet && pending[path]) return { text: cached(path), sha: j.sha };
  remember(path, text); base[path] = { text, sha: j.sha };
  return { text, sha: j.sha };
}

// change and write back. Faster (2026-12-20): if this phone already has the latest version from the last sync, write
// straight away (one trip to GitHub, not two); if the file changed on GitHub since, it's read fresh and tried again.
export async function updateFile(path, transform, message) { pending[path] = (pending[path] || 0) + 1; try { return await write(path, transform, message); } catch (e) { const good = base[path]?.text; if (good !== undefined) remember(path, good); dispatchEvent(new CustomEvent('fn:oops', { detail: e })); setTimeout(() => dispatchEvent(new CustomEvent('fn:synced')), 0); throw e; } finally { pending[path]--; } }
async function write(path, transform, message) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const { text, sha } = attempt === 0 && base[path] ? base[path] : await gh(path).then(j => ({ text: b64decode(j.content).replace(/\r\n/g, '\n'), sha: j.sha })).catch(e => { if (e.status === 404) return { text: '' }; throw e; });   // not there yet: made on the first save
    const next = transform(text);
    if (next === text) return text;
    try { const j = await gh(path, { method: 'PUT', body: JSON.stringify({ message, content: b64encode(next), sha }) });
      remember(path, next); base[path] = { text: next, sha: j.content.sha }; return next; }
    catch (e) { if (attempt < 2 && (e.status === 409 || e.status === 422)) { delete base[path]; continue; } throw e; }
  }
}

// fetch fresh copies of every file; if any changed, fire 'fn:synced' so the page showing can redraw
let syncing = null;
export function sync() {
  if (!isSetUp()) return Promise.resolve(false);
  return syncing ||= (async () => {
    // all the files at once, not one after another (2026-12-20: about 6x faster with 7 files)
    let changed = false;
    await Promise.all(FILES.map(async f => { const before = cached(f);
      try { if (pending[f]) return; const { text } = await readFile(f, true); if (text !== before) changed = true; } catch (e) { console.warn('sync', f, e.message); } }));
    syncing = null;
    if (changed) dispatchEvent(new CustomEvent('fn:synced'));
    return changed;
  })();
}

// ---- tasks.md (same format the agent writes; see CLAUDE.md) ----
const pad = n => String(n).padStart(2, '0');
export const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function parseTasks(md) {
  const tasks = []; let section = '';
  (md || '').replace(/<!--[\s\S]*?-->/g, '').split('\n').forEach(line => {
    const h = line.match(/^##\s+(.*)/); if (h) { section = h[1].trim(); return; }
    const t = line.match(/^\s*[-*]\s+\[ \]\s+(.*)$/);
    if (!t || /^done$/i.test(section)) return;
    const from = (t[1].match(/\bfrom\s+(\d{4}-\d{2}-\d{2})\b/i) || [])[1] || null;
    const added = (t[1].match(/\badded\s+(\d{4}-\d{2}-\d{2})\b/i) || [])[1] || null;
    let rest = t[1].replace(/\s*[—–-]?\s*(from|added)\s+\d{4}-\d{2}-\d{2}/gi, '');
    const due = (rest.match(/\bdue\s+(\d{4}-\d{2}-\d{2})\b/i) || rest.match(/\b(\d{4}-\d{2}-\d{2})\b/) || [])[1] || null;
    const pri = (rest.match(/^(!{1,2})\s/) || [])[1]?.length || 0;
    let text = rest.replace(/\s*[—–-]\s*due\s+\d{4}-\d{2}-\d{2}\s*$/i, '').replace(/^!{1,2}\s+/, '').trim();
    // an optional category tag at the end of the text: #theo, #money or #home (set from the To-dos page)
    const cat = (text.match(/\s#(theo|money|home)$/) || [])[1] || null;
    if (cat) text = text.slice(0, -(cat.length + 2)).trim();
    tasks.push({ line, text, due, from, added, pri, cat, backlog: /^backlog$/i.test(section) || !due });
  });
  return tasks;
}
// what was checked off today (they stay on Home, checked, until midnight): [{ text, line (the open form) }]
export function doneToday(md, today = ymd()) {
  const out = [];
  (md || '').split('\n').forEach(l => { const m = l.match(/^\s*-\s+\[x\]\s+(.*)\s+\(done (\d{4}-\d{2}-\d{2})\)\s*$/i);
    if (m && m[2] === today) { const t = parseTasks(`- [ ] ${m[1]}`)[0]; if (t) out.push({ ...t, line: `- [ ] ${m[1]}` }); } });
  return out;
}
// check off: move the line to "## Done" as "- [x] text (done YYYY-MM-DD)"
export function completeTask(md, line) {
  const lines = md.split('\n'), i = lines.indexOf(line);
  if (i === -1) return md;
  lines.splice(i, 1);
  const doneLine = `- [x] ${line.replace(/^\s*[-*]\s+\[ \]\s+/, '')} (done ${ymd()})`;
  const d = lines.findIndex(l => /^##\s+Done\s*$/i.test(l));
  if (d === -1) lines.push('', '## Done', doneLine); else lines.splice(d + 1, 0, doneLine);
  return lines.join('\n');
}
// a to-do written out as a tasks.md line (the format in CLAUDE.md)
export const composeTask = ({ text, pri, cat, from, due, added }) =>
  `- [ ] ${pri ? '!'.repeat(pri) + ' ' : ''}${text.replace(/\s+/g, ' ').trim()}${cat ? ' #' + cat : ''}` +
  (due ? `${from ? ` — from ${from}` : ''} — due ${due}` : ` — added ${added || ymd()}`);
// put a line at the top of a section (after the section's note, if it has one); a missing section goes before Done
function insertIn(lines, section, line) {
  const h = lines.findIndex(l => new RegExp(`^##\\s+${section}\\s*$`, 'i').test(l));
  let at = h === -1 ? lines.findIndex(l => /^##\s+Done\s*$/i.test(l)) : h + 1;
  if (at === -1) at = lines.length;
  if (h === -1) { lines.splice(at, 0, `## ${section}`, line, ''); return; }
  while (/^\s*<!--/.test(lines[at] || '')) { while (at < lines.length && !/-->/.test(lines[at])) at++; at++; }
  lines.splice(at, 0, line);
}
// a new to-do, at the top of its section
export function addTask(md, line, section) { const lines = (md || '').split('\n'); insertIn(lines, section, line); return lines.join('\n'); }
// edit a to-do: swap its line for a new one (moved to the right section), or remove it (newLine null)
export function replaceTask(md, line, newLine, section) {
  const lines = md.split('\n'), i = lines.indexOf(line);
  if (i === -1) return md;
  lines.splice(i, 1);
  if (newLine) insertIn(lines, section, newLine);
  return lines.join('\n');
}
// un-check (same day): put the line back where it belongs
export function uncompleteTask(md, line) {
  const lines = md.split('\n'), body = line.replace(/^\s*[-*]\s+\[ \]\s+/, '');
  const i = lines.findIndex(l => l.startsWith(`- [x] ${body} (done `));
  if (i === -1) return md;
  lines.splice(i, 1);
  const backlog = /\badded\s+\d{4}/.test(line) || !/\d{4}-\d{2}-\d{2}/.test(line);
  const h = lines.findIndex(l => backlog ? /^##\s+Backlog\s*$/i.test(l) : /^##\s+This week\s*$/i.test(l));
  let at = h === -1 ? lines.findIndex(l => /^##\s+Done\s*$/i.test(l)) : h + 1;
  if (at === -1) at = lines.length;
  while (h !== -1 && /^\s*<!--/.test(lines[at] || '')) { while (at < lines.length && !/-->/.test(lines[at])) at++; at++; }   // after the section's note
  lines.splice(at, 0, line);
  return lines.join('\n');
}
