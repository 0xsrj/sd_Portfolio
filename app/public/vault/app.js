'use strict';
/* Vault + CMS + Visibility Agent — single-page app. Talks only to /api/*. No secrets live here. */

// ───────────────────────────────────────────── core
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = { me: null, csrf: null, cols: [], page: null, site: null, files: [], seo: null };
const TZ = 'Asia/Kolkata';

async function api(method, path, body, opts = {}) {
  const headers = {};
  if (S.csrf) headers['x-csrf'] = S.csrf;
  let b = body;
  if (opts.type) headers['content-type'] = opts.type;
  else if (body !== undefined && !(body instanceof Blob)) { headers['content-type'] = 'application/json'; b = JSON.stringify(body); }
  const r = await fetch(path, { method, headers, body: b, credentials: 'same-origin' });
  const ct = r.headers.get('content-type') || '';
  const data = ct.includes('json') ? await r.json() : await r.text();
  if (!r.ok) {
    const e = new Error((data && data.error) || `HTTP ${r.status}`); e.status = r.status; e.data = data;
    if (r.status === 401 && !path.includes('/login')) { S.me = null; if (!location.hash.startsWith('#/login')) location.hash = '#/login'; }
    throw e;
  }
  return data;
}
function toast(msg, err) { const life = err ? 6500 : 3800; const t = document.createElement('div'); t.className = 'toast' + (err ? ' err' : ''); t.style.setProperty('--life', life + 'ms'); const s = document.createElement('span'); s.textContent = msg; t.append(s); $('#toasts').append(t); setTimeout(() => t.remove(), life); }

const fail = (e) => toast(e.message || String(e), true);
function modal(html, { wide } = {}) {
  closeModal();
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal${wide ? ' wide' : ''}" role="dialog" aria-modal="true">${html}</div>`;
  bg.addEventListener('mousedown', (e) => { if (e.target === bg) closeModal(); });
  document.body.append(bg);
  const f = bg.querySelector('input:not([type=hidden]),select,textarea'); if (f) f.focus();
  return bg.firstElementChild;
}
function closeModal() { $$('.modal-bg').forEach((m) => m.remove()); }
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

const fmtDate = (iso, opts = {}) => iso ? new Date(iso).toLocaleString('en-IN', { timeZone: TZ, day: 'numeric', month: 'short', year: opts.year ? 'numeric' : undefined, hour: opts.date ? undefined : '2-digit', minute: opts.date ? undefined : '2-digit' }) : '—';
function ago(iso) { if (!iso) return '—'; const s = (Date.now() - new Date(iso)) / 1000; const f = s < 0; const a = Math.abs(s); const v = a < 60 ? `${Math.round(a)}s` : a < 3600 ? `${Math.round(a / 60)}m` : a < 86400 ? `${Math.round(a / 3600)}h` : `${Math.round(a / 86400)}d`; return f ? `in ${v}` : `${v} ago`; }
const bytes = (n) => n >= 1e9 ? (n / 1e9).toFixed(2) + ' GB' : n >= 1e6 ? (n / 1e6).toFixed(1) + ' MB' : n >= 1e3 ? (n / 1e3).toFixed(1) + ' KB' : n + ' B';
const inr = (n) => n === null || n === undefined || n === '' ? '' : '₹' + Number(n).toLocaleString('en-IN');
const isOwner = () => S.me && S.me.role === 'owner';
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (_) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* private mode */ } } };
const sevPill = (s) => `<span class="pill ${({ critical: 'red', high: 'accent', medium: 'amber', low: 'green', info: 'blue' })[s] || ''}">${esc(s)}</span>`;
const confPill = (c) => `<span class="pill ${({ Verified: 'green', 'Strongly supported': 'green', Likely: 'blue', Hypothesis: 'violet', Unknown: '' })[c] || ''}" title="Confidence label">${esc(c)}</span>`;

// ───────────────────────────────────────────── motion system
// One switch: the visitor's OS "reduce motion" setting always wins; otherwise the sidebar toggle decides.
const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
const motionOn = () => !reduceMQ.matches && store.get('motion', true);
const applyMotion = () => document.documentElement.classList.toggle('motion', motionOn());
applyMotion(); reduceMQ.addEventListener('change', applyMotion);

