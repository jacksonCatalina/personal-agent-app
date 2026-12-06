// Personal Agent phone app. Holds no personal data itself: everything is read from and
// written to your private GitHub repo with a token stored only on this device.

const $ = (s) => document.querySelector(s);
const CFG_KEY = 'pa-cfg';
const AREAS = [
  ['Email', 'email/digest.md'],
  ['Congregation', 'areas/congregation.md'],
  ['Schedule', 'areas/schedule.md'],
  ['Money', 'areas/money.md'],
  ['Health', 'areas/health.md'],
  ['Home', 'areas/home.md'],
  ['Profile', 'profile.md'],
  ['Theocratic list', 'lists/theocratic-responsibilities.md'],
  ['All tasks', 'tasks.md'],
];

// ---------- config ----------
const getCfg = () => { try { return JSON.parse(localStorage.getItem(CFG_KEY)); } catch { return null; } };
const setCfg = (c) => localStorage.setItem(CFG_KEY, JSON.stringify(c));

// ---------- dates ----------
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hm = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
const prettyDate = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
};

// ---------- GitHub contents API ----------
const b64decode = (b) => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, '')), (c) => c.charCodeAt(0)));
const b64encode = (s) => { let bin = ''; new TextEncoder().encode(s).forEach((x) => (bin += String.fromCharCode(x))); return btoa(bin); };