// The sun wheel — the same drawing as the public site (lib/wheel.js), inspired by the Konark chariot wheels.
function wheelSvg(cls = 'wheel') {
  const out = []; let d = 0; const f = (n) => Math.round(n * 100) / 100;
  const pol = (r, a) => [f(r * Math.cos((a - 90) * Math.PI / 180)), f(r * Math.sin((a - 90) * Math.PI / 180))];
  const circle = (r, c, dl) => out.push(`<circle pathLength="1" r="${r}" class="${c}" style="--d:${dl}"/>`);
  const line = (a, b, c, dl) => out.push(`<path pathLength="1" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" class="${c}" style="--d:${dl}"/>`);
  circle(3.2, 'w-axle', d++); circle(10, 'w-hub', d++);
  for (let i = 0; i < 8; i++) { const a = i * 45; const p0 = pol(10, a - 14), p1 = pol(19, a), p2 = pol(10, a + 14), c0 = pol(18, a - 16), c1 = pol(18, a + 16); out.push(`<path pathLength="1" d="M${p0[0]} ${p0[1]}Q${c0[0]} ${c0[1]} ${p1[0]} ${p1[1]}Q${c1[0]} ${c1[1]} ${p2[0]} ${p2[1]}" class="w-petal" style="--d:${d + i * 0.3}"/>`); }
  d += 3; circle(21, 'w-hub2', d++);
  for (let i = 0; i < 16; i++) { const a = i * 22.5; if (i % 2 === 0) { line(pol(21, a - 4), pol(80, a - 2), 'w-spoke', d + i * 0.25); line(pol(21, a + 4), pol(80, a + 2), 'w-spoke', d + i * 0.25); } else line(pol(21, a), pol(80, a), 'w-spoke w-minor', d + i * 0.25); }
  d += 5;
  for (let i = 0; i < 8; i++) { const [x, y] = pol(52, i * 45); out.push(`<circle pathLength="1" cx="${x}" cy="${y}" r="7.5" class="w-med" style="--d:${d + i * 0.3}"/><circle pathLength="1" cx="${x}" cy="${y}" r="3.4" class="w-med2" style="--d:${d + 1 + i * 0.3}"/>`); const [bx, by] = pol(56, i * 45 + 22.5); out.push(`<circle cx="${bx}" cy="${by}" r="1.6" class="w-dot" style="--d:${d + 2 + i * 0.3}"/>`); }
  d += 4; circle(80, 'w-rim', d++); circle(86, 'w-rim w-rim2', d++); circle(96, 'w-rim w-outer', d++);
  for (let i = 0; i < 32; i++) { const [x, y] = pol(91, i * 11.25); out.push(`<circle cx="${x}" cy="${y}" r="1.5" class="w-dot" style="--d:${d + i * 0.12}"/>`); }
  return `<svg class="${cls}" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">${out.join('')}</svg>`;
}
const markSvg = () => `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="16" cy="16" r="8.5" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".7"/>${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<line x1="${(16 + 3.5 * Math.cos(a)).toFixed(2)}" y1="${(16 + 3.5 * Math.sin(a)).toFixed(2)}" x2="${(16 + 13 * Math.cos(a)).toFixed(2)}" y2="${(16 + 13 * Math.sin(a)).toFixed(2)}" stroke="currentColor" stroke-width="1.6"/>`; }).join('')}<circle cx="16" cy="16" r="3" fill="currentColor"/></svg>`;
const motesHtml = (n) => Array.from({ length: n }, (_, i) => { const r = (k) => (Math.sin(i * 17.3 + k * 7.1) + 1) / 2; return `<span class="mote" style="--x:${Math.round(r(1) * 100)}%;--y:${Math.round(30 + r(2) * 65)}%;--s:${(2 + r(3) * 3).toFixed(1)}px;--t:${(7 + r(4) * 8).toFixed(1)}s;--dl:${(r(5) * 7).toFixed(1)}s;--dx:${Math.round((r(6) - 0.5) * 80)}px"></span>`; }).join('');

// Count numbers up from zero (only plain integers; anything else is left as written).
function countUp(root) {
  $$('[data-count]', root).forEach((el) => {
    const to = Number(el.dataset.count); if (!Number.isFinite(to) || !motionOn() || to === 0) return;
    const t0 = performance.now(); const dur = 900 + Math.min(600, to * 20);
    const step = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
// Marigold petals — a small celebration when something goes live.
function petals(x = innerWidth / 2, y = innerHeight / 3) {
  if (!motionOn()) return;
  const c = document.createElement('canvas'); c.id = 'petals'; c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio; document.body.append(c);
  const g = c.getContext('2d'); g.scale(devicePixelRatio, devicePixelRatio);
  const cols = ['#E0892B', '#F2B24C', '#FFD9A0', '#C9611F', '#FFF1D6'];
  const ps = Array.from({ length: 90 }, () => { const a = Math.random() * Math.PI * 2; const v = 4 + Math.random() * 9; return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: 4 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: cols[(Math.random() * cols.length) | 0], life: 0 }; });
  const t0 = performance.now();
  (function frame(t) {
    g.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of ps) { p.vy += 0.28; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx + Math.sin((t + p.r * 99) / 300) * 0.6; p.y += p.vy; p.rot += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.c; g.beginPath(); g.ellipse(0, 0, p.r, p.r * 0.45, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    if (t - t0 < 2600) requestAnimationFrame(frame); else c.remove();
  })(t0);
}
// After every view renders: stagger the blocks in, count numbers, place the sidebar indicator.
function enhance(main) {
  main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter');
  [...main.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 12)));
  $$('.stagger', main).forEach((g) => [...g.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 20))));
  countUp(main);
  $$('[data-ring]', main).forEach((c) => { const L = 163.4; requestAnimationFrame(() => requestAnimationFrame(() => { c.style.strokeDashoffset = (L * (1 - Number(c.dataset.ring))).toFixed(1); })); });
}
function placeIndicator() {
  const nav = $('#side nav'); const ind = $('#side .ind'); const on = $('#side a.nav.on');
  if (!nav || !ind) return;
  if (!on) { ind.style.opacity = 0; return; }
  const top = on.offsetTop;
  if (S.indTop !== undefined && motionOn()) { ind.style.transition = 'none'; ind.style.top = S.indTop + 'px'; void ind.offsetWidth; ind.style.transition = ''; }
  ind.style.top = top + 'px'; ind.style.height = on.offsetHeight + 'px'; ind.style.opacity = 1; S.indTop = top;
}
const toggleMotion = (b) => { store.set('motion', !motionOn()); applyMotion(); b.setAttribute('aria-pressed', String(motionOn())); toast(motionOn() ? 'Motion on' : 'Motion off — everything stays still'); };

// ───────────────────────────────────────────── actions (event delegation; CSP forbids inline handlers)
const A = {};
A['toggle-motion'] = (b) => toggleMotion(b);
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = A[el.dataset.act];
  if (!fn) return;
  e.preventDefault();
  Promise.resolve(fn(el, e)).catch(fail);
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  const data = Object.fromEntries(new FormData(f).entries());
  $$('input[type=checkbox]', f).forEach((c) => { if (c.name) data[c.name] = c.checked; });
  Promise.resolve(A[f.dataset.form](f, data)).catch(fail);
});
const inputHandlers = {};
document.addEventListener('input', (e) => { const el = e.target.closest('[data-bind]'); if (el && inputHandlers[el.dataset.bind]) inputHandlers[el.dataset.bind](el, e); });
document.addEventListener('change', (e) => { const el = e.target.closest('[data-change]'); if (el && A[el.dataset.change]) Promise.resolve(A[el.dataset.change](el, e)).catch(fail); });

// ───────────────────────────────────────────── router + shell
const ROUTES = [
  [/^#\/login$/, viewLogin, true], [/^#\/accept\/(\w+)$/, viewAccept, true],
  [/^#\/?$/, viewDashboard], [/^#\/how$/, viewHow],
  [/^#\/c\/(\w+)$/, viewCollection], [/^#\/r\/(\w+)$/, viewRecord], [/^#\/files$/, viewFiles],
  [/^#\/search\/(.*)$/, viewSearch], [/^#\/notifications$/, viewNotifications],
  [/^#\/cms$/, viewPages], [/^#\/cms\/page\/(\w+)$/, viewPageEditor], [/^#\/cms\/site$/, viewSite],
  [/^#\/agent$/, viewAgent], [/^#\/agent\/tasks$/, viewAgentTasks], [/^#\/agent\/data$/, viewAgentData], [/^#\/agent\/report$/, viewAgentReport],
  [/^#\/people$/, viewPeople], [/^#\/jobs$/, viewJobs], [/^#\/backups$/, viewBackups], [/^#\/activity$/, viewActivity], [/^#\/security$/, viewSecurity],
];

async function loadMe() { const m = await api('GET', '/api/me'); S.me = m.user; S.csrf = m.csrf; S.cols = m.collections; S.unread = m.unread; S.siteTitle = m.siteTitle; return m; }

async function render() {
  const h = location.hash || '#/';
  const match = ROUTES.map(([re, fn, pub]) => ({ m: h.match(re), fn, pub })).find((x) => x.m);
  if (!match) { location.hash = '#/'; return; }
  if (match.pub) { $('#app').innerHTML = ''; return match.fn($('#app'), ...match.m.slice(1)); }
  if (!S.me) { try { await loadMe(); } catch (_) { location.hash = '#/login'; return; } }
  shell(h);
  const main = $('#main');
  main.innerHTML = '<div class="skel" aria-label="Loading"><i class="h"></i><i></i><i style="width:70%"></i><i class="b"></i></div>';
  try { await match.fn(main, ...match.m.slice(1).map(decodeURIComponent)); enhance(main); } catch (e) { main.innerHTML = `<div class="card"><h2 class="s">Couldn’t load this view</h2><p class="err">${esc(e.message)}</p>${e.status === 403 || e.status === 404 ? '<p class="muted">The server enforced a permission or the item does not exist. Hidden UI is never the security control — the API is.</p>' : ''}</div>`; }
  window.scrollTo(0, 0);
  placeIndicator();
}
window.addEventListener('hashchange', render);

function shell(h) {
  const hrefs = ['#/', '#/how', ...S.cols.map((c) => '#/c/' + c.id), '#/files', '#/notifications', '#/cms', '#/cms/site', '#/agent', '#/agent/tasks', '#/agent/data', '#/agent/report', '#/people', '#/jobs', '#/backups', '#/activity', '#/security'];
  const active = hrefs.filter((x) => h === x || (x !== '#/' && h.startsWith(x + '/'))).sort((a, b) => b.length - a.length)[0] || (h.startsWith('#/r/') ? '#/c/' + ((S.colCtx && S.colCtx.col.id) || '') : '#/');
  const nav = (href, icon, label, extra = '') => `<a class="nav${href === active ? ' on' : ''}" href="${href}"><span class="i">${icon}</span>${label}${extra}</a>`;
  const o = isOwner();
  $('#app').innerHTML = `<div class="shell">
  <aside class="side" id="side">
    <a class="logo" href="#/"><span class="lw">${markSvg()}</span><div><b>Vault</b><span>${esc(S.siteTitle || 'Control center')}</span></div></a><nav aria-label="Vault"><span class="ind" aria-hidden="true"></span>
    ${nav('#/', '⌂', 'Dashboard')}
    ${o ? nav('#/how', '◎', 'How it works') : ''}
    <h6>Private vault</h6>
    ${S.cols.map((c) => nav('#/c/' + c.id, esc(c.icon), esc(c.name), c.scope === 'partial' ? '<span class="n" title="Only some records shared with you">part</span>' : '')).join('')}
    ${nav('#/files', '▢', 'Files')}
    ${nav('#/notifications', '✉', 'Notifications', S.unread ? `<span class="n">${S.unread}</span>` : '')}
    ${o ? `<h6>Website CMS</h6>${nav('#/cms', '▤', 'Pages')}${nav('#/cms/site', '◑', 'Theme & navigation')}<a class="nav" href="/" target="_blank" rel="noopener"><span class="i">↗</span>View public site</a>
    <h6>Visibility agent</h6>${nav('#/agent', '◉', 'Audit')}${nav('#/agent/tasks', '☑', 'Tasks & approvals')}${nav('#/agent/data', '∿', 'Search data')}${nav('#/agent/report', '≡', 'Report')}
    <h6>System</h6>${nav('#/people', '☺', 'Sharing & people')}${nav('#/jobs', '⏱', 'Automations')}${nav('#/backups', '⛁', 'Backups & export')}${nav('#/activity', '☰', 'Activity log')}${nav('#/security', '⛨', 'Security tests')}` : ''}
    </nav><div class="who"><b>${esc(S.me.name)}</b>${esc(S.me.email)} · ${esc(S.me.role)}<div><button class="motion-toggle" data-act="toggle-motion" aria-pressed="${motionOn()}"><i></i>Motion</button></div><div style="margin-top:10px"><a href="#" data-act="logout">Sign out</a></div></div>
  </aside>
  <div class="main">
    <div class="top">
      <button class="btn ghost menu-btn" data-act="menu" aria-label="Menu">☰</button>
      <form class="search" data-form="search"><input name="q" placeholder="Search everything you can access…" aria-label="Search" value="${esc(decodeURIComponent((h.match(/^#\/search\/(.*)$/) || [])[1] || ''))}"></form>
      <span class="sp"></span>
      ${o ? '' : `<span class="pill hide-sm ${S.me.role === 'editor' ? 'blue' : 'violet'}">${esc(S.me.role)} · limited access</span>`}
      <a class="btn sm ghost hide-sm" href="#/notifications">Notifications${S.unread ? ` <span class="pill accent">${S.unread}</span>` : ''}</a> <a class="btn sm hide-sm" href="/" target="_blank" rel="noopener">View site ↗</a>
    </div>
    <div class="content" id="main"></div>
  </div></div>`;
}
A.menu = () => $('#side').classList.toggle('open');
A.search = (f, d) => { if (d.q.trim().length >= 2) location.hash = '#/search/' + encodeURIComponent(d.q.trim()); };
A.logout = async () => { await api('POST', '/api/logout', {}); S.me = null; S.csrf = null; location.hash = '#/login'; };

// ───────────────────────────────────────────── login & invitations
function viewLogin(el) {
  el.innerHTML = `<div class="login">
  <div class="art"><div class="glow"></div><div class="ws"><div class="wturn">${wheelSvg('wheel draw')}</div></div>${motesHtml(14)}<div>
    <p style="font-size:14px;margin:0 0 18px;opacity:.8">Local prototype · surajdhal.com</p>
    <h1>One domain. One private control center.</h1>
    <p>Your public website, a private vault for documents and records, and the CMS that connects them — without letting private data leak into public pages.</p>
    <div class="layers">
      <div><b>Public website</b> · server-rendered from published snapshots only</div>
      <div><b>Private vault</b> · collections, files, tasks, contacts — default deny</div>
      <div><b>CMS + Visibility agent</b> · drafts, approvals, publishing, SEO/AEO/GEO</div>
    </div></div>
    <p class="small">Nothing here leaves your computer. Data lives in <code>./data</code>.</p>
  </div>
  <div class="form"><div class="box">
    <h1 class="t">Sign in to the vault</h1><p class="sub">Use a demo account to see what each role can and cannot do.</p>
    <form data-form="login">
      <label class="f"><span>Email</span><input class="in" name="email" type="email" autocomplete="username" required></label>
      <label class="f"><span>Password</span><input class="in" name="password" type="password" autocomplete="current-password" required></label>
      <button class="btn primary" style="width:100%;justify-content:center;padding:10px">Sign in</button>
    </form>
    <div class="demo">
      <button data-act="demo" data-e="owner@vault.local" data-p="owner-demo"><b>Owner</b> — Suraj · full control</button>
      <button data-act="demo" data-e="editor@vault.local" data-p="editor-demo"><b>Editor</b> — Asha · can edit Projects, denied one record</button>
      <button data-act="demo" data-e="viewer@vault.local" data-p="viewer-demo"><b>Viewer</b> — Ravi · sees one task and one file</button>
    </div>
    <p class="small muted" style="margin-top:18px"><a href="/">Back to the public website</a></p>
  </div></div></div>`;
}
A.demo = (b) => { $('input[name=email]').value = b.dataset.e; $('input[name=password]').value = b.dataset.p; $('form[data-form=login]').requestSubmit(); };
A.login = async (f, d) => { const r = await api('POST', '/api/login', d); S.me = r.user; S.csrf = r.csrf; await loadMe(); location.hash = '#/'; };
function viewAccept(el, token) {
  el.innerHTML = `<div class="login"><div class="art"><div class="glow"></div><div class="ws"><div class="wturn">${wheelSvg('wheel draw')}</div></div>${motesHtml(10)}<div><h1>You were invited.</h1><p>The owner shared specific collections, records or files with you. You will see only those — nothing else in the vault.</p></div></div>
  <div class="form"><div class="box"><h1 class="t">Accept invitation</h1><p class="sub">Single-use link · expires 72 hours after it was created.</p>
  <form data-form="accept"><input type="hidden" name="token" value="${esc(token)}">
  <label class="f"><span>Your name</span><input class="in" name="name" required></label>
  <label class="f"><span>Choose a password <small>(10+ characters)</small></span><input class="in" name="password" type="password" minlength="10" required></label>
  <button class="btn primary">Create account</button></form></div></div></div>`;
}
A.accept = async (f, d) => { await api('POST', '/api/invitations/accept', d); toast('Account created — sign in now'); location.hash = '#/login'; };

// ───────────────────────────────────────────── dashboard
async function viewDashboard(el) {
  const d = await api('GET', '/api/dashboard');
  const o = isOwner();
  const pct = Math.max(0.2, (d.storage.used / d.storage.quota) * 100);
  const hour = Number(new Date().toLocaleString('en-IN', { timeZone: TZ, hour: 'numeric', hour12: false }));
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: TZ }));
  const mins = now.getHours() * 60 + now.getMinutes();
  const day = Math.min(1, Math.max(0, (mins - 360) / 720)); // 6 am → 6 pm in Bhubaneswar
  const night = mins < 360 || mins > 1080;
  const arcPt = (k) => { const a = Math.PI * (1 - k); return [180 + 150 * Math.cos(a), 130 - 110 * Math.sin(a)]; };
  const nk = ((mins - 1080 + 1440) % 1440) / 720; // 6 pm → 6 am for the moon
  const [sx, sy] = arcPt(night ? Math.min(1, Math.max(0, nk)) : day);
  el.innerHTML = `
  <section class="daybar${night ? ' night' : ''}">
    <svg class="arc" viewBox="0 0 360 150" aria-hidden="true"><path d="M30 130 A150 110 0 0 1 330 130"/><path class="hz" d="M10 130H350"/><circle class="sundot" r="${night ? 6 : 9}" cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}"${night ? ' style="fill:#E8E4FF"' : ''}/><text x="18" y="146">${night ? '6 pm' : '6 am'}</text><text x="316" y="146">${night ? '6 am' : '6 pm'}</text></svg>
    <h1 class="t">${hour < 5 ? 'Still up' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'}, ${esc(S.me.name.split(' ')[0])}</h1>
    <p>${o ? 'Everything private stays here. Only what you publish reaches the website.' : 'You can see only what the owner explicitly shared with you.'}</p>
  </section>
  ${o ? `<div class="grid g4" style="margin-bottom:16px">
    <div class="tile" style="display:flex;gap:14px;align-items:center"><svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><circle class="bgc" cx="32" cy="32" r="26"/><circle class="fgc" cx="32" cy="32" r="26" stroke-dasharray="163.4" stroke-dashoffset="163.4" data-ring="${Math.max(0.02, pct / 100)}"/></svg><div><div class="k">Storage</div><div class="v" style="font-size:22px">${bytes(d.storage.used)}</div><div class="d">of the 100 GB plan</div></div></div>
    <div class="tile"><div class="k">Website</div><div class="v" data-count="${d.drafts.length}">${d.drafts.length}</div><div class="d">page${d.drafts.length === 1 ? '' : 's'} with unpublished drafts</div></div>
    <div class="tile"><div class="k">Visibility</div><div class="v"${d.visibility ? ` data-count="${d.visibility.open}"` : ''}>${d.visibility ? d.visibility.open : '—'}</div><div class="d">${d.visibility ? `${d.visibility.critical} critical · audited ${ago(d.visibility.at)}` : 'Run your first audit'}</div></div>
    <div class="tile"><div class="k">Last backup</div><div class="v" style="font-size:20px;padding:5px 0">${d.backup ? ago(d.backup.at) : 'never'}</div><div class="d">${d.jobs.failed ? `<span class="err">${d.jobs.failed} failed job(s)</span>` : 'No failed jobs'} · next: ${d.jobs.next ? esc(d.jobs.next.name.slice(0, 26)) + ' ' + ago(d.jobs.next.runAt) : '—'}</div></div>
  </div>` : ''}
  <div class="grid g2">
    <div class="card"><h2 class="s">Upcoming tasks</h2>${d.tasks.length ? `<table class="tbl"><tbody>${d.tasks.map((t) => `<tr><td><a href="#/r/${t.id}">${esc(t.values.f_t_title)}</a> ${t.values.f_t_flag ? `<span class="pill ${t.values.f_t_flag === 'Overdue' ? 'red' : 'amber'}">${esc(t.values.f_t_flag)}</span>` : ''}</td><td class="muted">${esc(t.values.f_t_due || '')}</td><td>${esc(t.values.f_t_status || '')}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">Nothing due.</p>'}</div>
    <div class="card"><h2 class="s">Recently modified</h2>${d.recent.length ? `<table class="tbl"><tbody>${d.recent.map((r) => `<tr><td><a href="#/r/${r.id}">${esc(r.title)}</a></td><td class="muted">${esc(r.collection)}</td><td class="muted small">${ago(r.updatedAt)}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">Nothing shared with you yet.</p>'}</div>
    ${o ? `<div class="card"><h2 class="s">Website drafts <a class="btn sm ghost" href="#/cms" style="margin-left:auto">Open CMS →</a></h2>${d.drafts.length ? d.drafts.map((p) => `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line2)"><a href="#/cms/page/${p.id}">${esc(p.title)}</a><span class="sp" style="flex:1"></span>${p.pendingChanges ? '<span class="pill amber">changes pending</span>' : `<span class="pill">${esc(p.status)}</span>`}</div>`).join('') : '<p class="muted">Everything is published.</p>'}</div>
    <div class="card"><h2 class="s">Visibility — top findings <a class="btn sm ghost" href="#/agent" style="margin-left:auto">Audit →</a></h2>${d.visibility ? d.visibility.top.map((f) => `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line2)">${sevPill(f.severity)} <span>${esc(f.title)}</span> <span class="muted small">${esc(f.url)}</span></div>`).join('') : '<p class="muted">No audit yet. <a href="#/agent">Run one</a>.</p>'}</div>
    <div class="card"><h2 class="s">Recent activity <a class="btn sm ghost" href="#/activity" style="margin-left:auto">All →</a></h2>${d.activity.map((a) => `<div class="small" style="padding:4px 0;border-bottom:1px solid var(--line2)"><span class="mono">${esc(a.action)}</span> · ${esc(a.target)} <span class="muted">· ${ago(a.at)}</span> ${a.outcome !== 'ok' ? `<span class="pill red">${esc(a.outcome)}</span>` : ''}</div>`).join('')}</div>` : ''}
    <div class="card"><h2 class="s">Recent files</h2>${d.files.length ? d.files.map((f) => `<div class="row" style="padding:5px 0;border-bottom:1px solid var(--line2)"><span>${esc(f.name)}</span><span class="muted small">${bytes(f.size)}</span>${f.public ? '<span class="pill green">public media</span>' : '<span class="pill">private</span>'}</div>`).join('') : '<p class="muted">No files shared with you.</p>'}</div>
  </div>`;
}

// ───────────────────────────────────────────── how it works
async function viewHow(el) {
  const s = await api('GET', '/api/system');
  const c = s.counts;
  const box = (x, y, w, h, fill, stroke, title, lines = [], href) => `<a href="${href || '#/how'}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/><text x="${x + 14}" y="${y + 24}" font-size="14" font-weight="650" fill="#1c1a15">${title}</text>${lines.map((l, i) => `<text x="${x + 14}" y="${y + 44 + i * 17}" font-size="11.5" fill="#5b5446">${l}</text>`).join('')}</a>`;
  const arrow = (x1, y1, x2, y2, label, color = '#8d8576', dash) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="1.6" marker-end="url(#ah)"${dash ? ' stroke-dasharray="5 4"' : ''}/>${label ? `<text x="${(x1 + x2) / 2 + 6}" y="${(y1 + y2) / 2 - 4}" font-size="11" fill="${color}">${label}</text>` : ''}`;
  el.innerHTML = `
  <h1 class="t">How the system works</h1>
  <p class="sub">Three experiences on one domain, separated by one rule: <b>nothing becomes public because it exists in the vault.</b> Every box below is a working part of this prototype — click one to open it.</p>
  <div class="card" style="padding:10px 12px">
  <svg class="diagram" viewBox="0 0 1000 640" role="img" aria-label="Architecture diagram" font-family="Atkinson Hyperlegible,ui-sans-serif,system-ui,sans-serif">
    <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#8d8576"/></marker></defs>
    <text x="20" y="28" font-size="11" letter-spacing="2" fill="#8d8576">PUBLIC INTERNET</text>
    ${box(20, 40, 210, 70, '#fff', '#c9c0ae', 'Visitors', ['Recruiters, clients, peers'])}
    ${box(250, 40, 230, 70, '#fff', '#c9c0ae', 'Search & answer engines', ['Google, Bing, AI search', 'crawl → index → cite'])}
    ${box(560, 40, 420, 120, '#e1efe6', '#2d6a4a', 'Public website  /', ['Server-rendered HTML · sitemap.xml · robots.txt · JSON-LD', `${c.publishedPages} published pages · ${c.publicFiles} public media files`, 'Reads ONLY the publication projection ↓', 'No vault routes, no private fields, drafts 404'], '/')}
    <polyline points="125,110 125,132 556,132" fill="none" stroke="#8d8576" stroke-width="1.6" marker-end="url(#ah)"/>${arrow(480, 75, 556, 75, '')}<text x="300" y="148" font-size="11" fill="#8d8576">HTTP GET — HTML, sitemap, robots, JSON-LD</text>
    ${box(560, 190, 360, 74, '#fff8e6', '#9a6200', 'Publication projection', [`Published snapshots + ${c.publishableFields} publishable fields`, `${c.privateFields} private fields can never pass through`])}
    ${arrow(740, 190, 740, 164, '')}
    <rect x="20" y="300" width="960" height="190" rx="10" fill="#f7f3eb" stroke="#d8cfbe" stroke-dasharray="6 5"/>
    <text x="36" y="322" font-size="11" letter-spacing="2" fill="#8d8576">APPLICATION · AUTHENTICATED · /vault  (noindex)</text>
    ${box(36, 335, 300, 110, '#f7e6dc', '#b4441b', 'Private vault', [`${c.collections} collections · ${c.records} records · ${c.files} files`, 'Typed fields, relations, rollups, formulas', 'Tasks, contacts, academic records, media', 'Search filtered by permission first'], '#/c/col_projects')}
    ${box(350, 335, 300, 110, '#f7e6dc', '#b4441b', 'Website CMS', [`${c.pages} pages · block builder · theme`, 'Draft → validate → preview → publish', 'Every publish = immutable version', 'Rollback = copy version into draft'], '#/cms')}
    ${box(664, 335, 300, 110, '#ece6f7', '#5b4596', 'Visibility agent (SEO·AEO·GEO)', [`${c.audits} audits run · crawls the public site`, 'Findings → tasks → owner approval', 'May write CMS drafts only, never publish', 'Validate live HTML → measure'], '#/agent')}
        ${arrow(560, 335, 680, 268, '', '#b4441b')}<text x='692' y='320' font-size='11' fill='#b4441b'>publish (owner only)</text>
    ${arrow(950, 335, 950, 164, '', '#5b4596', true)}<text x='932' y='290' font-size='11' fill='#5b4596' transform='rotate(-90 932 290)'>audit crawl</text>
    <rect x="36" y="455" width="928" height="26" rx="5" fill="#1c1a15"/>
    <text x="50" y="472" font-size="12" fill="#efe8da">Authentication + server-side authorization on every request · default deny · ${c.users} users · ${c.grants} active grants · CSRF · rate limits · signed short-lived file links</text>
    <text x="20" y="520" font-size="11" letter-spacing="2" fill="#8d8576">DATA & INFRASTRUCTURE</text>
    ${box(20, 530, 186, 96, '#e2ecf6', '#2c5a87', 'Database', ['data/db.json (prototype)', '→ managed PostgreSQL', 'records, pages, grants, jobs'])}
    ${box(218, 530, 186, 96, '#e2ecf6', '#2c5a87', 'Private object store', ['data/files/<random key>', '→ Cloudflare R2 (candidate)', 'never publicly addressable'], '#/files')}
    ${box(416, 530, 186, 96, '#e2ecf6', '#2c5a87', 'Scheduler + workers', [`${c.jobs} active jobs, 5s tick`, 'jobs persisted in DB', 'idempotent, retry, history'], '#/jobs')}
    ${box(614, 530, 186, 96, '#e2ecf6', '#2c5a87', 'Backups (30 days)', [`${c.backups} snapshots`, 'content-addressed blobs', 'verify + restore tested'], '#/backups')}
    ${box(812, 530, 168, 96, '#e2ecf6', '#2c5a87', 'Email', ['data/outbox.log', '→ Resend or similar', 'in-app is source of truth'], '#/jobs')}
    ${arrow(310, 490, 310, 526, '')}${arrow(509, 490, 509, 526, '')}${arrow(707, 490, 707, 526, '')}
      ${[['M125 110V132H556', 0, ''], ['M480 75H556', 0.8, ''], ['M740 190V164', 0.4, 'g'], ['M560 335L680 268', 0.2, ''], ['M950 335V164', 1.1, 'v'], ['M310 490V526', 0.5, ''], ['M509 490V526', 1.3, ''], ['M707 490V526', 0.9, '']].map(([d, b, c]) => `<circle r="4.5" class="pk ${c}" opacity="0"><set attributeName="opacity" to="1" begin="${b}s"/><animateMotion dur="2.6s" begin="${b}s" repeatCount="indefinite" path="${d}" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".6 0 .3 1"/></circle>`).join('')}
</svg>
  <div class="layer-legend" style="padding:4px 6px 4px"><span><i style="background:#2d6a4a"></i>Public</span><span><i style="background:#9a6200"></i>Boundary</span><span><i style="background:#b4441b"></i>Private (owner)</span><span><i style="background:#5b4596"></i>Agent</span><span><i style="background:#2c5a87"></i>Infrastructure</span></div>
  </div>

  <div class="grid g2" style="margin-top:18px">
    <div class="card"><h2 class="s">The publication projection, live</h2>
      <p class="small muted">The same DrushtiSathi record, as stored in the vault (left) and as the public site is allowed to see it (right). 🔒 fields never leave the server.</p>
      <div class="grid g2" style="gap:10px"><pre class="code">${esc(JSON.stringify(s.projection.private, null, 1))}</pre><pre class="code" style="background:#173226">${esc(JSON.stringify(s.projection.public, null, 1))}</pre></div>
      <p class="small" style="margin-top:8px">Public endpoint: <a href="/api/public/projects" target="_blank">/api/public/projects</a></p>
    </div>
    <div class="card"><h2 class="s">Permission policy (deterministic)</h2><ol class="small" style="padding-left:18px;margin:0">${s.policy.map((p) => `<li style="margin:4px 0">${esc(p)}</li>`).join('')}</ol>
      <p class="small" style="margin-top:10px">Try it: <a href="#/people">Sharing → Permission inspector</a>, or sign out and sign in as the editor or viewer.</p></div>
  </div>

  <h2 class="s" style="margin-top:26px">Follow the main flows</h2>
  <div class="grid g3">
    ${[
      ['1 · A visitor opens a page', ['Router looks up a page whose <b>published snapshot</b> has that slug — drafts are invisible.', 'Renderer builds HTML from blocks, theme and the projection; JSON-LD, canonical and OG tags are generated.', 'Images come from <code>/media/…</code> only if the file was explicitly made public.'], '/', 'Open the site'],
      ['2 · You publish a change', ['Edit blocks in the CMS → autosaved as a <b>draft</b>.', 'Validation blocks private images, private values, unsafe links, reserved paths.', 'Preview (owner-only, noindex) → Publish creates an immutable version → sitemap & nav update.'], '#/cms', 'Open CMS'],
      ['3 · A collaborator asks for data', ['Session cookie → user. Every API call resolves an effective permission.', 'Record/file grant beats collection grant; deny beats allow; role caps level.', 'Not allowed → 404 (no existence leak). Relations to hidden records show “restricted”.'], '#/people', 'Inspect permissions'],
      ['4 · The agent finds an issue', ['Crawls robots, sitemap and every published page over HTTP.', 'Records evidence + confidence, scores impact×confidence×urgency÷effort.', 'Proposes the smallest change → you approve → it writes a CMS draft → you publish → it validates the live HTML.'], '#/agent', 'Open audit'],
      ['5 · A reminder is due', ['Setting “Remind at” on a task writes a job row in the database.', 'The scheduler ticks every 5 s, runs due jobs with an idempotency key.', 'Failures retry with backoff; nothing is sent twice; history is kept.'], '#/jobs', 'Open automations'],
      ['6 · Something goes wrong', ['Daily snapshot of the DB + manifest of every file hash.', 'Blobs are stored by hash, so unchanged files are never copied twice.', 'Verify re-hashes everything; restore takes a safety snapshot first.'], '#/backups', 'Open backups'],
    ].map(([t, steps, href, cta]) => `<div class="card"><h3>${t}</h3><ol class="small" style="padding-left:18px;margin:6px 0 10px">${steps.map((x) => `<li style="margin:4px 0">${x}</li>`).join('')}</ol><a class="btn sm" href="${href}"${href === '/' ? ' target="_blank"' : ''}>${cta} →</a></div>`).join('')}
  </div>

  <h2 class="s" style="margin-top:26px">Prototype → production</h2>
  <div class="card tight"><table class="tbl"><thead><tr><th>Part</th><th>In this prototype</th><th>Production candidate (PRD §12, open decisions)</th></tr></thead><tbody>
    ${[['App runtime', 'Node http server, zero dependencies', 'TypeScript app (e.g. Next.js) on Cloudflare Workers — O-01'], ['Database', 'JSON file, atomic writes', 'Managed PostgreSQL with row-level security — O-02'], ['Auth', 'scrypt passwords, HttpOnly session cookie, CSRF token', 'Managed auth provider + MFA for owner — O-03, O-13'], ['Files', 'data/files with random keys, signed 5-minute links', 'Private R2 bucket, presigned URLs, multipart upload — O-04, O-12'], ['Scheduler', 'In-process 5 s tick, jobs in DB', 'Cron trigger + queue + workers; DB stays source of truth — O-07'], ['Email', 'outbox.log (simulated, can fail on purpose)', 'Resend or similar, delivery status recorded'], ['Backups', 'Local snapshots + content-addressed blobs, 30-day prune', 'Separate account/provider, write-only creds, encryption — O-05, O-14'], ['Visibility agent', 'Rule-based checks, deterministic proposals', 'Same gates + LLM drafting, Search Console & Bing APIs'], ['Search data', 'Import a Search Console CSV export', 'Search Console API (read-only scope)']].map((r) => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td class="muted">${r[2]}</td></tr>`).join('')}
  </tbody></table></div>`;
}

// ───────────────────────────────────────────── collections (table view)
const EDITABLE = ['text', 'longtext', 'number', 'currency', 'date', 'datetime', 'select', 'url', 'email', 'phone'];
function fmtVal(f, v, rec) {
  if (v && typeof v === 'object' && v.error) return `<span class="err" title="${esc(v.error)}">#ERR</span>`;
  if (v === null || v === undefined || v === '') return f.type === 'relation' && rec.rel[f.id] && rec.rel[f.id].length ? relHtml(rec.rel[f.id]) : '<span class="muted">—</span>';
  switch (f.type) {
    case 'boolean': return v ? '✓' : '—';
    case 'select': return `<span class="pill">${esc(v)}</span>`;
    case 'multiselect': return (v || []).map((x) => `<span class="pill">${esc(x)}</span>`).join(' ');
    case 'currency': return inr(v);
    case 'datetime': return esc(fmtDate(v));
    case 'url': return `<a href="${esc(v)}" target="_blank" rel="noopener">${esc(v.replace(/^https?:\/\//, ''))}</a>`;
    case 'longtext': return esc(String(v).slice(0, 70)) + (String(v).length > 70 ? '…' : '');
    case 'relation': return relHtml(rec.rel[f.id] || []);
    case 'file': { const r = rec.rel[f.id]; return r ? (r.restricted ? '<span class="lock">🔒 restricted</span>' : `📎 ${esc(r.name)}${r.public ? ' <span class="pill green">public</span>' : ''}`) : ''; }
    case 'formula': return v === '' ? '' : (v === true ? 'true' : v === false ? 'false' : `<span class="pill ${v === 'Overdue' ? 'red' : v === 'Focus' ? 'amber' : ''}">${esc(v)}</span>`);
    default: return esc(v);
  }
}
const relHtml = (arr) => arr.map((r) => r.restricted ? '<span class="lock" title="You do not have access to this related record. Relations never grant access.">🔒 restricted</span>' : r.missing ? '<span class="muted">(deleted)</span>' : `<a href="#/r/${r.id}">${esc(r.title)}</a>`).join(', ');

async function viewCollection(el, id) {
  const cols = await api('GET', '/api/collections');
  const col = cols.find((c) => c.id === id);
  if (!col) throw Object.assign(new Error('Collection not found or not shared with you'), { status: 404 });
  const vkey = 'view:' + id;
  const view = store.get(vkey, { hidden: [], sort: null, q: '', archived: false });
  const recs = await api('GET', `/api/collections/${id}/records${view.archived ? '?archived=1' : ''}`);
  const canEdit = col.access === 'edit';
  const pubable = col.fields.some((f) => f.publishable);
  const fields = col.fields.filter((f) => !view.hidden.includes(f.id));
  let rows = recs;
  if (view.q) { const q = view.q.toLowerCase(); rows = rows.filter((r) => col.fields.some((f) => JSON.stringify(r.values[f.id] ?? '').toLowerCase().includes(q))); }
  if (view.sort) { const f = col.fields.find((x) => x.id === view.sort.f); if (f) rows = rows.slice().sort((a, b) => { const x = a.values[f.id]; const y = b.values[f.id]; const c = (typeof x === 'number' && typeof y === 'number') ? x - y : String(x ?? '').localeCompare(String(y ?? '')); return view.sort.dir === 'desc' ? -c : c; }); }
  S.colCtx = { col, recs, view, vkey };
  el.innerHTML = `
  <div class="between"><div><h1 class="t">${esc(col.icon)} ${esc(col.name)}</h1><p class="sub">${esc(col.description || '')}${col.scope === 'partial' ? ' <b>You can see only the records shared with you.</b>' : ''}</p></div>
    <div class="row">${canEdit && col.scope !== 'partial' ? '<button class="btn primary" data-act="new-record">+ New record</button>' : ''}${isOwner() ? '<button class="btn" data-act="schema">Fields & schema</button>' : ''}<a class="btn" href="/api/collections/${id}/csv">Export CSV</a></div></div>
  ${pubable ? `<div class="note" style="margin-bottom:14px">This collection feeds the public website. Only <b>publishable fields</b> (marked ◉) of <b>published</b> records are projected. Internal notes, budgets and rollups stay private even when a record is published.</div>` : ''}
  <div class="row" style="margin-bottom:10px">
    <input class="in" style="max-width:260px" placeholder="Filter rows…" value="${esc(view.q)}" data-bind="colq">
    <button class="btn sm" data-act="cols">Columns (${fields.length}/${col.fields.length})</button>
    <label class="check small"><input type="checkbox" data-change="toggle-archived" ${view.archived ? 'checked' : ''}> Show archived</label>
    <span class="muted small" style="margin-left:auto">${rows.length} record${rows.length === 1 ? '' : 's'} · view saved in this browser</span>
  </div>
  <div class="card tight"><div class="tablewrap"><table class="tbl"><thead><tr>
    ${fields.map((f) => `<th class="sort" data-act="sort" data-f="${f.id}" title="${esc(f.type)}${f.formula ? ': ' + esc(f.formula) : ''}">${esc(f.name)} ${f.publishable ? '<span title="Publishable field" style="color:var(--green)">◉</span>' : ''}${['formula', 'rollup'].includes(f.type) ? '<span class="muted">ƒ</span>' : ''} ${view.sort && view.sort.f === f.id ? (view.sort.dir === 'asc' ? '↑' : '↓') : ''}</th>`).join('')}
    ${pubable ? '<th>Website</th>' : ''}<th></th></tr></thead>
    <tbody>${rows.length ? rows.map((r) => `<tr>
      ${fields.map((f) => { const ed = r.access === 'edit' && EDITABLE.includes(f.type); return `<td class="${ed ? 'cell' : (['formula', 'rollup'].includes(f.type) ? 'ro' : '')}${['number', 'currency', 'rollup'].includes(f.type) ? ' num' : ''}" ${ed ? `data-act="edit-cell" data-rec="${r.id}" data-f="${f.id}"` : (f.type === 'boolean' && r.access === 'edit' ? `data-act="toggle-bool" data-rec="${r.id}" data-f="${f.id}" style="cursor:pointer"` : '')}>${fmtVal(f, r.values[f.id], r)}</td>`; }).join('')}
      ${pubable ? `<td>${isOwner() ? `<button class="btn sm ${r.published ? 'accent' : ''}" data-act="pub-record" data-rec="${r.id}" data-v="${r.published ? 0 : 1}" title="Publish toggles visibility on the public site">${r.published ? '● Published' : '○ Private'}</button>` : (r.published ? '<span class="pill green">published</span>' : '<span class="pill">private</span>')}</td>` : ''}
      <td><a class="btn sm ghost" href="#/r/${r.id}">Open</a></td></tr>`).join('') : `<tr><td colspan="${fields.length + 2}" class="empty">${view.archived ? 'No archived records.' : 'No records yet.'}</td></tr>`}</tbody></table></div></div>
  <p class="small muted" style="margin-top:8px">Click a cell to edit · ƒ = computed (formula or rollup, read-only) · Relations show 🔒 when you can’t see the related record.</p>`;
}
inputHandlers.colq = (el) => { const c = S.colCtx; c.view.q = el.value; store.set(c.vkey, c.view); clearTimeout(S.qT); S.qT = setTimeout(() => { const pos = el.selectionStart; render().then(() => { const i = $('[data-bind=colq]'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } }); }, 300); };
A['toggle-archived'] = (el) => { const c = S.colCtx; c.view.archived = el.checked; store.set(c.vkey, c.view); render(); };
A.sort = (el) => { const c = S.colCtx; const f = el.dataset.f; c.view.sort = c.view.sort && c.view.sort.f === f ? (c.view.sort.dir === 'asc' ? { f, dir: 'desc' } : null) : { f, dir: 'asc' }; store.set(c.vkey, c.view); render(); };
A.cols = () => { const c = S.colCtx; modal(`<h2>Visible columns</h2><form data-form="cols-save">${c.col.fields.map((f) => `<label class="check" style="display:flex;margin:6px 0"><input type="checkbox" name="${f.id}" ${c.view.hidden.includes(f.id) ? '' : 'checked'}> ${esc(f.name)} <span class="muted small">${f.type}</span></label>`).join('')}<div class="row" style="margin-top:12px"><button class="btn primary">Save view</button></div></form>`); };
A['cols-save'] = (f, d) => { const c = S.colCtx; c.view.hidden = c.col.fields.filter((x) => !d[x.id]).map((x) => x.id); store.set(c.vkey, c.view); closeModal(); render(); };

A['edit-cell'] = (td) => {
  if (td.querySelector('input,select')) return;
  const c = S.colCtx; const f = c.col.fields.find((x) => x.id === td.dataset.f); const r = c.recs.find((x) => x.id === td.dataset.rec);
  const v = r.values[f.id];
  let input;
  if (f.type === 'select') input = `<select>${['', ...(f.options || [])].map((o) => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  else {
    const t = { number: 'number', currency: 'number', date: 'date', datetime: 'datetime-local', url: 'url', email: 'email', phone: 'tel' }[f.type] || 'text';
    const val = f.type === 'datetime' && v ? toLocalInput(v) : (v ?? '');
    input = `<input type="${t}" value="${esc(val)}"${t === 'number' ? ' step="any"' : ''}>`;
  }
  td.innerHTML = input;
  const i = td.firstElementChild; i.focus();
  let done = false;
  const commit = async (save) => {
    if (done) return; done = true;
    if (!save) return render();
    let nv = i.value;
    if (['number', 'currency'].includes(f.type)) nv = nv === '' ? null : Number(nv);
    if (f.type === 'datetime') nv = nv ? new Date(nv).toISOString() : null;
    if (nv === '' ) nv = null;
    try { await api('PATCH', `/api/records/${r.id}`, { values: { [f.id]: nv } }); toast('Saved'); } catch (e) { fail(e); }
    render();
  };
  i.addEventListener('keydown', (e) => { if (e.key === 'Enter') commit(true); if (e.key === 'Escape') commit(false); });
  i.addEventListener('blur', () => commit(true));
  if (f.type === 'select') i.addEventListener('change', () => commit(true));
};
function toLocalInput(iso) { const d = new Date(iso); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; }
A['toggle-bool'] = async (td) => { const r = S.colCtx.recs.find((x) => x.id === td.dataset.rec); await api('PATCH', `/api/records/${r.id}`, { values: { [td.dataset.f]: !r.values[td.dataset.f] } }); render(); };
A['pub-record'] = async (b) => {
  const on = b.dataset.v === '1';
  await api('PATCH', `/api/records/${b.dataset.rec}`, { published: on });
  toast(on ? 'Published — only publishable fields are now on the website' : 'Unpublished — removed from the website');
  if (on) { const r = b.getBoundingClientRect(); petals(r.left + r.width / 2, r.top); }
  render();
};
A['new-record'] = () => {
  const c = S.colCtx;
  modal(`<h2>New record in ${esc(c.col.name)}</h2><form data-form="create-record">${c.col.fields.filter((f) => EDITABLE.includes(f.type) || f.type === 'boolean').slice(0, 8).map((f) => fieldInput(f, undefined, 'v_')).join('')}<p class="small muted">Relations, files and computed fields can be set after creating.</p><div class="row"><button class="btn primary">Create</button><button type="button" class="btn ghost" data-act="close">Cancel</button></div></form>`);
};
A.close = () => closeModal();
function fieldInput(f, v, prefix = '') {
  const n = prefix + f.id; const label = `<span>${esc(f.name)}${f.required ? ' *' : ''} <small>${esc(f.type)}${f.publishable ? ' · publishable' : ''}</small></span>`;
  switch (f.type) {
    case 'longtext': return `<label class="f">${label}<textarea class="in" name="${n}">${esc(v ?? '')}</textarea></label>`;
    case 'boolean': return `<label class="f check"><input type="checkbox" name="${n}" ${v ? 'checked' : ''}> ${esc(f.name)}</label>`;
    case 'select': return `<label class="f">${label}<select class="in" name="${n}"><option value=""></option>${(f.options || []).map((o) => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
    case 'multiselect': return `<div class="f"><span class="small" style="font-weight:600">${esc(f.name)}</span><div class="row">${(f.options || []).map((o) => `<label class="check small"><input type="checkbox" name="${n}::${esc(o)}" ${(v || []).includes(o) ? 'checked' : ''}> ${esc(o)}</label>`).join('')}</div></div>`;
    default: {
      const t = { number: 'number', currency: 'number', date: 'date', datetime: 'datetime-local', url: 'url', email: 'email', phone: 'tel' }[f.type] || 'text';
      return `<label class="f">${label}<input class="in" type="${t}" ${t === 'number' ? 'step="any"' : ''} name="${n}" value="${esc(f.type === 'datetime' && v ? toLocalInput(v) : (v ?? ''))}" ${f.required ? 'required' : ''}></label>`;
    }
  }
}
function collectValues(col, d, prefix = '') {
  const values = {};
  for (const f of col.fields) {
    if (f.type === 'multiselect') { values[f.id] = (f.options || []).filter((o) => d[`${prefix}${f.id}::${o}`]); continue; }
    if (!(prefix + f.id in d)) continue;
    let v = d[prefix + f.id];
    if (f.type === 'boolean') v = !!v;
    else if (['number', 'currency'].includes(f.type)) v = v === '' ? null : Number(v);
    else if (f.type === 'datetime') v = v ? new Date(v).toISOString() : null;
    else if (v === '') v = null;
    values[f.id] = v;
  }
  return values;
}
A['create-record'] = async (form, d) => {
  const c = S.colCtx;
  try { const r = await api('POST', `/api/collections/${c.col.id}/records`, { values: collectValues(c.col, d, 'v_') }); closeModal(); toast('Created'); location.hash = '#/r/' + r.id; }
  catch (e) { if (e.data && e.data.errors) toast('Check: ' + Object.entries(e.data.errors).map(([k, v]) => `${c.col.fields.find((f) => f.id === k).name} ${v}`).join(', '), true); else throw e; }
};

// schema editor (owner)
A.schema = async () => {
  const c = S.colCtx; const all = await api('GET', '/api/collections');
  const col = all.find((x) => x.id === c.col.id);
  modal(`<h2>Fields & schema — ${esc(col.name)}</h2>
  <table class="tbl"><thead><tr><th>Field</th><th>Type</th><th>Required</th>${col.id === 'col_projects' ? '<th>Publishable</th>' : ''}<th></th></tr></thead><tbody>
  ${col.fields.map((f) => `<tr><td><b>${esc(f.name)}</b>${f.formula ? `<div class="mono muted">${esc(f.formula)}</div>` : ''}${f.rollup ? `<div class="mono muted">${esc(f.rollup.op)} of ${esc(all.find((x) => x.id === f.rollup.collection)?.name || '')}</div>` : ''}${f.relationTo ? `<div class="muted small">→ ${esc(all.find((x) => x.id === f.relationTo)?.name || '')}</div>` : ''}</td><td>${esc(f.type)}</td>
  <td><input type="checkbox" data-change="field-req" data-f="${f.id}" ${f.required ? 'checked' : ''}></td>
  ${col.id === 'col_projects' ? `<td>${['rollup', 'formula'].includes(f.type) ? '<span class="muted small">computed</span>' : `<label class="check small"><input type="checkbox" data-change="field-pub" data-f="${f.id}" ${f.publishable ? 'checked' : ''}> ${f.publishable ? '<span style="color:var(--green)">public when published</span>' : '<span class="lock">🔒 private</span>'}</label>`}</td>` : ''}
  <td>${f.id === col.titleField ? '<span class="muted small">title</span>' : `<button class="btn sm danger" data-act="field-del" data-f="${f.id}">Remove</button>`}</td></tr>`).join('')}
  </tbody></table>
  <h3 style="margin-top:18px">Add a field</h3>
  <form data-form="field-add" class="grid g2" style="gap:10px">
    <label class="f"><span>Name</span><input class="in" name="name" required></label>
    <label class="f"><span>Type</span><select class="in" name="type" data-change="field-type">${['text', 'longtext', 'number', 'currency', 'boolean', 'date', 'datetime', 'select', 'multiselect', 'url', 'email', 'phone', 'relation', 'rollup', 'formula', 'file'].map((t) => `<option>${t}</option>`).join('')}</select></label>
    <div id="field-extra" style="grid-column:1/-1"></div>
    <div><button class="btn primary">Add field</button></div>
  </form>`, { wide: true });
};
A['field-type'] = (sel) => {
  const all = S.cols; const t = sel.value; const box = $('#field-extra'); const c = S.colCtx.col;
  if (['select', 'multiselect'].includes(t)) box.innerHTML = '<label class="f"><span>Options <small>comma-separated</small></span><input class="in" name="options"></label>';
  else if (t === 'relation') box.innerHTML = `<label class="f"><span>Relates to</span><select class="in" name="relationTo">${all.map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label><p class="small muted">A relation never grants access to the related record.</p>`;
  else if (t === 'formula') box.innerHTML = `<label class="f"><span>Formula</span><input class="in mono" name="formula" placeholder='if({Marks} > 50, "Pass", "Review")'></label><p class="small muted">Reference fields as {Field name}. Functions: if, and, or, not, empty, round, abs, min, max, concat, upper, lower, len, today, days_between. Operators: + - * / % == != &lt; &gt; &lt;= &gt;= && ||. No code execution.</p><p class="small">Fields here: ${c.fields.map((f) => `<code>{${esc(f.name)}}</code>`).join(' ')}</p>`;
  else if (t === 'rollup') box.innerHTML = `<div class="grid g3" style="gap:10px"><label class="f"><span>From collection</span><select class="in" name="r_collection">${all.map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label><label class="f"><span>Via relation field id</span><input class="in mono" name="r_via" placeholder="f_t_project"></label><label class="f"><span>Operation</span><select class="in" name="r_op"><option>count</option><option>sum</option><option>min</option><option>max</option></select></label><label class="f"><span>Field id (for sum/min/max)</span><input class="in mono" name="r_field"></label></div>`;
  else box.innerHTML = '';
};
A['field-add'] = async (f, d) => {
  const c = S.colCtx.col;
  const body = { name: d.name, type: d.type, options: d.options ? d.options.split(',').map((s) => s.trim()).filter(Boolean) : undefined, relationTo: d.relationTo, formula: d.formula };
  if (d.type === 'rollup') body.rollup = { collection: d.r_collection, via: d.r_via, op: d.r_op, field: d.r_field || undefined };
  await api('POST', `/api/collections/${c.id}/fields`, body); toast('Field added'); closeModal(); render();
};
A['field-req'] = async (el) => { await api('PATCH', `/api/collections/${S.colCtx.col.id}/fields/${el.dataset.f}`, { required: el.checked }); toast('Saved'); };
A['field-pub'] = async (el) => { await api('PATCH', `/api/collections/${S.colCtx.col.id}/fields/${el.dataset.f}`, { publishable: el.checked }); toast(el.checked ? 'Field will appear on the website for published records' : 'Field is now private everywhere'); A.schema(); render(); };
A['field-del'] = async (b) => {
  const c = S.colCtx.col;
  const r = await api('DELETE', `/api/collections/${c.id}/fields/${b.dataset.f}`);
  if (r.needsConfirmation) {
    const i = r.impact;
    if (!confirm(`Remove this field?\n\n• ${i.records} record(s) have a value\n• Formulas using it: ${i.formulas.join(', ') || 'none'}\n• Rollups using it: ${i.rollups.join(', ') || 'none'}\n\nValues stay recoverable from backups for 30 days.`)) return;
    await api('DELETE', `/api/collections/${c.id}/fields/${b.dataset.f}?confirm=1`);
  }
  toast('Field removed'); closeModal(); render();
};

// ───────────────────────────────────────────── record detail
async function viewRecord(el, id) {
  const { record: r, explain, files } = await api('GET', `/api/records/${id}`);
  const cols = await api('GET', '/api/collections');
  const col = cols.find((c) => c.id === r.collectionId);
  const canEdit = r.access === 'edit';
  const relOpts = {};
  for (const f of col.fields.filter((x) => x.type === 'relation')) { try { relOpts[f.id] = await api('GET', `/api/collections/${f.relationTo}/records`); } catch (_) { relOpts[f.id] = null; } }
  const fileOpts = isOwner() ? await api('GET', '/api/files') : [];
  S.recCtx = { r, col };
  const title = r.values[col.titleField] || '(untitled)';
  const pubFields = col.fields.filter((f) => f.publishable);
  el.innerHTML = `
  <p class="small"><a href="#/c/${col.id}">← ${esc(col.name)}</a></p>
  <div class="between"><div><h1 class="t">${esc(title)}</h1><p class="sub">Updated ${ago(r.updatedAt)} · ${r.archived ? '<span class="pill amber">archived</span>' : ''} ${pubFields.length ? (r.published ? '<span class="pill green">published on website</span>' : '<span class="pill">private</span>') : ''} <span class="pill ${canEdit ? 'blue' : ''}">your access: ${esc(r.access)}</span></p></div>
  <div class="row">${canEdit ? `<button class="btn" data-act="archive-record" data-rec="${r.id}">${r.archived ? 'Unarchive' : 'Archive'}</button>` : ''}${isOwner() ? `<button class="btn danger" data-act="delete-record" data-rec="${r.id}">Delete permanently</button>` : ''}</div></div>
  ${explain ? `<div class="note blue" style="margin-bottom:14px"><b>Why you can see this:</b> ${esc(explain.rule)}</div>` : ''}
  <div class="split">
    <form class="card" data-form="save-record">
      ${col.fields.map((f) => {
        if (['formula', 'rollup'].includes(f.type)) return `<div class="f" style="margin-bottom:12px"><span class="small" style="font-weight:600">${esc(f.name)} <span class="muted">ƒ ${esc(f.type)}</span></span><div style="padding:6px 0">${fmtVal(f, r.values[f.id], r)}</div>${f.formula ? `<div class="mono muted small">${esc(f.formula)}</div>` : ''}</div>`;
        if (f.type === 'relation') {
          const opts = relOpts[f.id]; const cur = r.values[f.id] || [];
          return `<div class="f" style="margin-bottom:12px"><span class="small" style="font-weight:600">${esc(f.name)} <span class="muted">relation</span></span><div style="padding:4px 0">${relHtml(r.rel[f.id] || []) || '<span class="muted">none</span>'}</div>${canEdit && opts ? `<details><summary class="small">Change links</summary>${opts.map((o) => `<label class="check small" style="display:flex"><input type="checkbox" name="rel::${f.id}::${o.id}" ${cur.includes(o.id) ? 'checked' : ''}> ${esc(o.values[cols.find((c) => c.id === f.relationTo).titleField])}</label>`).join('')}</details>` : ''}</div>`;
        }
        if (f.type === 'file') {
          const cur = r.rel[f.id];
          return `<div class="f" style="margin-bottom:12px"><span class="small" style="font-weight:600">${esc(f.name)} <span class="muted">file${f.publishable ? ' · publishable' : ''}</span></span><div style="padding:4px 0">${cur ? (cur.restricted ? '<span class="lock">🔒 restricted</span>' : `<a href="#" data-act="preview-file" data-id="${cur.id}">📎 ${esc(cur.name)}</a> ${cur.public ? '<span class="pill green">public media</span>' : '<span class="pill">private file</span>'}`) : '<span class="muted">none</span>'}</div>${isOwner() ? `<select class="in" name="${f.id}"><option value="">— none —</option>${fileOpts.map((x) => `<option value="${x.id}" ${x.id === r.values[f.id] ? 'selected' : ''}>${esc(x.name)}${x.public ? ' (public)' : ' (private)'}</option>`).join('')}</select>` : ''}</div>`;
        }
        return canEdit ? fieldInput(f, r.values[f.id]) : `<div class="f" style="margin-bottom:12px"><span class="small" style="font-weight:600">${esc(f.name)}</span><div>${fmtVal(f, r.values[f.id], r)}</div></div>`;
      }).join('')}
      ${canEdit ? '<button class="btn primary">Save changes</button>' : '<p class="muted small">Read-only. Edits are rejected by the server, not just hidden here.</p>'}
    </form>
    <div class="stack">
      ${pubFields.length ? `<div class="card"><h2 class="s">What the website sees</h2>
        ${r.published ? '' : '<p class="note amber small">This record is private. Nothing below is public until the owner publishes it.</p>'}
        <table class="tbl"><tbody>${col.fields.filter((f) => !['rollup', 'formula'].includes(f.type)).map((f) => `<tr><td>${f.publishable ? '<span style="color:var(--green)">◉</span>' : '<span class="lock">🔒</span>'} ${esc(f.name)}</td><td>${f.publishable && r.published ? fmtVal(f, r.values[f.id], r) : '<span class="muted small">never projected</span>'}</td></tr>`).join('')}</tbody></table>
        ${isOwner() ? `<div class="row" style="margin-top:10px"><button class="btn ${r.published ? '' : 'accent'}" data-act="pub-record" data-rec="${r.id}" data-v="${r.published ? 0 : 1}">${r.published ? 'Unpublish from website' : 'Publish to website'}</button><a class="btn ghost" href="/projects" target="_blank">View on site ↗</a></div>` : ''}</div>` : ''}
      <div class="card"><h2 class="s">Attached files</h2>${files.length ? files.map((f) => `<div class="row" style="padding:5px 0;border-bottom:1px solid var(--line2)"><a href="#" data-act="preview-file" data-id="${f.id}">${esc(f.name)}</a><span class="muted small">${bytes(f.size)}</span>${f.public ? '<span class="pill green">public</span>' : '<span class="pill">private</span>'}</div>`).join('') : '<p class="muted small">No files attached.</p>'}
      ${isOwner() || canEdit ? `<label class="btn sm" style="margin-top:10px">Upload & attach<input type="file" hidden data-change="upload" data-col="${col.id}" data-rec="${r.id}"></label>` : ''}</div>
    </div>
  </div>`;
  if (S.colCtx && S.colCtx.col.id !== col.id) S.colCtx = null;
}
A['save-record'] = async (f, d) => {
  const { r, col } = S.recCtx;
  const values = collectValues(col, d);
  for (const fl of col.fields.filter((x) => x.type === 'relation')) { const boxes = $$(`input[name^="rel::${fl.id}::"]`, f); if (boxes.length) values[fl.id] = boxes.filter((b) => b.checked).map((b) => b.name.split('::')[2]); }
  for (const fl of col.fields.filter((x) => x.type === 'file')) if (fl.id in d) values[fl.id] = d[fl.id] || null;
  try { await api('PATCH', `/api/records/${r.id}`, { values }); toast('Saved'); render(); }
  catch (e) { if (e.data && e.data.errors) toast('Check: ' + Object.entries(e.data.errors).map(([k, v]) => `${col.fields.find((x) => x.id === k).name}: ${v}`).join(', '), true); else throw e; }
};
A['archive-record'] = async (b) => { const r = await api('DELETE', `/api/records/${b.dataset.rec}`); toast(r.archived ? 'Archived (and unpublished)' : 'Restored'); render(); };
A['delete-record'] = async (b) => { if (!confirm('Permanently delete this record? It stays in backups for up to 30 days, then expires.')) return; const r = await api('DELETE', `/api/records/${b.dataset.rec}?permanent=1`); toast(r.note); history.back(); };

// ───────────────────────────────────────────── files
async function viewFiles(el) {
  const files = await api('GET', '/api/files');
  S.files = files;
  const used = files.reduce((a, f) => a + f.size, 0);
  const tag = (m) => (m.split('/')[1] || 'file').replace('svg+xml', 'svg').replace('plain', 'txt').slice(0, 4).toUpperCase();
  el.innerHTML = `
  <div class="between"><div><h1 class="t">Files</h1><p class="sub">Private object storage. Files are stored under random keys and served only through authorized endpoints or 5-minute signed links. A file becomes website media only when you explicitly make it public.</p></div>
  ${isOwner() ? '<label class="btn primary">Upload file<input type="file" hidden data-change="upload"></label>' : ''}</div>
  ${isOwner() ? `<div class="card" style="margin-bottom:14px"><div class="between"><div><b>${bytes(used)}</b> <span class="muted">used of the 100 GB planning target</span></div><span class="muted small">${files.length} files · ${files.filter((f) => f.public).length} public media</span></div><div class="bar-meter" style="margin-top:8px"><i style="width:${Math.max(0.3, used / 1e11 * 100)}%"></i></div></div>` : ''}
  <div class="card tight"><table class="tbl"><thead><tr><th>File</th><th>Linked to</th><th>Size</th><th>Uploaded</th><th>Visibility</th><th></th></tr></thead><tbody>
  ${files.map((f) => `<tr><td><div class="filecard"><div class="ficon">${tag(f.mime)}</div><div><b>${esc(f.name)}</b><div class="muted small mono">sha256 ${esc(f.hash.slice(0, 12))}…</div></div></div></td>
    <td class="small">${f.collection ? esc(f.collection) : '<span class="muted">—</span>'}${f.record ? `<div class="muted">${esc(f.record)}</div>` : ''}</td>
    <td class="num">${bytes(f.size)}</td><td class="small muted">${fmtDate(f.uploadedAt, { date: 1 })}</td>
    <td>${f.public ? `<span class="pill green">public media</span><div class="small mono muted">/media/${esc(f.publicSlug)}</div>` : '<span class="pill">private</span>'}${f.public && !f.alt ? '<div class="small" style="color:var(--amber)">no alt text</div>' : ''}</td>
    <td><div class="row" style="gap:4px;flex-wrap:nowrap"><button class="btn sm" data-act="preview-file" data-id="${f.id}">Preview</button><a class="btn sm ghost" href="/api/files/${f.id}/download">Download</a>${isOwner() ? `<button class="btn sm ghost" data-act="file-settings" data-id="${f.id}">⋯</button>` : ''}</div></td></tr>`).join('')}
  </tbody></table></div>`;
}
A.upload = async (input) => {
  const file = input.files[0]; if (!file) return;
  const q = new URLSearchParams({ name: file.name }); if (input.dataset.col) q.set('collectionId', input.dataset.col); if (input.dataset.rec) q.set('recordId', input.dataset.rec);
  toast(`Uploading ${file.name}…`);
  await api('POST', '/api/files?' + q, file, { type: file.type || 'application/octet-stream' });
  toast('Uploaded — private by default'); render();
};
A['preview-file'] = async (b) => {
  const id = b.dataset.id;
  const files = S.files.length ? S.files : await api('GET', '/api/files');
  const f = files.find((x) => x.id === id) || { name: 'file', mime: '' };
  const s = await api('POST', `/api/files/${id}/sign`, {});
  let body;
  if (/^image\//.test(f.mime)) body = `<img src="${esc(s.url)}" alt="" style="max-width:100%;border:1px solid var(--line);border-radius:6px">`;
  else if (f.mime === 'application/pdf') body = `<iframe src="${esc(s.url)}" style="width:100%;height:60vh;border:1px solid var(--line);border-radius:6px"></iframe>`;
  else if (/^text\//.test(f.mime)) body = `<pre class="code">${esc(await (await fetch(s.url)).text())}</pre>`;
  else if (/^audio\//.test(f.mime)) body = `<audio controls src="${esc(s.url)}" style="width:100%"></audio>`;
  else if (/^video\//.test(f.mime)) body = `<video controls src="${esc(s.url)}" style="width:100%"></video>`;
  else body = '<p class="muted">No safe preview for this type. Download the original instead.</p>';
  modal(`<h2>${esc(f.name)}</h2>${body}<p class="small muted" style="margin-top:10px">Shown through a signed link that expires ${fmtDate(s.expiresAt)} and is re-checked against your permissions on every request.</p><div class="row"><a class="btn" href="/api/files/${id}/download">Download original</a><button class="btn ghost" data-act="close">Close</button></div>`, { wide: true });
};
A['file-settings'] = (b) => {
  const f = S.files.find((x) => x.id === b.dataset.id);
  modal(`<h2>${esc(f.name)}</h2>
  <form data-form="file-meta"><input type="hidden" name="id" value="${f.id}">
    <label class="f"><span>Alt text <small>(describes the image for screen readers and search)</small></span><input class="in" name="alt" value="${esc(f.alt || '')}"></label>
    <label class="f"><span>Description</span><input class="in" name="description" value="${esc(f.description || '')}"></label>
    <button class="btn primary">Save</button></form>
  <hr style="border:0;border-top:1px solid var(--line);margin:18px 0">
  ${f.public ? `<p>This file is <b>public media</b> at <code>/media/${esc(f.publicSlug)}</code>.</p><button class="btn" data-act="file-unpublish" data-id="${f.id}">Make private again</button>`
    : `<p>This file is <b>private</b>. Using it in a page or record does <b>not</b> make it public — publishing such a page is blocked.</p>
    ${/^image\/|pdf/.test(f.mime) ? `<form data-form="file-publish"><input type="hidden" name="id" value="${f.id}"><label class="f"><span>To publish as website media, type the file name: <code>${esc(f.name)}</code></span><input class="in" name="confirm" autocomplete="off"></label><button class="btn accent">Make public</button></form>` : '<p class="muted small">Only images and PDFs can become website media.</p>'}`}
  <hr style="border:0;border-top:1px solid var(--line);margin:18px 0">
  <button class="btn danger" data-act="file-delete" data-id="${f.id}">Delete file</button>`);
};
A['file-meta'] = async (f, d) => { await api('PATCH', `/api/files/${d.id}`, { alt: d.alt, description: d.description }); toast('Saved'); closeModal(); render(); };
A['file-publish'] = async (f, d) => { await api('PATCH', `/api/files/${d.id}`, { public: true, confirm: d.confirm }); toast('Published as website media'); closeModal(); render(); };
A['file-unpublish'] = async (b) => { const r = await api('PATCH', `/api/files/${b.dataset.id}`, { public: false }); toast(r.warning || 'Now private'); closeModal(); render(); };
A['file-delete'] = async (b) => {
  let r = await api('DELETE', `/api/files/${b.dataset.id}`);
  if (r.needsConfirmation) { if (!confirm(`This file is referenced ${r.references} time(s). Delete anyway?`)) return; r = await api('DELETE', `/api/files/${b.dataset.id}?confirm=1`); }
  toast(r.note); closeModal(); render();
};

// ───────────────────────────────────────────── search & notifications
async function viewSearch(el, q) {
  const res = await api('GET', '/api/search?q=' + encodeURIComponent(q));
  const href = (r) => r.kind === 'record' ? '#/r/' + r.id : r.kind === 'page' ? '#/cms/page/' + r.id : r.kind === 'collection' ? '#/c/' + r.id : '#/files';
  el.innerHTML = `<h1 class="t">Search: “${esc(q)}”</h1><p class="sub">Results are filtered by your permissions <i>before</i> matching, so hidden titles, snippets and file names never leak.</p>
  <div class="card tight">${res.length ? `<table class="tbl"><tbody>${res.map((r) => `<tr><td><span class="pill">${esc(r.kind)}</span></td><td><a href="${href(r)}">${esc(r.title)}</a></td><td class="muted">${esc(r.where)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">No results you have access to.</div>'}</div>`;
}
async function viewNotifications(el) {
  const list = await api('GET', '/api/notifications');
  el.innerHTML = `<div class="between"><div><h1 class="t">Notifications</h1><p class="sub">In-app notifications are stored in the database — email is a copy, never the only record.</p></div><button class="btn" data-act="read-all">Mark all read</button></div>
  <div class="card tight">${list.length ? list.map((n) => `<div style="padding:12px 16px;border-bottom:1px solid var(--line2);${n.read ? '' : 'background:#fff8ef'}"><div class="between"><b>${esc(n.title)}</b><span class="muted small">${fmtDate(n.at)}</span></div><div class="muted">${esc(n.body)}</div></div>`).join('') : '<div class="empty">Nothing yet.</div>'}</div>`;
}
A['read-all'] = async () => { await api('POST', '/api/notifications/read', {}); S.unread = 0; render(); };

// ───────────────────────────────────────────── CMS: pages
const statusPill = (p) => p.status === 'published' ? (p.pendingChanges ? '<span class="pill amber">published · draft changes</span>' : '<span class="pill green">published</span>') : p.status === 'unpublished' ? '<span class="pill red">unpublished</span>' : '<span class="pill">draft · never published</span>';
async function viewPages(el) {
  const pages = await api('GET', '/api/cms/pages');
  el.innerHTML = `
  <div class="between"><div><h1 class="t">Website pages</h1><p class="sub">Every page has a <b>draft</b> (what you edit) and a <b>published version</b> (what visitors see). Saving never publishes.</p></div>
  <div class="row"><button class="btn" data-act="new-page" data-t="standard">+ New page</button><button class="btn primary" data-act="new-page" data-t="article">+ New article</button></div></div>
  <div class="card tight"><table class="tbl"><thead><tr><th>Page</th><th>URL</th><th>Type</th><th>Status</th><th>Versions</th><th>Edited</th><th></th></tr></thead><tbody>
  ${pages.map((p) => `<tr><td><a href="#/cms/page/${p.id}"><b>${esc(p.title)}</b></a></td><td class="mono">/${esc(p.slug)}</td><td>${p.template === 'article' ? '<span class="pill violet">article</span>' : '<span class="pill">page</span>'}</td><td>${statusPill(p)}</td><td class="num">${p.versions}</td><td class="muted small">${ago(p.updatedAt)}</td><td>${p.status === 'published' ? `<a class="btn sm ghost" href="/${esc(p.liveSlug)}" target="_blank">View ↗</a>` : ''}</td></tr>`).join('')}
  </tbody></table></div>`;
}
A['new-page'] = (b) => modal(`<h2>New ${b.dataset.t === 'article' ? 'article' : 'page'}</h2><form data-form="create-page"><input type="hidden" name="template" value="${esc(b.dataset.t)}"><label class="f"><span>Title</span><input class="in" name="title" required></label><button class="btn primary">Create draft</button></form>`);
A['create-page'] = async (f, d) => { const p = await api('POST', '/api/cms/pages', d); closeModal(); location.hash = '#/cms/page/' + p.id; };

const BLOCKS = {
  hero: { label: 'Hero', fields: [['eyebrow', 'text', 'Small line above the headline'], ['heading', 'text', 'Headline (each word animates in)'], ['text', 'textarea', 'Introduction'], ['ornament', 'text', 'Ornament (shown at the bottom of the sky, e.g. your name in Odia)'], ['ornamentNote', 'text', 'Ornament note'], ['ctas', 'list', 'Buttons', [['label', 'text', 'Label'], ['href', 'text', 'Link'], ['style', 'select', 'Style', ['primary', 'secondary']]]], ['align', 'select', 'Alignment', ['left', 'center']]], make: () => ({ heading: 'New headline', text: '', ctas: [] }) },
  heading: { label: 'Heading', fields: [['text', 'text', 'Text'], ['level', 'select', 'Level', ['1', '2', '3']], ['align', 'select', 'Alignment', ['left', 'center']]], make: () => ({ text: 'Section heading', level: 2 }) },
  richtext: { label: 'Rich text', fields: [['text', 'textarea', 'Text — **bold**, *italic*, [link](https://…), - list, ## subheading']], make: () => ({ text: 'Write something useful.' }) },
  image: { label: 'Image', fields: [['file', 'image', 'Image'], ['alt', 'text', 'Alt text (describe the image)'], ['caption', 'text', 'Caption']], make: () => ({ file: '', alt: '', caption: '' }) },
  cta: { label: 'Call to action', fields: [['heading', 'text', 'Heading'], ['text', 'textarea', 'Text'], ['button.label', 'text', 'Button label'], ['button.href', 'text', 'Button link']], make: () => ({ heading: 'Let’s talk', text: '', button: { label: 'Contact', href: '/contact' } }) },
  linklist: { label: 'Link list', fields: [['heading', 'text', 'Heading'], ['links', 'list', 'Links', [['label', 'text', 'Label'], ['href', 'text', 'URL']]]], make: () => ({ heading: 'Links', links: [] }) },
  projects: { label: 'Project cards', fields: [['heading', 'text', 'Heading'], ['limit', 'number', 'Max cards']], note: 'Pulls published projects through the publication projection. Edit project content in Vault → Projects.', make: () => ({ heading: 'Projects', limit: 3 }) },
  skills: { label: 'Skills', fields: [['heading', 'text', 'Heading'], ['groups', 'list', 'Groups', [['name', 'text', 'Group name'], ['items', 'csv', 'Skills (comma-separated)']]]], make: () => ({ heading: 'Skills', groups: [] }) },
  timeline: { label: 'Experience timeline', fields: [['heading', 'text', 'Heading'], ['items', 'list', 'Entries', [['title', 'text', 'Role / programme'], ['org', 'text', 'Organization'], ['period', 'text', 'Period'], ['text', 'textarea', 'Description']]]], make: () => ({ heading: 'Experience', items: [] }) },
  contact: { label: 'Contact panel', fields: [['heading', 'text', 'Heading'], ['email', 'text', 'Public email — leave empty to keep private'], ['links', 'list', 'Links', [['label', 'text', 'Label'], ['href', 'text', 'URL']]]], make: () => ({ heading: 'Contact', email: '', links: [] }) },
  articles: { label: 'Article list', fields: [['heading', 'text', 'Heading']], note: 'Lists every published article automatically.', make: () => ({ heading: 'Latest notes' }) },
  divider: { label: 'Divider', fields: [], make: () => ({}) },
};
const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
function setPath(o, p, v) { const ks = p.split('.'); let cur = o; ks.slice(0, -1).forEach((k, i) => { if (cur[k] == null) cur[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; cur = cur[k]; }); cur[ks[ks.length - 1]] = v; }

function fieldEditor(base, [key, type, label, extra]) {
  const path = `${base}.${key}`; const v = getPath(S.page.draft, path);
  const lab = `<span>${esc(label || key)}</span>`;
  if (type === 'textarea') return `<label class="f">${lab}<textarea class="in" data-bind="pg" data-path="${path}">${esc(v ?? '')}</textarea></label>`;
  if (type === 'select') return `<label class="f">${lab}<select class="in" data-bind="pg" data-path="${path}">${extra.map((o) => `<option ${String(v ?? extra[0]) === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
  if (type === 'number') return `<label class="f">${lab}<input class="in" type="number" data-bind="pg" data-kind="num" data-path="${path}" value="${esc(v ?? '')}"></label>`;
  if (type === 'csv') return `<label class="f">${lab}<input class="in" data-bind="pg" data-kind="csv" data-path="${path}" value="${esc((v || []).join(', '))}"></label>`;
  if (type === 'image') return `<label class="f">${lab}<select class="in" data-bind="pg" data-path="${path}" data-structural="1"><option value="">— choose —</option>${S.files.filter((f) => /^image\//.test(f.mime)).map((f) => `<option value="${f.id}" ${f.id === v ? 'selected' : ''}>${f.public ? '' : '🔒 PRIVATE — '}${esc(f.name)}</option>`).join('')}</select>${v && S.files.find((f) => f.id === v && !f.public) ? '<div class="small err" style="margin-top:4px">Private file: visible in preview only. Publishing will be blocked until you make it public in Files.</div>' : ''}</label>`;
  if (type === 'list') {
    const arr = v || [];
    return `<div class="f"><span class="small" style="font-weight:600">${esc(label)}</span>${arr.map((_, i) => `<div class="listitem"><button type="button" class="btn sm ghost x" data-act="list-del" data-path="${path}" data-i="${i}" aria-label="Remove">✕</button>${extra.map((sub) => fieldEditor(`${path}.${i}`, sub)).join('')}</div>`).join('')}<button type="button" class="btn sm" data-act="list-add" data-path="${path}">+ Add</button></div>`;
  }
  return `<label class="f">${lab}<input class="in" data-bind="pg" data-path="${path}" value="${esc(v ?? '')}"></label>`;
}
const blockSummary = (b) => esc(b.heading || b.text || b.caption || (b.groups && b.groups.map((g) => g.name).join(', ')) || (b.items && `${b.items.length} entries`) || (b.links && `${b.links.length} links`) || '').slice(0, 80);

async function viewPageEditor(el, id) {
  const [p, files] = await Promise.all([api('GET', `/api/cms/pages/${id}`), api('GET', '/api/files')]);
  S.page = p; S.files = files;
  S.openBlocks = S.openBlocks && S.openBlockPage === id ? S.openBlocks : new Set();
  S.openBlockPage = id;
  el.innerHTML = `
  <p class="small"><a href="#/cms">← Pages</a></p>
  <div class="between" style="margin-bottom:14px"><div><h1 class="t" id="pg-title">${esc(p.draft.title)}</h1><div class="row">${statusPill(p)} <span class="muted small" id="save-state">All changes saved as draft</span></div></div>
  <div class="row">
    <a class="btn" href="/preview/${p.id}" target="_blank">Preview ↗</a>
    ${p.status === 'published' ? '<button class="btn danger" data-act="unpublish">Unpublish</button>' : ''}
    <button class="btn accent" data-act="publish">Publish${p.status === 'published' ? ' changes' : ''}</button>
  </div></div>
  <div class="editor">
    <div id="pg-left"></div>
    <div class="preview" id="pv"><div class="bar"><span class="dots"><i></i><i></i><i></i></span><span class="url">/preview/${esc(p.id)} — draft (noindex, owner only)</span><div class="seg"><button class="on" data-act="pv-size" data-s="d">Desktop</button><button data-act="pv-size" data-s="m">Mobile</button></div></div><iframe id="pv-frame" src="/preview/${esc(p.id)}" title="Draft preview"></iframe></div>
  </div>`;
  renderLeft();
}
function renderLeft() {
  const p = S.page; const d = p.draft;
  const base = 'https://surajdhal.com';
  const serpTitle = d.seo.title || `${d.title} — Suraj Dhal`;
  const cnt = (n, lo, hi) => `<span class="count ${!n ? 'bad' : n < lo || n > hi ? 'warn' : ''}">${n} chars · aim ${lo}–${hi}</span>`;
  $('#pg-left').innerHTML = `
  <div class="card" style="margin-bottom:12px"><div id="checks">${checksHtml(p.check)}</div></div>
  <details class="card" style="margin-bottom:12px" ${S.seoOpen ? 'open' : ''} data-act-toggle="seo"><summary><b>Page settings & SEO</b> <span class="muted small">title, URL, meta description, social image</span></summary>
    <div style="margin-top:12px">
    <label class="f"><span>Page title</span><input class="in" data-bind="pg" data-path="title" value="${esc(d.title)}"></label>
    <label class="f"><span>URL</span><div class="row" style="flex-wrap:nowrap"><span class="mono muted">/</span><input class="in mono" data-bind="pg" data-path="slug" value="${esc(d.slug)}" ${p.id === 'pg_home' ? 'disabled' : ''}></div></label>
    <label class="f"><span>SEO title ${cnt((d.seo.title || '').length, 30, 60)}</span><input class="in" data-bind="pg" data-path="seo.title" value="${esc(d.seo.title || '')}" placeholder="${esc(serpTitle)}"></label>
    <label class="f"><span>Meta description ${cnt((d.seo.description || '').length, 70, 160)}</span><textarea class="in" data-bind="pg" data-path="seo.description" style="min-height:64px">${esc(d.seo.description || '')}</textarea></label>
    <div class="serp" id="serp"><div class="u">${base}${d.slug ? ' › ' + esc(d.slug.split('/').join(' › ')) : ''}</div><div class="h">${esc(serpTitle)}</div><div class="d">${esc(d.seo.description || 'No description — search engines will pick text from the page.')}</div></div>
    <p class="small muted" style="margin:6px 0 12px">Approximate search snippet. Search engines may rewrite titles and descriptions.</p>
    <label class="f"><span>Social preview image</span><select class="in" data-bind="pg" data-path="seo.ogImage"><option value="">— site default —</option>${S.files.filter((f) => f.public && /^image/.test(f.mime)).map((f) => `<option value="${f.id}" ${f.id === d.seo.ogImage ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label>
    <label class="f"><span>Canonical URL override <small>(leave empty to use ${base}/${esc(d.slug)})</small></span><input class="in mono" data-bind="pg" data-path="seo.canonical" value="${esc(d.seo.canonical || '')}"></label>
    <label class="check"><input type="checkbox" data-bind="pg" data-kind="bool" data-path="seo.noindex" ${d.seo.noindex ? 'checked' : ''}> Hide from search engines (noindex, removed from sitemap)</label>
    </div></details>
  <div class="between" style="margin:16px 0 8px"><h2 class="s" style="margin:0">Blocks</h2><div class="row"><select class="in" id="add-type" style="width:auto">${Object.entries(BLOCKS).map(([k, b]) => `<option value="${k}">${b.label}</option>`).join('')}</select><button class="btn sm primary" data-act="blk-add">+ Add block</button></div></div>
  ${d.blocks.map((b, i) => { const def = BLOCKS[b.type] || { label: b.type, fields: [] }; const open = S.openBlocks.has(b.id); return `<div class="blk ${b.hidden ? 'hidden' : ''} ${open ? '' : 'closed'}">
    <div class="hd" data-act="blk-toggle" data-id="${b.id}"><span class="ty">${esc(def.label)}</span><span class="sum">${blockSummary(b)}</span>
      <button class="btn sm ghost" data-act="blk-move" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button><button class="btn sm ghost" data-act="blk-move" data-i="${i}" data-d="1" ${i === d.blocks.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button>
      <button class="btn sm ghost" data-act="blk-hide" data-i="${i}" title="${b.hidden ? 'Show' : 'Hide'}">${b.hidden ? '◌' : '◉'}</button><button class="btn sm ghost" data-act="blk-del" data-i="${i}" aria-label="Delete">✕</button></div>
    <div class="bd">${def.note ? `<p class="note small" style="margin-top:0">${esc(def.note)}</p>` : ''}${def.fields.map((f) => fieldEditor(`blocks.${i}`, f)).join('') || '<p class="muted small">No settings.</p>'}</div></div>`; }).join('')}
  <div class="card" style="margin-top:16px"><h2 class="s">Version history</h2>
    ${p.versions.length ? `<table class="tbl"><tbody>${p.versions.map((v) => `<tr><td>${v.live ? '<span class="pill green">live</span>' : ''} ${esc(v.note)}</td><td class="muted small">${fmtDate(v.at)} · ${esc(v.by)}</td><td><button class="btn sm" data-act="restore-ver" data-v="${v.id}">Restore to draft</button></td></tr>`).join('')}</tbody></table>` : '<p class="muted small">Never published.</p>'}
    ${p.status !== 'published' && p.versions.length === 0 ? '<button class="btn sm danger" data-act="del-page" style="margin-top:10px">Delete draft page</button>' : ''}
  </div>`;
}
function checksHtml(c) {
  if (!c) return '';
  return `<div class="between"><b>Pre-publish checks</b>${c.errors.length ? `<span class="pill red">${c.errors.length} blocking</span>` : '<span class="pill green">ready to publish</span>'}</div>
  ${c.errors.map((e) => `<div class="small err" style="margin-top:6px">✕ ${esc(e)}</div>`).join('')}${c.warnings.map((w) => `<div class="small" style="margin-top:6px;color:var(--amber)">! ${esc(w)}</div>`).join('')}`;
}
inputHandlers.pg = (el) => {
  let v = el.value;
  if (el.dataset.kind === 'num') v = v === '' ? null : Number(v);
  if (el.dataset.kind === 'csv') v = v.split(',').map((s) => s.trim()).filter(Boolean);
  if (el.dataset.kind === 'bool') v = el.checked;
  setPath(S.page.draft, el.dataset.path, v);
  if (el.dataset.path === 'title') $('#pg-title').textContent = v;
  if (el.dataset.path.startsWith('seo') || el.dataset.path === 'title' || el.dataset.path === 'slug') { S.seoOpen = true; }
  if (el.dataset.structural) renderLeft();
  savePage();
};
document.addEventListener('change', (e) => { const el = e.target; if (el.matches && el.matches('[data-bind=pg][data-kind=bool]')) inputHandlers.pg(el); });
function savePage() {
  $('#save-state').textContent = 'Saving draft…';
  clearTimeout(S.saveT);
  S.saveT = setTimeout(async () => {
    const d = S.page.draft;
    try {
      const r = await api('PATCH', `/api/cms/pages/${S.page.id}`, { title: d.title, slug: d.slug, seo: d.seo, blocks: d.blocks });
      S.page.check = r.check; Object.assign(S.page, { status: r.summary.status, pendingChanges: r.summary.pendingChanges });
      $('#checks').innerHTML = checksHtml(r.check);
      $('#save-state').textContent = 'Draft saved ' + new Date().toLocaleTimeString('en-IN', { timeZone: TZ });
      const serp = $('#serp'); if (serp) { const t = d.seo.title || `${d.title} — Suraj Dhal`; serp.querySelector('.h').textContent = t; serp.querySelector('.d').textContent = d.seo.description || 'No description — search engines will pick text from the page.'; }
      const fr = $('#pv-frame'); if (fr) { const y = fr.contentWindow ? fr.contentWindow.scrollY : 0; fr.onload = () => { try { fr.contentWindow.scrollTo(0, y); } catch (_) { /* */ } }; fr.src = `/preview/${S.page.id}?t=${Date.now()}`; }
    } catch (e) { $('#save-state').textContent = 'Not saved'; fail(e); }
  }, 450);
}
A['blk-toggle'] = (el, e) => { if (e.target.closest('button')) return; const id = el.dataset.id; S.openBlocks.has(id) ? S.openBlocks.delete(id) : S.openBlocks.add(id); el.parentElement.classList.toggle('closed'); };
A['blk-add'] = () => { const t = $('#add-type').value; const b = { id: 'blk_' + Math.random().toString(16).slice(2, 10), type: t, hidden: false, ...BLOCKS[t].make() }; S.page.draft.blocks.push(b); S.openBlocks.add(b.id); renderLeft(); savePage(); };
A['blk-move'] = (b) => { const i = +b.dataset.i; const j = i + +b.dataset.d; const bl = S.page.draft.blocks; [bl[i], bl[j]] = [bl[j], bl[i]]; renderLeft(); savePage(); };
A['blk-hide'] = (b) => { const bl = S.page.draft.blocks[+b.dataset.i]; bl.hidden = !bl.hidden; renderLeft(); savePage(); };
A['blk-del'] = (b) => { if (!confirm('Remove this block from the draft? (Published versions are not affected.)')) return; S.page.draft.blocks.splice(+b.dataset.i, 1); renderLeft(); savePage(); };
A['list-add'] = (b) => { const arr = getPath(S.page.draft, b.dataset.path) || []; arr.push({}); setPath(S.page.draft, b.dataset.path, arr); renderLeft(); };
A['list-del'] = (b) => { const arr = getPath(S.page.draft, b.dataset.path); arr.splice(+b.dataset.i, 1); renderLeft(); savePage(); };
A['pv-size'] = (b) => { $$('[data-act=pv-size]').forEach((x) => x.classList.toggle('on', x === b)); $('#pv').classList.toggle('mobile', b.dataset.s === 'm'); };
A.publish = () => {
  const c = S.page.check || { errors: [], warnings: [] };
  modal(`<h2>Publish “${esc(S.page.draft.title)}”</h2>
  ${c.errors.length ? `<div class="note red">${c.errors.map((e) => `<div>✕ ${esc(e)}</div>`).join('')}</div><p class="small muted">Fix these first. The server enforces the same checks.</p>` : `<p>This creates a new immutable version and makes it live at <code>/${esc(S.page.draft.slug)}</code>. The sitemap and navigation update immediately.</p>${c.warnings.length ? `<div class="note amber small">${c.warnings.map((w) => `<div>! ${esc(w)}</div>`).join('')}</div>` : ''}`}
  <form data-form="do-publish" style="margin-top:12px"><label class="f"><span>Version note</span><input class="in" name="note" placeholder="What changed?"></label><div class="row"><button class="btn accent" ${c.errors.length ? 'disabled' : ''}>Publish now</button><button type="button" class="btn ghost" data-act="close">Cancel</button></div></form>`);
};
A['do-publish'] = async (f, d) => {
  try { const r = await api('POST', `/api/cms/pages/${S.page.id}/publish`, d); closeModal(); toast(`Published ${r.url}`); petals(); render(); }
  catch (e) { if (e.data && e.data.errors) { closeModal(); S.page.check = e.data; $('#checks').innerHTML = checksHtml(e.data); toast('Publishing blocked by server checks', true); } else throw e; }
};
A.unpublish = async () => { if (!confirm('Unpublish? The page will 404 publicly and leave the sitemap and navigation right away.')) return; const r = await api('POST', `/api/cms/pages/${S.page.id}/unpublish`, {}); toast(r.note); render(); };
A['restore-ver'] = async (b) => { const r = await api('POST', `/api/cms/pages/${S.page.id}/restore`, { versionId: b.dataset.v }); toast(r.note); render(); };
A['del-page'] = async () => { if (!confirm('Delete this draft page?')) return; await api('DELETE', `/api/cms/pages/${S.page.id}`); location.hash = '#/cms'; };

// ───────────────────────────────────────────── CMS: theme, navigation & identity
async function viewSite(el) {
  const [s, files] = await Promise.all([api('GET', '/api/cms/site'), api('GET', '/api/files')]);
  S.site = s; S.files = files;
  el.innerHTML = `<div class="between" style="margin-bottom:14px"><div><h1 class="t">Theme, navigation & identity</h1><div class="row">${s.pending ? '<span class="pill amber">unpublished changes</span>' : '<span class="pill green">in sync with live site</span>'} <span class="muted small" id="site-state"></span></div></div>
  <div class="row"><button class="btn accent" data-act="site-publish">Publish site settings</button></div></div>
  <div class="editor"><div id="site-left"></div>
  <div class="preview"><div class="bar"><span class="dots"><i></i><i></i><i></i></span><span class="url">Home page with draft settings</span></div><iframe id="site-frame" src="/preview/pg_home" title="Preview"></iframe></div></div>`;
  renderSiteLeft();
}
function renderSiteLeft() {
  const d = S.site.draft; const t = d.theme;
  const pv = { dawn: ['linear-gradient(180deg,#17163A,#4A2C6C 60%,#E58A3B)', '#FFF6EA'], paper: ['linear-gradient(180deg,#2A2018,#7A3E22 60%,#E5A35A)', '#FFF4E6'], mist: ['linear-gradient(180deg,#0E2633,#25606F 60%,#B9D3C6)', '#F2FBF8'], ink: ['linear-gradient(180deg,#07061A,#1D1A44 60%,#5A3570)', '#F4EEFF'] };
  $('#site-left').innerHTML = `
  <div class="card" style="margin-bottom:12px"><h2 class="s">Theme</h2>
    <div class="swatches" style="margin-bottom:12px">${Object.entries(pv).map(([k, [bg, fg]]) => `<div class="swatch ${t.preset === k ? 'on' : ''}" data-act="theme" data-k="preset" data-v="${k}"><div class="pv" style="background:${bg};color:${fg};font-family:var(--serif);font-weight:700">Aa <span style="margin-left:auto;width:14px;height:14px;border-radius:50%;background:${t.brand}"></span></div><b class="small">${k}</b></div>`).join('')}</div>
    <div class="grid g2" style="gap:10px">
      <label class="f"><span>Brand color</span><div class="row" style="flex-wrap:nowrap"><input type="color" value="${esc(t.brand)}" data-bind="site" data-path="theme.brand" style="width:44px;height:34px;border:1px solid var(--line);border-radius:6px;padding:2px"><input class="in mono" value="${esc(t.brand)}" data-bind="site" data-path="theme.brand"></div><small class="muted" id="contrast"></small></label>
      <label class="f"><span>Typography</span><select class="in" data-bind="site" data-path="theme.font">${[['editorial', 'Bricolage + Atkinson Hyperlegible'], ['modern', 'System sans'], ['classic', 'Georgia serif']].map(([o, l]) => `<option value="${o}" ${t.font === o ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="f"><span>Motion</span><select class="in" data-bind="site" data-path="theme.motion">${[['expressive', 'Expressive — wheel turns, petals of light, marquee'], ['subtle', 'Subtle — entrances only, nothing loops'], ['off', 'Off — completely still']].map(([o, l]) => `<option value="${o}" ${(t.motion || 'expressive') === o ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="f"><span>Content width</span><select class="in" data-bind="site" data-path="theme.width">${['narrow', 'regular', 'wide'].map((o) => `<option ${t.width === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
      <label class="f"><span>Section spacing</span><select class="in" data-bind="site" data-path="theme.spacing">${['compact', 'comfortable', 'airy'].map((o) => `<option ${t.spacing === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
      <label class="f"><span>Buttons</span><select class="in" data-bind="site" data-path="theme.buttons">${['solid', 'outline', 'pill'].map((o) => `<option ${t.buttons === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
    </div>
    <p class="small muted">Visitors who turn on “reduce motion” on their device always get the still version. Design guardrails: if the brand color fails 4.5:1 contrast for links, the site falls back to the text color; button text flips to dark automatically. No custom CSS or scripts — by design.</p>
  </div>
  <div class="card" style="margin-bottom:12px"><h2 class="s">Navigation</h2>
    ${d.nav.map((n, i) => `<div class="row" style="margin-bottom:6px;flex-wrap:nowrap"><input class="in" value="${esc(n.label)}" data-bind="site" data-path="nav.${i}.label" style="max-width:150px"><input class="in mono" value="${esc(n.href)}" data-bind="site" data-path="nav.${i}.href"><button class="btn sm ghost" data-act="nav-move" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''}>↑</button><button class="btn sm ghost" data-act="nav-del" data-i="${i}">✕</button></div>`).join('')}
    <div class="row" style="margin-top:8px"><select class="in" id="nav-add" style="max-width:260px">${S.site.pages.map((p) => `<option value="${esc(p.href)}">${esc(p.title)} — ${esc(p.href)}</option>`).join('')}</select><button class="btn sm" data-act="nav-add">+ Add published page</button></div>
  </div>
  <div class="card" style="margin-bottom:12px"><h2 class="s">Identity & canonical domain</h2>
    <label class="f"><span>Site title</span><input class="in" value="${esc(d.title)}" data-bind="site" data-path="title"></label>
    <label class="f"><span>Person name (JSON-LD)</span><input class="in" value="${esc(d.person.name)}" data-bind="site" data-path="person.name"></label>
    <label class="f"><span>Job title (JSON-LD)</span><input class="in" value="${esc(d.person.jobTitle || '')}" data-bind="site" data-path="person.jobTitle"></label>
    <label class="f"><span>Location</span><input class="in" value="${esc(d.person.location || '')}" data-bind="site" data-path="person.location"></label>
    <label class="f"><span>Verified profile links (sameAs) <small>one https URL per line — only profiles you control</small></span><textarea class="in mono" data-bind="site" data-kind="lines" data-path="person.sameAs" style="min-height:60px">${esc((d.person.sameAs || []).join('\n'))}</textarea></label>
    <label class="f"><span>Canonical domain</span><input class="in mono" value="${esc(d.canonicalDomain)}" data-bind="site" data-path="canonicalDomain"></label>
    <label class="check"><input type="checkbox" data-bind="site" data-kind="bool" data-path="canonicalVerified" ${d.canonicalVerified ? 'checked' : ''}> I confirmed this is the live production host (https, preferred www/non-www)</label>
    <label class="f" style="margin-top:12px"><span>Footer text</span><input class="in" value="${esc(d.footer.text)}" data-bind="site" data-path="footer.text"></label>
  </div>
  <div class="card"><h2 class="s">Settings history</h2><table class="tbl"><tbody>${S.site.versions.map((v) => `<tr><td>${esc(v.note)}</td><td class="muted small">${fmtDate(v.at)}</td><td><button class="btn sm" data-act="site-restore" data-v="${v.id}">Restore to draft</button></td></tr>`).join('')}</tbody></table></div>`;
}
inputHandlers.site = (el) => {
  let v = el.type === 'checkbox' ? el.checked : el.value;
  if (el.dataset.kind === 'lines') v = el.value.split('\n').map((s) => s.trim()).filter(Boolean);
  setPath(S.site.draft, el.dataset.path, v);
  if (el.dataset.path === 'theme.brand') $$('[data-path="theme.brand"]').forEach((x) => { if (x !== el && /^#[0-9a-f]{6}$/i.test(v)) x.value = v; });
  saveSite();
};
document.addEventListener('change', (e) => { const el = e.target; if (el.matches && el.matches('[data-bind=site][type=checkbox]')) inputHandlers.site(el); });
function saveSite() {
  $('#site-state').textContent = 'Saving…';
  clearTimeout(S.siteT);
  S.siteT = setTimeout(async () => {
    const d = S.site.draft;
    if (!/^#[0-9a-f]{6}$/i.test(d.theme.brand)) { $('#site-state').textContent = 'Brand color must be #rrggbb'; return; }
    try {
      const r = await api('PATCH', '/api/cms/site', { title: d.title, theme: d.theme, nav: d.nav, person: d.person, canonicalDomain: d.canonicalDomain, canonicalVerified: d.canonicalVerified, footer: d.footer });
      $('#site-state').textContent = 'Draft saved — publish to apply';
      $('#contrast').innerHTML = `Contrast on background ${r.contrast.brandOnBg}:1 ${r.contrast.brandOnBg >= 4.5 ? '✓' : '<b style="color:var(--amber)">low → links use text color</b>'} · with white text ${r.contrast.brandWithWhite}:1`;
      $('#site-frame').src = '/preview/pg_home?t=' + Date.now();
    } catch (e) { $('#site-state').textContent = 'Not saved'; fail(e); }
  }, 450);
}
A.theme = (b) => { S.site.draft.theme[b.dataset.k] = b.dataset.v; renderSiteLeft(); saveSite(); };
A['nav-move'] = (b) => { const n = S.site.draft.nav; const i = +b.dataset.i; [n[i - 1], n[i]] = [n[i], n[i - 1]]; renderSiteLeft(); saveSite(); };
A['nav-del'] = (b) => { S.site.draft.nav.splice(+b.dataset.i, 1); renderSiteLeft(); saveSite(); };
A['nav-add'] = () => { const href = $('#nav-add').value; const p = S.site.pages.find((x) => x.href === href); S.site.draft.nav.push({ label: p.title, href }); renderSiteLeft(); saveSite(); };
A['site-publish'] = async () => { await api('POST', '/api/cms/site/publish', { note: 'Theme/navigation update' }); toast('Site settings published'); petals(); render(); };
A['site-restore'] = async (b) => { await api('POST', '/api/cms/site/restore', { versionId: b.dataset.v }); toast('Restored into draft — publish to apply'); render(); };

// ───────────────────────────────────────────── Visibility agent
const FLOW = ['Discover', 'Diagnose', 'Prioritize', 'Propose', 'Approve', 'Implement', 'Validate', 'Measure', 'Learn'];
async function viewAgent(el) {
  const s = await api('GET', '/api/seo'); S.seo = s;
  const a = s.audit;
  const sevs = ['critical', 'high', 'medium', 'low', 'info'];
  const count = (sv) => a ? a.findings.filter((f) => f.severity === sv).length : 0;
  const taskFor = (fid) => s.tasks.find((t) => t.findingId === fid && !['rejected', 'rolled_back'].includes(t.status));
  el.innerHTML = `
  <div class="between"><div><h1 class="t">Visibility agent</h1><p class="sub">Audits the public site the way a crawler sees it, explains each issue with evidence and a confidence label, and proposes the smallest useful fix. It can write CMS drafts after you approve — it can never publish.</p></div>
  <div class="row"><button class="btn primary" data-act="run-audit">▶ Run audit now</button></div></div>
  <div class="flow">${FLOW.map((x, i) => `<span class="${i < 4 ? 'on' : ''}">${x}</span>`).join('')}</div>
  ${a ? `
  <div class="grid g4" style="grid-template-columns:repeat(6,minmax(0,1fr));margin-bottom:14px">
    ${sevs.map((sv) => `<div class="tile"><div class="k">${sv}</div><div class="v">${count(sv)}</div></div>`).join('')}
    <div class="tile"><div class="k">resolved</div><div class="v" style="color:var(--green)">${a.resolved.length}</div><div class="d">since previous audit</div></div>
  </div>
  <div class="grid g2" style="margin-bottom:14px">
    <div class="card"><h2 class="s">This audit</h2><dl class="kv"><dt>Run</dt><dd>${fmtDate(a.at)} by ${esc(a.actor)}</dd><dt>Pages crawled</dt><dd>${a.pagesInspected.map((p) => `<a href="${esc(p)}" target="_blank" class="mono">${esc(p)}</a>`).join(', ')}</dd><dt>HTTP requests</dt><dd>${a.requests}</dd><dt>Checks</dt><dd>${a.tools.join(' · ')}</dd></dl></div>
    <div class="card"><h2 class="s">Limitations — stated, not hidden</h2><ul class="small" style="margin:0;padding-left:18px">${a.limitations.map((l) => `<li>${esc(l)}</li>`).join('')}</ul><p class="small muted" style="margin:8px 0 0">The agent never invents impressions, rankings or citations. Missing data is reported as <b>Unknown</b>.</p></div>
  </div>
  <div class="card tight">${a.findings.map((f, fi) => { const t = taskFor(f.id); return `<div class="finding" style="--i:${Math.min(fi, 16)}"><span class="sev ${f.severity}"></span><div class="body">
    <div class="between"><div><b>${esc(f.title)}</b> <span class="muted small mono">${esc(f.url)}</span></div><div class="row">${sevPill(f.severity)} ${confPill(f.confidence)} <span class="pill" title="Impact × confidence × urgency ÷ effort">${f.priority === 999 ? 'bypasses scoring' : 'priority ' + f.priority}</span></div></div>
    <div class="small" style="margin:4px 0"><span class="muted">${esc(f.category)} ·</span> ${esc(f.recommendation)}</div>
    ${f.proposal ? `<div class="small" style="margin:6px 0;padding:6px 10px;background:#faf8f3;border-radius:6px;border:1px solid var(--line2)"><b>Proposed ${esc(f.proposal.field)}:</b> “${esc(f.proposal.value)}”</div>` : ''}
    <div class="row"><details><summary>Evidence (${f.evidence.length})</summary><ul class="small mono" style="margin:4px 0;padding-left:18px">${f.evidence.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></details>
    <span style="flex:1"></span>${t ? `<a class="btn sm" href="#/agent/tasks">Task ${esc(t.task_id)} · ${esc(t.status)}</a>` : (f.severity === 'info' && !f.proposal ? '' : `<button class="btn sm" data-act="mk-task" data-f="${f.id}">${f.proposal ? 'Propose change →' : 'Track as task'}</button>`)}</div>
  </div></div>`; }).join('') || '<div class="empty">No open findings. 🎉</div>'}</div>
  ${a.resolved.length ? `<h2 class="s" style="margin-top:18px">Resolved since the previous audit</h2><div class="card tight">${a.resolved.map((f) => `<div class="finding"><span class="sev low"></span><div class="body"><s>${esc(f.title)}</s> <span class="muted small mono">${esc(f.url)}</span></div></div>`).join('')}</div>` : ''}
  <h2 class="s" style="margin-top:18px">Audit history</h2><div class="card tight"><table class="tbl"><thead><tr><th>When</th><th>Open</th><th>Critical</th><th>Resolved</th></tr></thead><tbody>${s.history.map((h) => `<tr><td>${fmtDate(h.at)}</td><td>${h.open}</td><td>${h.critical}</td><td>${h.resolved}</td></tr>`).join('')}</tbody></table></div>
  ` : '<div class="card empty">No audit yet. Press <b>Run audit now</b>. It takes a second — it only crawls your local public site.</div>'}`;
}
A['run-audit'] = async (b) => {
  b.disabled = true; b.textContent = 'Crawling…';
  const urls = ['/robots.txt', '/sitemap.xml', '/', '/about', '/projects', '/notes', '/contact', '/vault (must be noindex)', 'private-value leak check'];
  const box = document.createElement('div'); box.className = 'scan';
  box.innerHTML = `<div class="radar" aria-hidden="true"></div><div><b style="font-family:var(--serif);font-size:20px">Crawling your public site</b><ul>${urls.map((u, i) => `<li style="animation-delay:${i * 140}ms">GET ${esc(u)}</li>`).join('')}</ul></div>`;
  const flow = $('.flow'); if (flow) flow.after(box);
  const [a] = await Promise.all([api('POST', '/api/seo/audit', {}), new Promise((r) => setTimeout(r, motionOn() ? 1500 : 0))]);
  toast(`Audit complete: ${a.findings.length} open findings, ${a.resolved.length} resolved`); render();
};
A['mk-task'] = async (b) => { const t = await api('POST', '/api/seo/tasks', { findingId: b.dataset.f }); toast(`${t.task_id} created — awaiting your approval`); location.hash = '#/agent/tasks'; };

const TASK_STATES = ['awaiting_approval', 'approved', 'implemented', 'measuring', 'completed'];
async function viewAgentTasks(el) {
  const s = await api('GET', '/api/seo'); S.seo = s;
  const pagesBySlug = await api('GET', '/api/cms/pages');
  const pageFor = (url) => pagesBySlug.find((p) => '/' + p.slug === url);
  el.innerHTML = `
  <h1 class="t">Tasks & approvals</h1>
  <p class="sub">Each change moves through explicit states. A missing approval is never treated as approval. The agent writes drafts; you publish; the agent validates the live HTML.</p>
  <div class="flow">${FLOW.map((x, i) => `<span class="${i >= 3 && i <= 7 ? 'on' : ''}">${x}</span>`).join('')}</div>
  ${s.tasks.length ? s.tasks.map((t) => {
    const idx = TASK_STATES.indexOf(t.status === 'validation_failed' ? 'implemented' : t.status);
    const pg = pageFor(t.affected_urls[0]);
    return `<div class="card" style="margin-bottom:12px">
      <div class="between"><div><span class="mono muted">${esc(t.task_id)}</span> <b>${esc(t.title)}</b> <span class="mono small muted">${esc(t.affected_urls.join(', '))}</span></div><div class="row">${sevPill(t.priority)} <span class="pill ${t.status === 'validation_failed' || t.status === 'rejected' ? 'red' : t.status === 'measuring' || t.status === 'completed' ? 'green' : t.status === 'awaiting_approval' ? 'amber' : 'blue'}">${esc(t.status.replace(/_/g, ' '))}</span></div></div>
      <div class="states">${TASK_STATES.map((st, i) => `<i class="${i < idx ? 'done' : i === idx ? (t.status === 'validation_failed' ? 'bad' : 'now') : ''}">${st.replace(/_/g, ' ')}</i>`).join('')}${['rejected', 'rolled_back'].includes(t.status) ? `<i class="bad">${t.status.replace('_', ' ')}</i>` : ''}</div>
      <div class="small">${esc(t.recommended_action)}</div>
      ${t.proposal ? (t.status === 'awaiting_approval'
        ? `<form data-form="approve-task" style="margin-top:10px"><input type="hidden" name="id" value="${esc(t.task_id)}"><label class="f"><span>Proposed ${esc(t.proposal.field)} — edit before approving if needed</span><textarea class="in" name="value" style="min-height:56px">${esc(t.proposal.value)}</textarea></label>${t.assumptions.length ? `<p class="small" style="color:var(--violet)">${esc(t.assumptions.join(' '))}</p>` : ''}<div class="row"><button class="btn accent">Approve</button><button type="button" class="btn ghost" data-act="task" data-a="reject" data-id="${esc(t.task_id)}">Reject</button></div></form>`
        : `<div class="small" style="margin-top:8px;padding:6px 10px;background:#faf8f3;border-radius:6px"><b>${esc(t.proposal.field)}:</b> “${esc(t.proposal.value)}”</div>`) : (t.status === 'awaiting_approval' ? `<div class="row" style="margin-top:10px"><button class="btn accent" data-act="task" data-a="approve" data-id="${esc(t.task_id)}">Approve</button><button class="btn ghost" data-act="task" data-a="reject" data-id="${esc(t.task_id)}">Reject</button></div><p class="small muted">No automatic change — fix it yourself in the CMS, then re-run the audit.</p>` : '')}
      ${t.status === 'approved' && t.proposal ? `<div class="row" style="margin-top:10px"><button class="btn primary" data-act="task" data-a="implement" data-id="${esc(t.task_id)}">Let the agent write the draft</button><span class="small muted">Writes to the CMS draft only — nothing goes live.</span></div>` : ''}
      ${['implemented', 'validation_failed'].includes(t.status) ? `<div class="row" style="margin-top:10px">${pg && t.proposal && t.proposal.kind !== 'file_alt' ? `<a class="btn accent" href="#/cms/page/${pg.id}">Review & publish in CMS →</a>` : ''}<button class="btn" data-act="task" data-a="validate" data-id="${esc(t.task_id)}">Validate live page</button><button class="btn ghost" data-act="task" data-a="rollback" data-id="${esc(t.task_id)}">Roll back</button></div>${t.validation_detail ? `<p class="small ${t.status === 'validation_failed' ? 'err' : ''}" style="margin-top:6px">${esc(t.validation_detail)}</p>` : ''}` : ''}
      ${t.status === 'measuring' ? `<div class="note green small" style="margin-top:10px">${esc(t.validation_detail)} Measuring since ${fmtDate(t.measuring_since, { date: 1 })}: <b>${esc(t.measurement_plan.metric)}</b>, ${esc(t.measurement_plan.window)}. Baseline: ${esc(t.measurement_plan.baseline)}.</div><div class="row" style="margin-top:8px"><button class="btn sm" data-act="task" data-a="complete" data-id="${esc(t.task_id)}">Mark complete</button><button class="btn sm ghost" data-act="task" data-a="rollback" data-id="${esc(t.task_id)}">Roll back</button></div>` : ''}
      <details style="margin-top:8px"><summary class="small muted">History, evidence, rollback plan</summary><div class="timeline-mini">${t.history.map((h) => `<div>${fmtDate(h.at)} — ${esc(h.status)} <span class="muted">by ${esc(h.by)}</span></div>`).join('')}</div><p class="small"><b>Evidence:</b> ${esc(t.evidence.join('; '))}</p><p class="small"><b>Expected outcome:</b> ${esc(t.expected_outcome)}</p><p class="small"><b>Rollback:</b> ${esc(t.rollback_plan)}</p></details>
    </div>`; }).join('') : '<div class="card empty">No tasks yet. Open the <a href="#/agent">audit</a> and press “Propose change” on a finding.</div>'}
  <h2 class="s" style="margin-top:22px">Change log</h2>
  <div class="card tight"><table class="tbl"><thead><tr><th>When</th><th>Task</th><th>URL</th><th>Change</th><th>Before → after</th><th>Target</th><th>Validation</th></tr></thead><tbody>${s.changes.length ? s.changes.map((c) => `<tr><td class="small">${fmtDate(c.implemented_at)}</td><td class="mono">${esc(c.task_id)}</td><td class="mono">${esc(c.changed_url)}</td><td>${esc(c.change_type)}</td><td class="small"><span class="muted">“${esc(c.previous_value || '(empty)')}”</span><br>→ “${esc(c.new_value)}”</td><td class="small">${esc(c.target)}</td><td>${c.rollback_reference ? '<span class="pill">rolled back</span>' : c.validation_result ? `<span class="pill ${c.validation_result === 'passed' ? 'green' : 'red'}">${esc(c.validation_result)}</span>` : '<span class="pill">pending</span>'}</td></tr>`).join('') : '<tr><td colspan="7" class="empty">No changes yet.</td></tr>'}</tbody></table></div>`;
}
A.task = async (b) => { const t = await api('POST', `/api/seo/tasks/${b.dataset.id}/${b.dataset.a}`, {}); toast(`${t.task_id}: ${t.status.replace(/_/g, ' ')}${t.validation_detail && t.status === 'validation_failed' ? ' — publish the draft first' : ''}`, t.status === 'validation_failed'); render(); };
A['approve-task'] = async (f, d) => { await api('POST', `/api/seo/tasks/${d.id}/approve`, { value: d.value }); toast('Approved'); render(); };

async function viewAgentData(el) {
  const s = await api('GET', '/api/seo'); const g = s.gsc;
  el.innerHTML = `
  <h1 class="t">Search data</h1>
  <p class="sub">Measurement uses only real exports or connected APIs. Until something is connected, every search metric is <b>Unknown</b>.</p>
  <div class="grid g2">
    <div class="card"><h2 class="s">Google Search Console</h2>
      ${g ? `<p>${g.sample ? '<span class="pill amber">SAMPLE DATA — for trying the workflow, not real performance</span><br>' : ''}Imported <b>${g.rows}</b> query rows from <code>${esc(g.source)}</code> on ${fmtDate(g.importedAt)}.</p>
        <div class="grid g2" style="gap:10px"><div class="tile"><div class="k">Non-branded</div><div class="v">${g.nonBranded.clicks}</div><div class="d">clicks · ${g.nonBranded.impressions} impressions</div></div><div class="tile"><div class="k">Branded (your name)</div><div class="v">${g.branded.clicks}</div><div class="d">clicks · ${g.branded.impressions} impressions</div></div></div>
        <button class="btn sm danger" data-act="gsc-clear" style="margin-top:10px">Remove imported data</button>`
        : '<p class="note amber">Not connected. Verify your domain in Search Console, then export <b>Performance → Queries</b> as CSV and import it here.</p>'}
      <div class="row" style="margin-top:12px"><label class="btn primary">Import Queries.csv<input type="file" accept=".csv,text/csv" hidden data-change="gsc-file"></label><button class="btn ghost" data-act="gsc-sample">Load labelled sample</button></div>
    </div>
    <div class="card"><h2 class="s">AI citation visibility</h2><p class="muted">Unknown. No AI-search reporting source is connected.</p><p class="small">When available, Bing Webmaster Tools’ AI performance report can show citations for your pages. Citation counts are platform-specific and are not clicks or rankings — the agent will never infer them from ordinary organic traffic.</p></div>
  </div>
  ${g ? `<h2 class="s" style="margin-top:18px">Top non-branded queries</h2><div class="card tight"><table class="tbl"><thead><tr><th>Query</th><th class="num">Clicks</th><th class="num">Impressions</th><th class="num">CTR</th><th class="num">Avg. position</th></tr></thead><tbody>${g.top.map((r) => `<tr><td>${esc(r.query)}</td><td class="num">${r.clicks}</td><td class="num">${r.impressions}</td><td class="num">${r.impressions ? (r.clicks / r.impressions * 100).toFixed(1) + '%' : '—'}</td><td class="num">${r.position ?? '—'}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
}
A['gsc-file'] = async (input) => { const f = input.files[0]; if (!f) return; await api('POST', '/api/seo/gsc?name=' + encodeURIComponent(f.name), await f.text(), { type: 'text/csv' }); toast('Imported'); render(); };
A['gsc-sample'] = async () => {
  const csv = 'Top queries,Clicks,Impressions,CTR,Position\nsuraj dhal,14,40,35%,1.4\nsuraj dhal bhubaneswar,3,9,33%,1.2\nodia screen reader app,2,61,3.3%,14.2\nodia text to speech for blind,1,48,2.1%,18.9\nassistive technology odia,0,37,0%,22.5\npersonal website with private vault,0,22,0%,31.0\nbba student portfolio bhubaneswar,1,19,5.3%,12.7\n';
  await api('POST', '/api/seo/gsc?name=SAMPLE-search-console-queries.csv', csv, { type: 'text/csv' }); toast('Sample loaded — clearly labelled as sample'); render();
};
A['gsc-clear'] = async () => { await api('DELETE', '/api/seo/gsc'); render(); };

function mdLite(t) { return t.split('\n\n').map((b) => { if (/^# /.test(b)) return `<h1>${esc(b.slice(2))}</h1>`; if (/^## /.test(b)) return `<h2>${esc(b.slice(3))}</h2>`; const inl = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/_(.+?)_/g, '<i>$1</i>'); if (/^(- |\d+\. )/.test(b)) { const ordered = /^\d+\./.test(b); return `<${ordered ? 'ol' : 'ul'}>${b.split('\n').map((l) => `<li>${inl(l.replace(/^(- |\d+\. )/, ''))}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`; } return `<p>${inl(b)}</p>`; }).join(''); }
async function viewAgentReport(el) {
  const r = await api('GET', '/api/seo/report');
  el.innerHTML = `<div class="between"><div><h1 class="t">Report</h1><p class="sub">Generated in the seven-section format required by the agent instructions.</p></div><button class="btn" data-act="copy-report">Copy as Markdown</button></div><div class="card md">${mdLite(r.markdown)}</div>`;
  S.report = r.markdown;
}
A['copy-report'] = async () => { try { await navigator.clipboard.writeText(S.report); toast('Copied'); } catch (_) { toast('Copy failed — select the text manually', true); } };

// ───────────────────────────────────────────── people & sharing
async function viewPeople(el) {
  const p = await api('GET', '/api/people'); S.people = p;
  const resOpts = (t) => (t === 'collection' ? p.resources.collections.map((c) => [c.id, c.name]) : t === 'record' ? p.resources.records.map((r) => [r.id, `${r.title} — ${r.collection}`]) : p.resources.files.map((f) => [f.id, f.name])).map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('');
  el.innerHTML = `
  <h1 class="t">Sharing & people</h1><p class="sub">Only you can invite people or change access. Up to 5 collaborators. Every change is logged.</p>
  <div class="grid g2">
    <div class="card"><h2 class="s">People</h2><table class="tbl"><tbody>${p.users.map((u) => `<tr><td><b>${esc(u.name)}</b><div class="muted small">${esc(u.email)}</div></td><td><span class="pill ${u.role === 'owner' ? 'dark' : u.role === 'editor' ? 'blue' : 'violet'}">${esc(u.role)}</span></td><td>${u.role === 'owner' ? '' : `<button class="btn sm ${u.active ? 'danger' : ''}" data-act="user-active" data-id="${u.id}" data-v="${u.active ? 0 : 1}">${u.active ? 'Deactivate' : 'Reactivate'}</button>`}</td></tr>`).join('')}</tbody></table></div>
    <div class="card"><h2 class="s">Invite a collaborator</h2>
      <form data-form="invite"><div class="grid g2" style="gap:10px"><label class="f"><span>Email</span><input class="in" name="email" type="email" required></label><label class="f"><span>Role</span><select class="in" name="role"><option>viewer</option><option>editor</option></select></label></div>
      <label class="f"><span>Start with access to collection</span><select class="in" name="scope"><option value="">— nothing yet —</option>${resOpts('collection')}</select></label>
      <button class="btn primary">Create invitation</button></form><div id="invite-out"></div></div>
  </div>
  <h2 class="s" style="margin-top:20px">Access grants</h2>
  <div class="card tight"><table class="tbl"><thead><tr><th>Person</th><th>Resource</th><th>Level</th><th>Effect</th><th>Since</th><th></th></tr></thead><tbody>${p.grants.map((g) => `<tr style="${g.revokedAt ? 'opacity:.5' : ''}"><td>${esc(g.user)}</td><td><span class="pill">${esc(g.resourceType)}</span> ${esc(g.label)}</td><td>${esc(g.level)}</td><td>${g.effect === 'deny' ? '<span class="pill red">deny</span>' : '<span class="pill green">allow</span>'}</td><td class="small muted">${g.revokedAt ? 'revoked ' + ago(g.revokedAt) : ago(g.createdAt)}</td><td>${g.revokedAt ? '' : `<button class="btn sm" data-act="revoke" data-id="${g.id}">Revoke</button>`}</td></tr>`).join('')}</tbody></table></div>
  <div class="card" style="margin-top:12px"><h2 class="s">Add a grant</h2>
    <form data-form="grant" class="row" style="align-items:flex-end">
      <label class="f" style="margin:0"><span>Person</span><select class="in" name="userId">${p.users.filter((u) => u.role !== 'owner').map((u) => `<option value="${u.id}">${esc(u.name)}</option>`).join('')}</select></label>
      <label class="f" style="margin:0"><span>Type</span><select class="in" name="resourceType" data-change="grant-type"><option>collection</option><option>record</option><option>file</option></select></label>
      <label class="f" style="margin:0;flex:1;min-width:200px"><span>Resource</span><select class="in" name="resourceId" id="grant-res">${resOpts('collection')}</select></label>
      <label class="f" style="margin:0"><span>Level</span><select class="in" name="level"><option>view</option><option>edit</option></select></label>
      <label class="f" style="margin:0"><span>Effect</span><select class="in" name="effect"><option>allow</option><option>deny</option></select></label>
      <button class="btn primary">Add</button></form></div>
  <h2 class="s" style="margin-top:20px">Permission inspector</h2>
  <div class="card"><p class="small muted" style="margin-top:0">Ask the server exactly what a person can do with a resource, and which rule decided it.</p>
    <form data-form="inspect" class="row" style="align-items:flex-end">
      <label class="f" style="margin:0"><span>As</span><select class="in" name="user"><option value="anon">Anonymous visitor</option>${p.users.map((u) => `<option value="${u.id}">${esc(u.name)} (${u.role})</option>`).join('')}</select></label>
      <label class="f" style="margin:0"><span>Type</span><select class="in" name="type" data-change="inspect-type"><option>record</option><option>collection</option><option>file</option></select></label>
      <label class="f" style="margin:0;flex:1;min-width:220px"><span>Resource</span><select class="in" name="id" id="inspect-res">${resOpts('record')}</select></label>
      <button class="btn">Check</button></form><div id="inspect-out" style="margin-top:12px"></div></div>
  ${p.invitations.length ? `<h2 class="s" style="margin-top:20px">Invitations</h2><div class="card tight"><table class="tbl"><tbody>${p.invitations.map((i) => `<tr><td>${esc(i.email)}</td><td>${esc(i.role)}</td><td><span class="pill ${i.status === 'pending' ? 'amber' : i.status === 'accepted' ? 'green' : ''}">${esc(i.status)}</span></td><td class="small muted">expires ${fmtDate(i.expiresAt)}</td><td>${i.status === 'pending' ? `<button class="btn sm" data-act="inv-revoke" data-id="${i.id}">Revoke</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
  S.resOpts = resOpts;
}
A['grant-type'] = (s) => { $('#grant-res').innerHTML = S.resOpts(s.value); };
A['inspect-type'] = (s) => { $('#inspect-res').innerHTML = S.resOpts(s.value); };
A.inspect = async (f, d) => { const r = await api('GET', `/api/explain?user=${d.user}&type=${d.type}&id=${d.id}`); $('#inspect-out').innerHTML = `<div class="note ${r.level === 'none' ? 'red' : r.level === 'edit' ? 'green' : 'blue'}"><b>${r.level === 'none' ? 'No access' : r.level === 'edit' ? 'Can view and edit' : 'Can view only'}</b> — ${esc(r.rule)}${r.grant ? ` <span class="mono small">(${esc(r.grant)})</span>` : ''}</div>`; };
A.grant = async (f, d) => { await api('POST', '/api/grants', d); toast(`Grant added (${d.effect})`); render(); };
A.revoke = async (b) => { const r = await api('DELETE', `/api/grants/${b.dataset.id}`); toast(r.note); render(); };
A['user-active'] = async (b) => { await api('PATCH', `/api/users/${b.dataset.id}`, { active: b.dataset.v === '1' }); toast(b.dataset.v === '1' ? 'Reactivated' : 'Deactivated — sessions ended immediately'); render(); };
A['inv-revoke'] = async (b) => { await api('DELETE', `/api/invitations/${b.dataset.id}`); render(); };
A.invite = async (f, d) => {
  const r = await api('POST', '/api/invitations', { email: d.email, role: d.role, scope: d.scope ? [{ resourceType: 'collection', resourceId: d.scope, level: d.role === 'editor' ? 'edit' : 'view' }] : [] });
  const link = location.origin + r.link;
  $('#invite-out').innerHTML = `<div class="note green" style="margin-top:10px"><b>Invitation created.</b> In production this is emailed; here, copy the link (shown once):<div class="mono" style="word-break:break-all;margin-top:6px">${esc(link)}</div><p class="small" style="margin:6px 0 0">${esc(r.note)}</p></div>`;
};

// ───────────────────────────────────────────── automations
async function viewJobs(el) {
  const j = await api('GET', '/api/jobs');
  const pillFor = (s) => ({ scheduled: 'blue', running: 'violet', retrying: 'amber', failed: 'red', completed: 'green', cancelled: '' })[s] || '';
  el.innerHTML = `
  <div class="between"><div><h1 class="t">Automations</h1><p class="sub">Jobs are rows in the database — not just messages in a queue — so pending work survives restarts and restores. The scheduler checks every 5 seconds. Times shown in ${esc(j.timezone)}.</p></div><button class="btn" data-act="refresh">↻ Refresh</button></div>
  <div class="card tight"><table class="tbl"><thead><tr><th>Job</th><th>Type</th><th>Next run</th><th>Repeats</th><th>Status</th><th>Last run</th><th></th></tr></thead><tbody>
  ${j.jobs.map((x) => `<tr><td><b>${esc(x.name)}</b>${x.lastError ? `<div class="small err">${esc(x.lastError)}</div>` : ''}</td><td class="mono small">${esc(x.type)}</td><td class="small">${x.enabled ? `${fmtDate(x.status === 'retrying' ? x.retryAt : x.runAt)}<div class="muted">${ago(x.status === 'retrying' ? x.retryAt : x.runAt)}</div>` : '—'}</td><td>${esc(x.recurrence || 'once')}</td><td><span class="pill ${pillFor(x.status)}">${esc(x.status)}</span>${x.attempts ? ` <span class="small muted">attempt ${x.attempts}/3</span>` : ''}</td><td class="small muted">${ago(x.lastRunAt)}</td>
  <td><div class="row" style="gap:4px;flex-wrap:nowrap"><button class="btn sm" data-act="job-run" data-id="${x.id}">Run now</button><button class="btn sm ghost" data-act="job-toggle" data-id="${x.id}" data-v="${x.enabled ? 0 : 1}">${x.enabled ? 'Disable' : 'Enable'}</button></div></td></tr>`).join('')}
  </tbody></table></div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h2 class="s">New reminder</h2><form data-form="new-job">
      <label class="f"><span>Title</span><input class="in" name="title" required></label>
      <div class="grid g2" style="gap:10px"><label class="f"><span>When</span><input class="in" type="datetime-local" name="runAt" required value="${toLocalInput(new Date(Date.now() + 60000).toISOString())}"></label><label class="f"><span>Repeats</span><select class="in" name="recurrence"><option value="">once</option><option>daily</option><option>weekly</option></select></label></div>
      <label class="check"><input type="checkbox" name="email" checked> Also email me</label><br>
      <label class="check small"><input type="checkbox" name="simulateFailure"> Simulate an email outage on the first attempt (to watch retries)</label>
      <div style="margin-top:12px"><button class="btn primary">Schedule</button></div></form></div>
    <div class="card"><h2 class="s">Email outbox <span class="muted small">(simulated provider)</span></h2>${j.outbox.length ? `<table class="tbl"><tbody>${j.outbox.map((m) => `<tr><td class="small">${esc(m.subject)}<div class="muted">${esc(m.to)}</div></td><td><span class="pill ${m.status === 'sent' ? 'green' : 'red'}">${esc(m.status)}</span>${m.error ? `<div class="small err">${esc(m.error)}</div>` : ''}</td><td class="small muted">${ago(m.at)}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">No emails yet. Reminders fire within a few minutes of starting the server.</p>'}</div>
  </div>
  <h2 class="s" style="margin-top:18px">Run history</h2>
  <div class="card tight"><table class="tbl"><thead><tr><th>Started</th><th>Job</th><th>Attempt</th><th>Outcome</th><th>Message</th><th>Idempotency key</th></tr></thead><tbody>${j.runs.length ? j.runs.map((r) => `<tr><td class="small">${fmtDate(r.startedAt)}</td><td>${esc(r.jobName)}${r.manual ? ' <span class="pill">manual</span>' : ''}</td><td>${r.attempt}</td><td><span class="pill ${r.outcome === 'success' ? 'green' : 'red'}">${esc(r.outcome)}</span></td><td class="small">${esc(r.message || '')}</td><td class="mono small muted">${esc(r.runKey)}</td></tr>`).join('') : '<tr><td colspan="6" class="empty">No runs yet.</td></tr>'}</tbody></table></div>`;
}
A.refresh = () => render();
A['job-run'] = async (b) => { const r = await api('POST', `/api/jobs/${b.dataset.id}/run`, {}); toast(`${r.outcome}: ${r.message}`, r.outcome !== 'success'); render(); };
A['job-toggle'] = async (b) => { await api('PATCH', `/api/jobs/${b.dataset.id}`, { enabled: b.dataset.v === '1' }); render(); };
A['new-job'] = async (f, d) => { await api('POST', '/api/jobs', { ...d, runAt: new Date(d.runAt).toISOString() }); toast('Scheduled'); render(); };

// ───────────────────────────────────────────── backups & export
async function viewBackups(el) {
  const b = await api('GET', '/api/backups');
  el.innerHTML = `
  <div class="between"><div><h1 class="t">Backups & export</h1><p class="sub">Daily snapshot of the database plus a hash manifest of every file. Files are stored by content hash, so ${b.retentionDays} days of snapshots of an unchanged library cost about one copy. Target: RPO 24 h, RTO 24 h.</p></div>
  <div class="row"><button class="btn primary" data-act="backup-run">Back up now</button><a class="btn" href="/api/export">Export everything (JSON)</a></div></div>
  <div class="grid g4" style="margin-bottom:14px">
    <div class="tile"><div class="k">Snapshots kept</div><div class="v">${b.backups.length}</div><div class="d">rolling ${b.retentionDays} days</div></div>
    <div class="tile"><div class="k">Primary files</div><div class="v">${bytes(b.primaryBytes)}</div></div>
    <div class="tile"><div class="k">Backup blob store</div><div class="v">${bytes(b.usage.blobBytes)}</div><div class="d">${b.usage.blobCount} unique objects</div></div>
    <div class="tile"><div class="k">Last verified</div><div class="v" style="font-size:20px;padding:5px 0">${b.backups[0] && b.backups[0].verifiedAt ? (b.backups[0].verified ? '✓ ' : '✕ ') + ago(b.backups[0].verifiedAt) : 'not yet'}</div></div>
  </div>
  <div class="card tight"><table class="tbl"><thead><tr><th>Snapshot</th><th>When</th><th>Files</th><th>New blobs</th><th>Reused</th><th>Verified</th><th></th></tr></thead><tbody>
  ${b.backups.length ? b.backups.map((x) => `<tr><td class="mono small">${esc(x.id)}</td><td class="small">${fmtDate(x.at)} <span class="muted">by ${esc(x.actor)}</span></td><td class="num">${x.files}</td><td class="num">${x.newBlobs} <span class="muted small">(${bytes(x.newBytes)})</span></td><td class="num">${x.reusedBlobs}</td><td>${x.verifiedAt ? (x.verified ? '<span class="pill green">passed</span>' : '<span class="pill red">failed</span>') : '<span class="pill">—</span>'}</td>
  <td><div class="row" style="gap:4px;flex-wrap:nowrap"><button class="btn sm" data-act="backup-verify" data-id="${esc(x.id)}">Verify</button><button class="btn sm danger" data-act="backup-restore" data-id="${esc(x.id)}">Restore</button></div></td></tr>`).join('') : '<tr><td colspan="7" class="empty">No backups yet. The daily job runs a few minutes after start, or press “Back up now”.</td></tr>'}
  </tbody></table></div>
  <div id="verify-out" style="margin-top:14px"></div>
  <div class="card" style="margin-top:14px"><h2 class="s">Portability</h2><p class="small">Export includes collections, schemas, relations, formulas, records, pages with every version, site settings, grants, jobs and file metadata (with a path mapping for each original). Credentials are excluded. Per-collection CSV is on each collection page.</p>
  <div class="row">${S.cols.map((c) => `<a class="btn sm" href="/api/collections/${c.id}/csv">${esc(c.name)}.csv</a>`).join('')}</div></div>
  <div class="note amber" style="margin-top:14px"><b>Prototype limitation:</b> backups live on the same disk as the data. Production must use a separate account or provider with write-only credentials, so the app can never erase every recovery copy (PRD §14.4).</div>`;
}
A['backup-run'] = async () => { const r = await api('POST', '/api/backups/run', {}); toast(`Snapshot ${r.id}: ${r.newBlobs} new, ${r.reusedBlobs} reused`); render(); };
A['backup-verify'] = async (b) => { const r = await api('POST', `/api/backups/${b.dataset.id}/verify`, {}); $('#verify-out').innerHTML = `<div class="card"><h2 class="s">Restore test — ${esc(r.backup)} ${r.ok ? '<span class="pill green">all checks passed</span>' : '<span class="pill red">problems found</span>'}</h2>${r.checks.map((c) => `<div class="small" style="padding:3px 0">${c.ok ? '✓' : '<span class="err">✕</span>'} ${esc(c.name)} ${c.detail ? `<span class="muted">— ${esc(c.detail)}</span>` : ''}</div>`).join('')}</div>`; };
A['backup-restore'] = (b) => modal(`<h2>Restore ${esc(b.dataset.id)}?</h2><p>This replaces the current database and restores file objects from the snapshot. A safety snapshot of the current state is taken first, so this is reversible.</p><form data-form="do-restore"><input type="hidden" name="id" value="${esc(b.dataset.id)}"><label class="f"><span>Type <code>RESTORE</code> to confirm</span><input class="in" name="confirm" autocomplete="off"></label><button class="btn danger">Restore</button></form>`);
A['do-restore'] = async (f, d) => { const r = await api('POST', `/api/backups/${d.id}/restore`, { confirm: d.confirm }); closeModal(); toast(`Restored. Safety snapshot: ${r.safetySnapshot}`); S.me = null; render(); };

// ───────────────────────────────────────────── activity & security
async function viewActivity(el) {
  const list = await api('GET', '/api/activity');
  el.innerHTML = `<h1 class="t">Activity log</h1><p class="sub">Security-sensitive and publishing actions, with actor, target and outcome.</p>
  <div class="card tight"><div class="tablewrap"><table class="tbl"><thead><tr><th>When</th><th>Actor</th><th>Action</th><th>Target</th><th>Outcome</th></tr></thead><tbody>${list.map((a) => `<tr><td class="small">${fmtDate(a.at)}</td><td>${esc(a.actorName)}</td><td class="mono">${esc(a.action)}</td><td class="small">${esc(a.target)}</td><td>${a.outcome === 'ok' ? '<span class="pill green">ok</span>' : `<span class="pill red">${esc(a.outcome)}</span>`}</td></tr>`).join('')}</tbody></table></div></div>`;
}
async function viewSecurity(el) {
  el.innerHTML = `<div class="between"><div><h1 class="t">Security tests</h1><p class="sub">Runs the PRD’s pre-launch security checks against the live API — as an anonymous visitor, as the editor and as the viewer — and reports exactly what the server returned.</p></div><button class="btn primary" data-act="selftest">▶ Run all tests</button></div><div id="st-out">${S.lastSelftest ? stHtml(S.lastSelftest) : '<div class="card empty">Not run yet in this session.</div>'}</div>`;
}
const stHtml = (r) => `<div class="card" style="margin-bottom:12px"><b>${r.passed}/${r.total} passed</b> <span class="muted small">· ${fmtDate(r.at)}</span></div><div class="card tight"><table class="tbl"><thead><tr><th></th><th>Test</th><th>Ref</th><th>What the server did</th></tr></thead><tbody>${r.tests.map((t, i) => `<tr class="pass-row" style="--i:${i}"><td>${t.ok ? '<span class="pill green">pass</span>' : '<span class="pill red">fail</span>'}</td><td>${esc(t.name)}</td><td class="mono small">${esc(t.prd)}</td><td class="small mono">${esc(t.detail || '')}</td></tr>`).join('')}</tbody></table></div>`;
A.selftest = async (b) => { b.disabled = true; b.textContent = 'Running…'; const r = await api('POST', '/api/selftest', {}); S.lastSelftest = r; $('#st-out').innerHTML = stHtml(r); b.disabled = false; b.textContent = '▶ Run all tests'; toast(`${r.passed}/${r.total} security tests passed`, r.passed !== r.total); };

// ───────────────────────────────────────────── boot
setInterval(async () => { if (!S.me) return; try { const m = await api('GET', '/api/me'); if (m.unread !== S.unread) { S.unread = m.unread; const n = $$('.side a.nav[href="#/notifications"]')[0]; if (n) { const badge = n.querySelector('.n'); if (badge) badge.textContent = m.unread || ''; else if (m.unread) n.insertAdjacentHTML('beforeend', `<span class="n">${m.unread}</span>`); } if (m.unread > (S.lastUnread || 0)) toast('New notification'); S.lastUnread = m.unread; } } catch (_) { /* signed out */ } }, 15000);
render();