async function gh(path, opts = {}) {
  const c = getCfg();
  if (!c || !c.token) throw new Error('Not set up yet. Open Settings.');
  const url = `https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/${path.split('/').map(encodeURIComponent).join('/')}`;
  const r = await fetch(url, {
    ...opts,
    cache: 'no-store',
    headers: { Authorization: `Bearer ${c.token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
  });
  if (!r.ok) {
    const body = await r.json().catch(() => ({}));
    const err = new Error(r.status === 401 ? 'Token rejected. Check Settings.' : r.status === 404 ? `Not found: ${path}` : `${r.status} ${body.message || ''}`);
    err.status = r.status;
    throw err;
  }
  return r.json();
}

async function readFile(path) {
  const j = await gh(path);
  return { text: b64decode(j.content).replace(/\r\n/g, '\n'), sha: j.sha };
}

// Read-modify-write with one retry if the file changed underneath us.
async function updateFile(path, transform, message) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const { text, sha } = await readFile(path);
    const next = transform(text);
    if (next === text) return;
    try {
      await gh(path, { method: 'PUT', body: JSON.stringify({ message, content: b64encode(next), sha }) });
      return;
    } catch (e) {
      if (attempt === 0 && (e.status === 409 || e.status === 422)) continue;
      throw e;
    }
  }
}

// ---------- markdown (small, safe subset) ----------
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inline = (s) => esc(s)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
  .replace(/(^|[\s(])_([^_]+)_(?=[\s.,)!?]|$)/g, '$1<i>$2</i>')
  .replace(/(^|[\s(])\*([^*]+)\*(?=[\s.,)!?]|$)/g, '$1<i>$2</i>');

function renderMd(md) {
  const lines = md.replace(/<!--[\s\S]*?-->/g, '').split('\n');
  let html = '', inList = false, table = null;
  const closeList = () => { if (inList) { html += '</ul>'; inList = false; } };
  const closeTable = () => {
    if (!table) return;
    const [head, ...rows] = table;
    const keep = rows.filter((r) => r.some((c) => c));
    html += '<table><thead><tr>' + head.map((c) => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>' +
      (keep.length ? keep.map((r) => '<tr>' + r.map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>').join('')
        : `<tr><td colspan="${head.length}" class="hint">Nothing yet</td></tr>`) + '</tbody></table>';
    table = null;
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (/^\s*\|/.test(line)) {
      closeList();
      const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue;
      (table ||= []).push(cells);
      continue;
    }
    closeTable();
    let m;
    if ((m = line.match(/^(#{1,3})\s+(.*)/))) { closeList(); const n = m[1].length; html += `<h${n}>${inline(m[2])}</h${n}>`; }
    else if ((m = line.match(/^\s*[-*]\s+\[( |x|X)\]\s+(.*)/))) { if (!inList) { html += '<ul>'; inList = true; } html += `<li class="check">${m[1] === ' ' ? '&#x2610;' : '&#x2611;'} ${inline(m[2])}</li>`; }
    else if ((m = line.match(/^\s*(?:[-*]|\d+\.)\s+(.*)/))) { if (!inList) { html += '<ul>'; inList = true; } html += `<li>${inline(m[1])}</li>`; }
    else if ((m = line.match(/^\s*>\s?(.*)/))) { closeList(); html += `<blockquote>${inline(m[1])}</blockquote>`; }
    else if (line.trim() === '') { closeList(); }
    else { closeList(); html += `<p>${inline(line)}</p>`; }
  }
  closeList(); closeTable();
  return html;
}

// ---------- tasks ----------
function parseTasks(md) {
  const tasks = [];
  let section = '';
  md.split('\n').forEach((line) => {
    const h = line.match(/^##\s+(.*)/);
    if (h) { section = h[1].trim(); return; }
    const t = line.match(/^\s*[-*]\s+\[ \]\s+(.*)$/);
    if (t && !/^done$/i.test(section)) {
      // "— from YYYY-MM-DD" hides a task until that day; "due YYYY-MM-DD" (or the first other date) is its due date
      const from = (t[1].match(/\bfrom\s+(\d{4}-\d{2}-\d{2})\b/i) || [])[1] || null;
      const rest = t[1].replace(/\s*[—–-]?\s*from\s+\d{4}-\d{2}-\d{2}/i, '');
      const due = (rest.match(/\b(\d{4}-\d{2}-\d{2})\b/) || [])[1] || null;
      // "!!" at the start = important + urgent, "!" = important
      const pri = (rest.match(/^(!{1,2})\s/) || [])[1]?.length || 0;
      tasks.push({ line, text: rest.replace(/^!{1,2}\s+/, ''), due, from, pri, section });
    }
  });
  return tasks;
}

function completeTask(md, line) {
  const lines = md.split('\n');
  const i = lines.indexOf(line);
  if (i === -1) return md; // already changed elsewhere
  const text = line.replace(/^\s*[-*]\s+\[ \]\s+/, '');
  lines.splice(i, 1);
  const doneLine = `- [x] ${text} (done ${ymd()})`;
  const d = lines.findIndex((l) => /^##\s+Done\s*$/i.test(l));
  if (d === -1) lines.push('', '## Done', doneLine);
  else lines.splice(d + 1, 0, doneLine);
  return lines.join('\n');
}

let tasksCache = null;

async function loadToday() {
  const status = $('#today-status'), list = $('#today-list');
  status.className = 'status'; status.textContent = 'Loading…';
  try {
    const { text } = await readFile('tasks.md');
    tasksCache = text;
    const today = ymd(), week = addDays(7);
    const groups = { Overdue: [], 'Next 7 days': [], Later: [], 'No date': [] };
    for (const t of parseTasks(text)) {
      if (t.from && t.from > today) continue; // not time to start it yet
      if (!t.due) groups['No date'].push(t);
      else if (t.due < today) groups.Overdue.push(t);
      else if (t.due <= week) groups['Next 7 days'].push(t);
      else groups.Later.push(t);
    }
    Object.values(groups).forEach((g) => g.sort((a, b) => (a.due || '').localeCompare(b.due || '')));
    list.innerHTML = '';
    let total = 0;
    for (const [name, items] of Object.entries(groups)) {
      if (!items.length) continue;
      total += items.length;
      const h = document.createElement('h2'); h.textContent = `${name} · ${items.length}`; list.append(h);
      const box = document.createElement('div'); box.className = 'group';
      for (const t of items) box.append(taskRow(t, name === 'Overdue'));
      list.append(box);
    }
    if (!total) list.innerHTML = '<div class="group"><div class="empty">Nothing on your plate. Nice.</div></div>';
    status.textContent = `Updated ${hm()}`;
  } catch (e) { status.className = 'status err'; status.textContent = e.message; }
}

function taskRow(t, overdue) {
  const row = document.createElement('label');
  row.className = 'task' + (overdue ? ' overdue' : '') + (t.pri ? ` pri${t.pri}` : '');
  const cb = document.createElement('input'); cb.type = 'checkbox';
  const body = document.createElement('div');
  const label = t.text.replace(/\s*[—–-]?\s*(due\s*)?\d{4}-\d{2}-\d{2}\s*/i, ' ').trim();
  body.innerHTML = inline(label) + (t.due ? `<span class="due">${overdue ? 'Overdue · ' : ''}${prettyDate(t.due)}</span>` : '');
  cb.addEventListener('change', async () => {
    if (!cb.checked) return;
    row.classList.add('done'); cb.disabled = true;
    try {
      await updateFile('tasks.md', (md) => completeTask(md, t.line), `Done: ${label.slice(0, 60)} (from phone)`);
      setTimeout(() => row.remove(), 400);
    } catch (e) {
      row.classList.remove('done'); cb.checked = false; cb.disabled = false;
      $('#today-status').className = 'status err'; $('#today-status').textContent = e.message;
    }
  });
  row.append(cb, body);
  return row;
}

// ---------- capture ----------
async function loadInbox() {
  try { $('#inbox-list').innerHTML = renderMd((await readFile('inbox.md')).text.replace(/^#\s+Inbox\s*\n/, '')) || '<p class="hint">Empty</p>'; }
  catch (e) { $('#inbox-list').innerHTML = `<p class="status err">${esc(e.message)}</p>`; }
}

async function saveCapture() {
  const ta = $('#capture-text'), st = $('#capture-status'), btn = $('#capture-save');
  const text = ta.value.trim().replace(/\s*\n\s*/g, ' / ');
  if (!text) return;
  btn.disabled = true; st.className = 'status'; st.textContent = 'Saving…';
  try {
    const entry = `- ${ymd()} ${hm()} — ${text}`;
    await updateFile('inbox.md', (md) => md.replace(/\n*$/, '\n') + entry + '\n', `Capture: ${text.slice(0, 60)} (from phone)`);
    ta.value = ''; st.textContent = 'Saved to inbox ✓';
    loadInbox();
  } catch (e) { st.className = 'status err'; st.textContent = e.message; }
  finally { btn.disabled = false; }
}

// ---------- areas ----------
let currentArea = AREAS[0][1];
function buildChips() {
  const wrap = $('#area-chips'); wrap.innerHTML = '';
  for (const [name, path] of AREAS) {
    const b = document.createElement('button'); b.textContent = name;
    if (path === currentArea) b.classList.add('active');
    b.onclick = () => { currentArea = path; buildChips(); loadArea(); };
    wrap.append(b);
  }
}
async function loadArea() {
  const body = $('#area-body'); body.innerHTML = '<p class="hint">Loading…</p>';
  try { body.innerHTML = renderMd((await readFile(currentArea)).text); }
  catch (e) { body.innerHTML = `<p class="status err">${esc(e.message)}</p>`; }
}

// ---------- settings ----------
function fillSettings() {
  const c = getCfg() || {};
  $('#set-owner').value = c.owner || 'jacksonCatalina';
  $('#set-repo').value = c.repo || 'personal-agent';
  $('#set-token').value = c.token || '';
}
async function saveSettings() {
  const st = $('#set-status');
  setCfg({ owner: $('#set-owner').value.trim(), repo: $('#set-repo').value.trim(), token: $('#set-token').value.trim() });
  st.className = 'status'; st.textContent = 'Testing…';
  try { await readFile('tasks.md'); st.textContent = 'Connected ✓'; setTimeout(() => show('today'), 600); }
  catch (e) { st.className = 'status err'; st.textContent = e.message; }
}

// ---------- navigation ----------
const TITLES = { today: 'Today', capture: 'Capture', areas: 'Areas', settings: 'Settings' };
let current = 'today';
function show(view) {
  current = view;
  document.querySelectorAll('.view').forEach((v) => (v.hidden = v.id !== `view-${view}`));
  document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
  $('#title').textContent = TITLES[view];
  refresh();
}
function refresh() {
  if (current === 'today') loadToday();
  else if (current === 'capture') loadInbox();
  else if (current === 'areas') { buildChips(); loadArea(); }
  else if (current === 'settings') fillSettings();
}

document.querySelectorAll('.tabs button').forEach((b) => (b.onclick = () => show(b.dataset.view)));
$('#refresh').onclick = refresh;
$('#capture-save').onclick = saveCapture;
$('#set-save').onclick = saveSettings;
$('#set-clear').onclick = () => { localStorage.removeItem(CFG_KEY); fillSettings(); $('#set-status').textContent = 'Removed from this phone.'; };
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });

show(getCfg()?.token ? 'today' : 'settings');

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
