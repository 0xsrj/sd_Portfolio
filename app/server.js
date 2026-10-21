'use strict';
/*
  Personal Website + Private Vault + CMS + Visibility Agent — local prototype
  Zero dependencies. Node 18+.  Run:  node server.js   →  http://localhost:4321
*/
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const store = require('./lib/store');
const auth = require('./lib/auth');
const perms = require('./lib/perms');
const R = require('./lib/records');
const { renderPage, render404, contrast } = require('./lib/render');
const agent = require('./lib/agent');
const jobs = require('./lib/jobs');
const backup = require('./lib/backup');
const { uid, now, sha256, slugify, clone, safeUrl, esc } = require('./lib/util');

const PORT = Number(process.env.PORT) || 4321;
const BASE = `http://127.0.0.1:${PORT}`;
const VAULT_DIR = path.join(__dirname, 'public', 'vault');

store.load();
const db = () => store.get();

// ------------------------------------------------------------------ helpers
class HttpError extends Error { constructor(status, msg, extra) { super(msg); this.status = status; this.extra = extra; } }
const deny = (msg = 'Forbidden') => { throw new HttpError(403, msg); };
const notFound = (msg = 'Not found') => { throw new HttpError(404, msg); };
const bad = (msg, extra) => { throw new HttpError(400, msg, extra); };

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', ...headers });
  res.end(body);
}
function json(res, status, obj, extra = {}) {
  send(res, status, JSON.stringify(obj), { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', ...extra });
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []; let n = 0;
    req.on('data', (c) => { n += c.length; if (n > limit) { reject(new HttpError(413, 'Payload too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}
async function jsonBody(req) {
  const b = await readBody(req, 2 * 1024 * 1024);
  if (!b.length) return {};
  try { return JSON.parse(b.toString('utf8')); } catch (_) { bad('Invalid JSON'); }
}
const log = (actor, action, target, outcome = 'ok') => jobs.log(db(), actor, action, target, outcome);
const userById = (id) => db().users.find((u) => u.id === id);
const publicUser = (u) => u && ({ id: u.id, name: u.name, email: u.email, role: u.role, active: u.active });
function requireUser(ctx) { if (!ctx.user) throw new HttpError(401, 'Sign in required'); return ctx.user; }
function requireOwner(ctx) { const u = requireUser(ctx); if (u.role !== 'owner') deny('Only the owner can do this'); return u; }
const liveSnap = (p) => p.publishedVersionId ? p.versions.find((v) => v.id === p.publishedVersionId).snapshot : null;
const fmtBytes = (n) => n > 1e9 ? (n / 1e9).toFixed(2) + ' GB' : n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : (n / 1e3).toFixed(1) + ' KB';

// ------------------------------------------------------------------ public site
function publicRoutes(req, res, url) {
  const D = db();
  const site = D.site.published;
  const p = url.pathname;
  if (p === '/robots.txt') {
    return send(res, 200, `User-agent: *\nAllow: /\nDisallow: /vault\nDisallow: /api/\nDisallow: /preview/\n\nSitemap: ${site.canonicalDomain.replace(/\/$/, '')}/sitemap.xml\n`, { 'Content-Type': 'text/plain; charset=utf-8' });
  }
  if (p === '/sitemap.xml') {
    const base = site.canonicalDomain.replace(/\/$/, '');
    const urls = D.pages.filter((x) => x.publishedVersionId && !liveSnap(x).seo.noindex).map((x) => {
      const v = x.versions.find((y) => y.id === x.publishedVersionId);
      return `<url><loc>${esc(base + (liveSnap(x).slug ? '/' + liveSnap(x).slug : '/'))}</loc><lastmod>${v.at.slice(0, 10)}</lastmod></url>`;
    });
    return send(res, 200, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`, { 'Content-Type': 'application/xml; charset=utf-8' });
  }
  if (p.startsWith('/media/')) {
    const slug = decodeURIComponent(p.slice(7));
    const f = D.files.find((x) => x.public && x.publicSlug === slug);
    if (!f) return send(res, 404, 'Not found', { 'Content-Type': 'text/plain' });
    return send(res, 200, fs.readFileSync(path.join(store.paths.FILES, f.key)), { 'Content-Type': f.mime, 'Cache-Control': 'public, max-age=300', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox" });
  }
  if (p === '/api/public/projects') return json(res, 200, { source: 'publication projection — publishable fields of published records only', items: R.publicProjection(D, 'col_projects') }, { 'X-Robots-Tag': 'noindex' });
  if (p === '/api/public/pages') return json(res, 200, D.pages.filter((x) => x.publishedVersionId).map((x) => ({ slug: liveSnap(x).slug, title: liveSnap(x).title })));
  const slug = decodeURIComponent(p).replace(/^\/+|\/+$/g, '');
  const page = D.pages.find((x) => x.publishedVersionId && liveSnap(x).slug === slug);
  if (!page) return send(res, 404, render404(D, site), { 'Content-Type': 'text/html; charset=utf-8' });
  return send(res, 200, renderPage(D, { snap: liveSnap(page), site, page }), { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=60' });
}

// ------------------------------------------------------------------ CMS helpers
function validateForPublish(D, snap, pageId) {
  const errors = []; const warnings = [];
  if (!snap.title || !snap.title.trim()) errors.push('Page title is required.');
  if (snap.slug !== '' && !/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(snap.slug)) errors.push('URL slug may only use lowercase letters, numbers, hyphens and slashes.');
  if (['vault', 'api', 'preview', 'media', 'sitemap.xml', 'robots.txt'].includes(snap.slug.split('/')[0])) errors.push(`"/${snap.slug}" is a reserved system path.`);
  const clash = D.pages.find((x) => x.id !== pageId && x.publishedVersionId && liveSnap(x).slug === snap.slug);
  if (clash) errors.push(`Another published page already uses /${snap.slug}.`);
  for (const b of snap.blocks) {
    if (b.type === 'image' && !b.hidden) {
      const f = D.files.find((x) => x.id === b.file);
      if (!f) errors.push('An image block points to a file that no longer exists.');
      else if (!f.public) errors.push(`Image “${f.name}” is a PRIVATE vault file. Publish it as public media first (Files → Make public), or pick another image. Selecting a private file never makes it public.`);
      else if (!b.alt && !f.alt) warnings.push(`Image “${f.name}” has no alt text.`);
    }
    for (const l of [...(b.ctas || []), ...(b.links || []), ...(b.button ? [b.button] : [])]) if (l.href && !safeUrl(l.href)) errors.push(`Unsafe or invalid link: ${l.href}`);
  }
  if (snap.seo.ogImage) { const f = D.files.find((x) => x.id === snap.seo.ogImage); if (!f || !f.public) errors.push('Social preview image must be public media.'); }
  if (!snap.seo.description) warnings.push('No meta description. The Visibility Agent will flag this.');
  if (snap.seo.title && snap.seo.title.length > 65) warnings.push('SEO title is longer than ~65 characters.');
  const priv = R.privateValues(D);
  const text = JSON.stringify(snap);
  for (const v of priv) if (text.includes(v)) errors.push('This page contains a value that is stored as PRIVATE in the vault. Remove it before publishing.');
  return { errors: [...new Set(errors)], warnings };
}
function pageSummary(p) {
  const live = liveSnap(p);
  return { id: p.id, title: p.draft.title, slug: p.draft.slug, template: p.template, status: p.publishedVersionId ? 'published' : (p.versions.length ? 'unpublished' : 'draft'), pendingChanges: !!live && JSON.stringify(live) !== JSON.stringify(p.draft), liveSlug: live ? live.slug : null, updatedAt: p.updatedAt, versions: p.versions.length, meta: p.meta || {} };
}

// ------------------------------------------------------------------ API
const routes = [];
const route = (method, pattern, handler) => routes.push({ method, re: new RegExp('^' + pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), handler });

route('POST', '/api/login', async (ctx) => {
  const ip = ctx.req.socket.remoteAddress;
  if (!auth.rateLimit('login:' + ip, 10, 60000)) throw new HttpError(429, 'Too many attempts. Wait a minute.');
  const { email, password } = await jsonBody(ctx.req);
  const u = db().users.find((x) => x.email.toLowerCase() === String(email || '').toLowerCase());
  if (!u || !u.active || !auth.verifyPassword(u, password || '')) { log(email || 'unknown', 'auth.login', 'vault', 'failed'); throw new HttpError(401, 'Email or password is incorrect'); }
  const s = auth.createSession(u.id);
  log(u.id, 'auth.login', 'vault');
  store.save();
  return { status: 200, body: { user: publicUser(u), csrf: s.csrf }, headers: { 'Set-Cookie': `sid=${s.token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800` } };
});
route('POST', '/api/logout', async (ctx) => { auth.destroySession(ctx.token); return { body: { ok: true }, headers: { 'Set-Cookie': 'sid=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' } }; });
route('GET', '/api/me', async (ctx) => {
  const u = requireUser(ctx); const D = db();
  const vis = perms.visibleCollections(D, u);
  return { user: publicUser(u), csrf: ctx.session.csrf, collections: vis.map((v) => { const c = D.collections.find((x) => x.id === v.id); return { id: c.id, name: c.name, icon: c.icon, access: v.access, scope: v.scope }; }), unread: D.notifications.filter((n) => n.userId === u.id && !n.read).length, siteTitle: D.site.published.title };
});

route('GET', '/api/dashboard', async (ctx) => {
  const u = requireUser(ctx); const D = db();
  const visibleRecs = D.records.filter((r) => !r.archived && perms.can(D, u, 'record', r.id, 'view'));
  const tasks = visibleRecs.filter((r) => r.collectionId === 'col_tasks' && r.values.f_t_status !== 'Done').map((r) => R.serialize(D, u, r)).sort((a, b) => String(a.values.f_t_due || '9').localeCompare(String(b.values.f_t_due || '9')));
  const files = D.files.filter((f) => perms.can(D, u, 'file', f.id, 'view'));
  const out = {
    tasks: tasks.slice(0, 6),
    recent: visibleRecs.slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6).map((r) => ({ id: r.id, title: R.titleOf(D, r), collection: D.collections.find((c) => c.id === r.collectionId).name, collectionId: r.collectionId, updatedAt: r.updatedAt })),
    files: files.slice().sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)).slice(0, 5).map((f) => ({ id: f.id, name: f.name, size: f.size, public: f.public })),
    storage: { used: D.files.reduce((a, f) => a + f.size, 0), quota: 100 * 1e9 },
  };
  if (u.role === 'owner') {
    out.drafts = D.pages.map(pageSummary).filter((p) => p.status !== 'published' || p.pendingChanges);
    out.activity = D.activity.slice(0, 8);
    out.backup = D.backups[0] || null;
    out.jobs = { failed: D.jobs.filter((j) => j.status === 'failed').length, next: D.jobs.filter((j) => j.enabled).sort((a, b) => a.runAt.localeCompare(b.runAt))[0] || null };
    const a = D.seo.audits[0];
    out.visibility = a ? { at: a.at, open: a.findings.length, critical: a.findings.filter((f) => f.severity === 'critical').length, top: a.findings.slice(0, 3) } : null;
    out.shared = D.grants.filter((g) => !g.revokedAt).length;
  }
  return out;
});

route('GET', '/api/system', async (ctx) => {
  requireOwner(ctx); const D = db();
  return {
    counts: { collections: D.collections.length, records: D.records.length, files: D.files.length, publicFiles: D.files.filter((f) => f.public).length, pages: D.pages.length, publishedPages: D.pages.filter((p) => p.publishedVersionId).length, publishedProjects: D.records.filter((r) => r.collectionId === 'col_projects' && r.published).length, privateFields: D.collections.reduce((a, c) => a + c.fields.filter((f) => !f.publishable).length, 0), publishableFields: D.collections.reduce((a, c) => a + c.fields.filter((f) => f.publishable).length, 0), users: D.users.length, grants: D.grants.filter((g) => !g.revokedAt).length, jobs: D.jobs.filter((j) => j.enabled).length, backups: D.backups.length, audits: D.seo.audits.length },
    projection: { private: D.records.find((r) => r.id === 'rec_p_ds') ? Object.fromEntries(D.collections.find((c) => c.id === 'col_projects').fields.filter((f) => !['rollup', 'formula'].includes(f.type)).map((f) => [f.name + (f.publishable ? '' : ' 🔒'), D.records.find((r) => r.id === 'rec_p_ds').values[f.id] ?? null])) : {}, public: R.publicProjection(D, 'col_projects').find((x) => x.id === 'rec_p_ds') || null },
    policy: ['Owner can do everything; only the owner manages invitations, grants, schema, publishing and settings.', 'No grant → no access (default deny).', 'The most specific grant wins: record/file grant overrides collection grant.', 'At the same level, deny beats allow.', 'Role caps the level: a viewer can never edit.', 'A relation never grants access to the related record.', 'Public publication is separate from private sharing.'],
  };
});
route('GET', '/api/explain', async (ctx) => {
  requireOwner(ctx); const D = db(); const q = ctx.url.searchParams;
  const u = q.get('user') === 'anon' ? null : userById(q.get('user'));
  return perms.explain(D, u, q.get('type'), q.get('id'));
});

// ---------- collections & records
function colOrThrow(id) { return db().collections.find((c) => c.id === id) || notFound('Collection not found'); }
route('GET', '/api/collections', async (ctx) => {
  const u = requireUser(ctx); const D = db();
  return perms.visibleCollections(D, u).map((v) => { const c = D.collections.find((x) => x.id === v.id); return { ...c, access: v.access, scope: v.scope, count: D.records.filter((r) => r.collectionId === c.id && !r.archived && perms.can(D, u, 'record', r.id, 'view')).length }; });
});
route('POST', '/api/collections', async (ctx) => {
  const u = requireOwner(ctx); const b = await jsonBody(ctx.req); const D = db();
  if (!b.name || !String(b.name).trim()) bad('Name is required');
  const c = { id: uid('col'), name: String(b.name).trim().slice(0, 60), icon: b.icon || '▤', description: b.description || '', fields: [{ id: uid('f'), name: 'Name', type: 'text', required: true, publishable: false }] };
  c.titleField = c.fields[0].id;
  D.collections.push(c); log(u.id, 'schema.collection.create', c.name); store.save();
  return c;
});
route('PATCH', '/api/collections/:id', async (ctx) => {
  const u = requireOwner(ctx); const c = colOrThrow(ctx.params.id); const b = await jsonBody(ctx.req);
  if (b.name) c.name = String(b.name).slice(0, 60);
  if (b.description !== undefined) c.description = String(b.description);
  if (b.icon) c.icon = String(b.icon).slice(0, 2);
  log(u.id, 'schema.collection.update', c.name); store.save(); return c;
});
const FIELD_TYPES = ['text', 'longtext', 'number', 'currency', 'boolean', 'date', 'datetime', 'select', 'multiselect', 'url', 'email', 'phone', 'relation', 'rollup', 'formula', 'file'];
route('POST', '/api/collections/:id/fields', async (ctx) => {
  const u = requireOwner(ctx); const c = colOrThrow(ctx.params.id); const b = await jsonBody(ctx.req); const D = db();
  if (!FIELD_TYPES.includes(b.type)) bad('Unknown field type');
  if (!b.name || c.fields.some((f) => f.name.toLowerCase() === String(b.name).toLowerCase())) bad('Field name is required and must be unique');
  const f = { id: uid('f'), name: String(b.name).slice(0, 40), type: b.type, required: !!b.required, publishable: !!b.publishable };
  if (['select', 'multiselect'].includes(b.type)) f.options = (b.options || []).map(String).filter(Boolean);
  if (b.type === 'relation') { if (!D.collections.find((x) => x.id === b.relationTo)) bad('Pick a collection to relate to'); f.relationTo = b.relationTo; }
  if (b.type === 'formula') { const comp = R.compile(String(b.formula || '')); if (comp.error) bad('Formula error: ' + comp.error); f.formula = String(b.formula); }
  if (b.type === 'rollup') { if (!b.rollup || !D.collections.find((x) => x.id === b.rollup.collection)) bad('Rollup needs a source collection'); f.rollup = b.rollup; }
  c.fields.push(f); log(u.id, 'schema.field.add', `${c.name}.${f.name}`); store.save(); return f;
});
route('PATCH', '/api/collections/:id/fields/:fid', async (ctx) => {
  const u = requireOwner(ctx); const c = colOrThrow(ctx.params.id); const f = c.fields.find((x) => x.id === ctx.params.fid) || notFound(); const b = await jsonBody(ctx.req);
  if (b.name) f.name = String(b.name).slice(0, 40);
  if (b.publishable !== undefined) { f.publishable = !!b.publishable; log(u.id, f.publishable ? 'publication.field.allow' : 'publication.field.block', `${c.name}.${f.name}`); }
  if (b.required !== undefined) f.required = !!b.required;
  if (b.options) f.options = b.options.map(String);
  if (b.formula !== undefined) { const comp = R.compile(String(b.formula)); if (comp.error) bad('Formula error: ' + comp.error); f.formula = String(b.formula); }
  store.save(); return f;
});
route('DELETE', '/api/collections/:id/fields/:fid', async (ctx) => {
  const u = requireOwner(ctx); const D = db(); const c = colOrThrow(ctx.params.id); const f = c.fields.find((x) => x.id === ctx.params.fid) || notFound();
  if (f.id === c.titleField) bad('The title field cannot be removed');
  const affected = D.records.filter((r) => r.collectionId === c.id && r.values[f.id] !== undefined && r.values[f.id] !== null && r.values[f.id] !== '').length;
  const formulas = D.collections.flatMap((cc) => cc.fields.filter((x) => x.type === 'formula' && require('./lib/formula').fieldsUsed(x.formula).map((s) => s.toLowerCase()).includes(f.name.toLowerCase()) && cc.id === c.id).map((x) => `${cc.name}.${x.name}`));
  const rollups = D.collections.flatMap((cc) => cc.fields.filter((x) => x.type === 'rollup' && (x.rollup.via === f.id || x.rollup.field === f.id)).map((x) => `${cc.name}.${x.name}`));
  if (ctx.url.searchParams.get('confirm') !== '1') return { needsConfirmation: true, impact: { records: affected, formulas, rollups } };
  c.fields = c.fields.filter((x) => x.id !== f.id);
  log(u.id, 'schema.field.delete', `${c.name}.${f.name}`); store.save();
  return { deleted: true, note: 'Values remain recoverable from the last 30 days of backups.' };
});
route('GET', '/api/collections/:id/records', async (ctx) => {
  const u = requireUser(ctx); const D = db(); const c = colOrThrow(ctx.params.id);
  if (!perms.visibleCollections(D, u).some((v) => v.id === c.id)) deny();
  const arch = ctx.url.searchParams.get('archived') === '1';
  return D.records.filter((r) => r.collectionId === c.id && !!r.archived === arch && perms.can(D, u, 'record', r.id, 'view')).map((r) => R.serialize(D, u, r));
});
route('POST', '/api/collections/:id/records', async (ctx) => {
  const u = requireUser(ctx); const D = db(); const c = colOrThrow(ctx.params.id);
  if (!perms.can(D, u, 'collection', c.id, 'edit')) deny('You cannot add records to this collection');
  const b = await jsonBody(ctx.req);
  const { errors, clean } = R.validateValues(D, c, b.values || {});
  if (Object.keys(errors).length) bad('Validation failed', { errors });
  const rec = { id: uid('rec'), collectionId: c.id, values: clean, published: false, archived: false, createdAt: now(), updatedAt: now(), createdBy: u.id };
  D.records.push(rec); jobs.syncReminder(D, rec); log(u.id, 'record.create', `${c.name}: ${R.titleOf(D, rec)}`); store.save();
  return R.serialize(D, u, rec);
});
route('GET', '/api/records/:id', async (ctx) => {
  const u = requireUser(ctx); const D = db(); const r = D.records.find((x) => x.id === ctx.params.id);
  if (!r || !perms.can(D, u, 'record', r.id, 'view')) notFound(); // 404 instead of 403 → no existence leak
  return { record: R.serialize(D, u, r), explain: u.role === 'owner' ? null : perms.explain(D, u, 'record', r.id), files: D.files.filter((f) => f.recordId === r.id && perms.can(D, u, 'file', f.id, 'view')).map((f) => ({ id: f.id, name: f.name, size: f.size, mime: f.mime, public: f.public })) };
});
route('PATCH', '/api/records/:id', async (ctx) => {
  const u = requireUser(ctx); const D = db(); const r = D.records.find((x) => x.id === ctx.params.id);
  if (!r || !perms.can(D, u, 'record', r.id, 'view')) notFound();
  if (!perms.can(D, u, 'record', r.id, 'edit')) deny('You have view-only access to this record');
  const b = await jsonBody(ctx.req); const c = colOrThrow(r.collectionId);
  if (b.published !== undefined) {
    if (u.role !== 'owner') deny('Only the owner can publish');
    if (!c.fields.some((f) => f.publishable)) bad('This collection has no publishable fields');
    r.published = !!b.published; log(u.id, r.published ? 'publication.record.publish' : 'publication.record.unpublish', `${c.name}: ${R.titleOf(D, r)}`);
  }
  if (b.values) {
    const { errors, clean } = R.validateValues(D, c, b.values, { partial: true });
    if (Object.keys(errors).length) bad('Validation failed', { errors });
    Object.assign(r.values, clean);
  }
  r.updatedAt = now(); r.updatedBy = u.id; jobs.syncReminder(D, r); store.save();
  return R.serialize(D, u, r);
});
route('DELETE', '/api/records/:id', async (ctx) => {
  const u = requireUser(ctx); const D = db(); const r = D.records.find((x) => x.id === ctx.params.id);
  if (!r || !perms.can(D, u, 'record', r.id, 'view')) notFound();
  if (!perms.can(D, u, 'record', r.id, 'edit')) deny();
  if (ctx.url.searchParams.get('permanent') === '1') {
    if (u.role !== 'owner') deny('Only the owner can permanently delete');
    D.records = D.records.filter((x) => x.id !== r.id);
    for (const o of D.records) for (const k of Object.keys(o.values)) if (Array.isArray(o.values[k])) o.values[k] = o.values[k].filter((x) => x !== r.id);
    log(u.id, 'record.delete.permanent', R.titleOf(D, r)); store.save();
    return { deleted: true, note: `Removed from the live database. Copies remain in backups for up to ${backup.RETENTION_DAYS} days, then expire.` };
  }
  r.archived = !r.archived; r.updatedAt = now(); if (r.archived) r.published = false; jobs.syncReminder(D, r);
  log(u.id, r.archived ? 'record.archive' : 'record.unarchive', R.titleOf(D, r)); store.save();
  return { archived: r.archived };
});
route('GET', '/api/collections/:id/csv', async (ctx) => {
  const u = requireUser(ctx); const D = db(); const c = colOrThrow(ctx.params.id);
  const rows = D.records.filter((r) => r.collectionId === c.id && !r.archived && perms.can(D, u, 'record', r.id, 'view')).map((r) => R.serialize(D, u, r));
  const cell = (v) => { const s = v === null || v === undefined ? '' : typeof v === 'object' ? (Array.isArray(v) ? v.join('; ') : (v.error ? '#ERR' : JSON.stringify(v))) : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const csv = ['id,' + c.fields.map((f) => cell(f.name)).join(',') + ',published', ...rows.map((r) => r.id + ',' + c.fields.map((f) => cell(f.type === 'relation' ? (r.rel[f.id] || []).map((x) => x.title || x.id) : r.values[f.id])).join(',') + ',' + r.published)].join('\n');
  return { raw: csv, type: 'text/csv; charset=utf-8', headers: { 'Content-Disposition': `attachment; filename="${slugify(c.name)}.csv"` } };
});
route('GET', '/api/search', async (ctx) => {
  const u = requireUser(ctx); const D = db(); const q = String(ctx.url.searchParams.get('q') || '').toLowerCase().trim();
  if (q.length < 2) return [];
  const out = [];
  for (const r of D.records) {
    if (r.archived || !perms.can(D, u, 'record', r.id, 'view')) continue; // permission filter BEFORE matching (PRD §7.7)
    const c = D.collections.find((x) => x.id === r.collectionId);
    const hit = c.fields.find((f) => typeof r.values[f.id] === 'string' && r.values[f.id].toLowerCase().includes(q));
    if (hit) out.push({ kind: 'record', id: r.id, title: R.titleOf(D, r), where: `${c.name} · ${hit.name}`, collectionId: c.id });
  }
  for (const f of D.files) if (perms.can(D, u, 'file', f.id, 'view') && (f.name.toLowerCase().includes(q) || (f.tags || []).some((t) => t.includes(q)))) out.push({ kind: 'file', id: f.id, title: f.name, where: 'Files' });
  if (u.role === 'owner') for (const p of D.pages) if ((p.draft.title + ' ' + JSON.stringify(p.draft.blocks)).toLowerCase().includes(q)) out.push({ kind: 'page', id: p.id, title: p.draft.title, where: 'Website page' });
  for (const c of perms.visibleCollections(D, u)) { const cc = D.collections.find((x) => x.id === c.id); if (cc.name.toLowerCase().includes(q)) out.push({ kind: 'collection', id: cc.id, title: cc.name, where: 'Collection' }); }
  return out.slice(0, 40);
});

// ---------- files
const ALLOWED_MIME = /^(image\/(png|jpeg|gif|webp|svg\+xml)|application\/pdf|text\/plain|text\/csv|text\/markdown|audio\/[\w.+-]+|video\/[\w.+-]+|application\/zip|application\/(msword|vnd\.openxmlformats-officedocument\.[\w.]+|vnd\.ms-[\w.]+)|application\/json|application\/octet-stream)$/;
route('GET', '/api/files', async (ctx) => {
  const u = requireUser(ctx); const D = db();
  return D.files.filter((f) => perms.can(D, u, 'file', f.id, 'view')).map((f) => ({ ...f, key: undefined, collection: f.collectionId ? (D.collections.find((c) => c.id === f.collectionId) || {}).name : null, record: f.recordId && perms.can(D, u, 'record', f.recordId, 'view') ? R.titleOf(D, D.records.find((r) => r.id === f.recordId) || { collectionId: f.collectionId, values: {} }) : (f.recordId ? '🔒 restricted' : null), access: perms.level(D, u, 'file', f.id) }));
});
route('POST', '/api/files', async (ctx) => {
  const u = requireUser(ctx); const D = db(); const q = ctx.url.searchParams;
  const collectionId = q.get('collectionId') || null; const recordId = q.get('recordId') || null;
  if (u.role !== 'owner' && !(collectionId && perms.can(D, u, 'collection', collectionId, 'edit'))) deny('You cannot upload here');
  const name = String(q.get('name') || 'upload').replace(/[^\w.\- ()]/g, '_').slice(0, 120);
  const mime = String(ctx.req.headers['content-type'] || 'application/octet-stream').split(';')[0];
  if (!ALLOWED_MIME.test(mime)) bad(`File type ${mime} is not allowed`);
  const used = D.files.reduce((a, f) => a + f.size, 0);
  const buf = await readBody(ctx.req, 50 * 1024 * 1024);
  if (used + buf.length > 100 * 1e9) throw new HttpError(507, 'Storage quota (100 GB) exceeded — nothing was deleted.');
  const key = crypto.randomBytes(16).toString('hex');
  fs.writeFileSync(path.join(store.paths.FILES, key), buf);
  const f = { id: uid('file'), name, mime, size: buf.length, key, hash: sha256(buf), uploadedAt: now(), updatedAt: now(), tags: [], description: '', collectionId, recordId, public: false, publicSlug: null, alt: '', uploadedBy: u.id };
  D.files.push(f); log(u.id, 'file.upload', name); store.save();
  return { ...f, key: undefined };
});
function streamFile(ctx, f, disposition) {
  const buf = fs.readFileSync(path.join(store.paths.FILES, f.key));
  // Never let a vault file run script in our origin (PRD §8.4 "risky types should not execute")
  const csp = f.mime === 'application/pdf' ? "default-src 'none'; img-src 'self' data:; object-src 'self'" : "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox";
  return { raw: buf, type: f.mime, headers: { 'Content-Disposition': `${disposition}; filename="${f.name.replace(/"/g, '')}"`, 'Content-Security-Policy': csp, 'Cache-Control': 'private, no-store' } };
}
function fileFor(ctx) { const D = db(); const u = requireUser(ctx); const f = D.files.find((x) => x.id === ctx.params.id); if (!f || !perms.can(D, u, 'file', f.id, 'view')) notFound(); return f; }
route('GET', '/api/files/:id/download', async (ctx) => { const f = fileFor(ctx); log(ctx.user.id, 'file.download', f.name); return streamFile(ctx, f, 'attachment'); });
route('GET', '/api/files/:id/inline', async (ctx) => streamFile(ctx, fileFor(ctx), 'inline'));
route('POST', '/api/files/:id/sign', async (ctx) => { const f = fileFor(ctx); const s = auth.sign(f.id, ctx.user.id, 300); return { url: s.url, expiresAt: new Date(s.exp * 1000).toISOString() }; });
route('GET', '/api/files/:id/signed', async (ctx) => {
  const D = db(); const q = ctx.url.searchParams; const f = D.files.find((x) => x.id === ctx.params.id);
  if (!f || !auth.verifySig(f.id, q.get('u'), q.get('exp'), q.get('sig'))) deny('Link expired or invalid');
  const u = userById(q.get('u'));
  if (!perms.can(D, u, 'file', f.id, 'view')) deny('Access was revoked'); // revocation kills outstanding links
  return streamFile(ctx, f, 'inline');
});
route('PATCH', '/api/files/:id', async (ctx) => {
  const u = requireOwner(ctx); const D = db(); const f = D.files.find((x) => x.id === ctx.params.id) || notFound(); const b = await jsonBody(ctx.req);
  if (b.alt !== undefined) f.alt = String(b.alt).slice(0, 250);
  if (b.description !== undefined) f.description = String(b.description);
  if (b.tags) f.tags = b.tags.map(String);
  if (b.name) f.name = String(b.name).replace(/[^\w.\- ()]/g, '_').slice(0, 120);
  if (b.public !== undefined && !!b.public !== f.public) {
    if (b.public) {
      if (!/^image\//.test(f.mime) && f.mime !== 'application/pdf') bad('Only images and PDFs can be published as website media');
      if (b.confirm !== f.name) bad('Type the file name to confirm publishing', { needsConfirmation: true });
      f.public = true; f.publicSlug = `${slugify(f.name.replace(/\.\w+$/, ''))}-${f.id.slice(-4)}${path.extname(f.name)}`;
      log(u.id, 'publication.media.publish', f.name);
    } else {
      const used = D.pages.filter((p) => JSON.stringify(liveSnap(p) || {}).includes(f.id)).map((p) => p.draft.title);
      f.public = false; f.publicSlug = null;
      log(u.id, 'publication.media.unpublish', f.name);
      store.save();
      return { ...f, key: undefined, warning: used.length ? `Removed from public delivery. It was used on: ${used.join(', ')} — those images will no longer render.` : null };
    }
  }
  f.updatedAt = now(); store.save(); return { ...f, key: undefined };
});
route('DELETE', '/api/files/:id', async (ctx) => {
  const u = requireOwner(ctx); const D = db(); const f = D.files.find((x) => x.id === ctx.params.id) || notFound();
  const refs = D.records.filter((r) => Object.values(r.values).includes(f.id)).length + D.pages.filter((p) => JSON.stringify(p.draft).includes(f.id)).length;
  if (refs && ctx.url.searchParams.get('confirm') !== '1') return { needsConfirmation: true, references: refs };
  D.files = D.files.filter((x) => x.id !== f.id);
  for (const r of D.records) for (const k of Object.keys(r.values)) if (r.values[k] === f.id) r.values[k] = null;
  fs.rmSync(path.join(store.paths.FILES, f.key), { force: true });
  log(u.id, 'file.delete', f.name); store.save();
  return { deleted: true, note: `Object removed from primary storage. A copy remains in backups for up to ${backup.RETENTION_DAYS} days.` };
});

// ---------- CMS
route('GET', '/api/cms/pages', async (ctx) => { requireOwner(ctx); return db().pages.map(pageSummary); });
route('GET', '/api/cms/pages/:id', async (ctx) => {
  requireOwner(ctx); const p = db().pages.find((x) => x.id === ctx.params.id) || notFound();
  return { ...pageSummary(p), draft: p.draft, live: liveSnap(p), versions: p.versions.map((v) => ({ id: v.id, at: v.at, by: (userById(v.by) || { name: v.by }).name, note: v.note, live: v.id === p.publishedVersionId })).reverse(), check: validateForPublish(db(), p.draft, p.id) };
});
route('POST', '/api/cms/pages', async (ctx) => {
  const u = requireOwner(ctx); const b = await jsonBody(ctx.req); const D = db();
  const title = String(b.title || 'Untitled page').slice(0, 120);
  const template = b.template === 'article' ? 'article' : 'standard';
  let slug = template === 'article' ? 'notes/' + slugify(title) : slugify(title);
  while (D.pages.some((p) => p.draft.slug === slug)) slug += '-2';
  const p = { id: uid('pg'), slug, title, template, draft: { title, slug, seo: { title: '', description: '', canonical: '', ogImage: '', noindex: false }, blocks: [{ id: uid('blk'), type: 'heading', text: title, level: 1, hidden: false }, { id: uid('blk'), type: 'richtext', text: 'Write here…', hidden: false }] }, versions: [], publishedVersionId: null, status: 'draft', createdAt: now(), updatedAt: now(), meta: template === 'article' ? { author: D.site.published.person.name, date: now().slice(0, 10) } : {} };
  D.pages.push(p); log(u.id, 'cms.page.create', title); store.save();
  return pageSummary(p);
});
route('PATCH', '/api/cms/pages/:id', async (ctx) => {
  const u = requireOwner(ctx); const p = db().pages.find((x) => x.id === ctx.params.id) || notFound(); const b = await jsonBody(ctx.req);
  const d = p.draft;
  if (b.title !== undefined) d.title = String(b.title).slice(0, 120);
  if (b.slug !== undefined) d.slug = p.draft.slug === '' && p.id === 'pg_home' ? '' : String(b.slug).toLowerCase().replace(/^\/+|\/+$/g, '');
  if (b.seo) d.seo = { ...d.seo, ...b.seo };
  if (b.blocks) d.blocks = b.blocks.map((x) => ({ ...x, id: x.id || uid('blk') }));
  if (b.meta) p.meta = { ...(p.meta || {}), ...b.meta };
  p.updatedAt = now(); p.updatedBy = u.id; store.save();
  return { ok: true, summary: pageSummary(p), check: validateForPublish(db(), d, p.id) };
});
route('POST', '/api/cms/pages/:id/publish', async (ctx) => {
  const u = requireOwner(ctx); const D = db(); const p = D.pages.find((x) => x.id === ctx.params.id) || notFound(); const b = await jsonBody(ctx.req);
  const check = validateForPublish(D, p.draft, p.id);
  if (check.errors.length) { log(u.id, 'publication.page.publish', p.draft.title, 'blocked'); store.save(); throw new HttpError(422, 'Publishing blocked', check); }
  const v = { id: uid('ver'), at: now(), by: u.id, note: String(b.note || '').slice(0, 140) || 'Published', snapshot: clone(p.draft) };
  p.versions.push(v); p.publishedVersionId = v.id; p.status = 'published'; p.slug = p.draft.slug;
  log(u.id, 'publication.page.publish', `/${p.draft.slug}`); store.save();
  return { ok: true, version: v.id, warnings: check.warnings, url: '/' + p.draft.slug };
});
route('POST', '/api/cms/pages/:id/unpublish', async (ctx) => {
  const u = requireOwner(ctx); const D = db(); const p = D.pages.find((x) => x.id === ctx.params.id) || notFound();
  if (p.id === 'pg_home') bad('The home page cannot be unpublished');
  p.publishedVersionId = null; p.status = 'unpublished';
  D.site.draft.nav = D.site.draft.nav.filter((n) => n.href !== '/' + p.draft.slug);
  D.site.published.nav = D.site.published.nav.filter((n) => n.href !== '/' + p.draft.slug);
  log(u.id, 'publication.page.unpublish', `/${p.draft.slug}`); store.save();
  return { ok: true, note: 'Removed from navigation, sitemap and public delivery immediately. Search engines may take days to drop it — use Search Console removals if urgent.' };
});
route('POST', '/api/cms/pages/:id/restore', async (ctx) => {
  const u = requireOwner(ctx); const p = db().pages.find((x) => x.id === ctx.params.id) || notFound(); const b = await jsonBody(ctx.req);
  const v = p.versions.find((x) => x.id === b.versionId) || notFound('Version not found');
  p.draft = clone(v.snapshot); p.updatedAt = now();
  log(u.id, 'cms.page.restore_to_draft', `${p.draft.title} ← ${v.at}`); store.save();
  return { ok: true, note: 'Version copied into the draft. Review it, then publish to make it live.' };
});
route('DELETE', '/api/cms/pages/:id', async (ctx) => {
  const u = requireOwner(ctx); const D = db(); const p = D.pages.find((x) => x.id === ctx.params.id) || notFound();
  if (p.publishedVersionId) bad('Unpublish the page before deleting it');
  D.pages = D.pages.filter((x) => x.id !== p.id); log(u.id, 'cms.page.delete', p.draft.title); store.save(); return { deleted: true };
});
route('GET', '/api/cms/site', async (ctx) => { requireOwner(ctx); const s = db().site; return { draft: s.draft, published: s.published, pending: JSON.stringify(s.draft) !== JSON.stringify(s.published), versions: s.versions.map((v) => ({ id: v.id, at: v.at, note: v.note })).reverse(), pages: db().pages.filter((p) => p.publishedVersionId).map((p) => ({ title: p.draft.title, href: '/' + liveSnap(p).slug })) }; });
route('PATCH', '/api/cms/site', async (ctx) => {
  requireOwner(ctx); const b = await jsonBody(ctx.req); const s = db().site.draft;
  for (const k of ['title', 'tagline', 'canonicalDomain', 'canonicalVerified', 'language', 'socialImage']) if (b[k] !== undefined) s[k] = b[k];
  if (b.theme) s.theme = { ...s.theme, ...b.theme };
  if (b.nav) s.nav = b.nav.filter((n) => n.label && safeUrl(n.href)).map((n) => ({ label: String(n.label).slice(0, 30), href: n.href }));
  if (b.footer) s.footer = { ...s.footer, ...b.footer };
  if (b.person) s.person = { ...s.person, ...b.person, sameAs: (b.person.sameAs || s.person.sameAs || []).filter((x) => /^https:\/\//.test(x)) };
  if (s.canonicalDomain && !/^https:\/\/[a-z0-9.-]+$/i.test(s.canonicalDomain)) bad('Canonical domain must look like https://example.com');
  store.save();
  const p = { dawn: '#FBFAF7', paper: '#F6F2EA', mist: '#F2F5F6', ink: '#121126' }[s.theme.preset] || '#ffffff';
  return { ok: true, contrast: { brandOnBg: Math.round(contrast(s.theme.brand, p) * 10) / 10, brandWithWhite: Math.round(contrast(s.theme.brand, '#ffffff') * 10) / 10 } };
});
route('POST', '/api/cms/site/publish', async (ctx) => {
  const u = requireOwner(ctx); const s = db().site; const b = await jsonBody(ctx.req);
  s.published = clone(s.draft); s.versions.push({ id: uid('sv'), at: now(), by: u.id, note: b.note || 'Site settings published', snapshot: clone(s.draft) });
  log(u.id, 'publication.site.publish', 'theme/nav/settings'); store.save(); return { ok: true };
});
route('POST', '/api/cms/site/restore', async (ctx) => {
  const u = requireOwner(ctx); const s = db().site; const b = await jsonBody(ctx.req);
  const v = s.versions.find((x) => x.id === b.versionId) || notFound(); s.draft = clone(v.snapshot); log(u.id, 'cms.site.restore_to_draft', v.at); store.save(); return { ok: true };
});

// ---------- people & sharing
route('GET', '/api/people', async (ctx) => {
  requireOwner(ctx); const D = db();
  const label = (g) => { if (g.resourceType === 'collection') return (D.collections.find((c) => c.id === g.resourceId) || {}).name; if (g.resourceType === 'record') { const r = D.records.find((x) => x.id === g.resourceId); return r ? `${R.titleOf(D, r)} (${D.collections.find((c) => c.id === r.collectionId).name})` : g.resourceId; } return (D.files.find((f) => f.id === g.resourceId) || {}).name; };
  return { users: D.users.map(publicUser), grants: D.grants.map((g) => ({ ...g, label: label(g), user: (userById(g.userId) || {}).name })), invitations: D.invitations.map((i) => ({ ...i, tokenHash: undefined })), resources: { collections: D.collections.map((c) => ({ id: c.id, name: c.name })), records: D.records.map((r) => ({ id: r.id, title: R.titleOf(D, r), collection: D.collections.find((c) => c.id === r.collectionId).name })), files: D.files.map((f) => ({ id: f.id, name: f.name })) } };
});
route('POST', '/api/invitations', async (ctx) => {
  const u = requireOwner(ctx); const D = db(); const b = await jsonBody(ctx.req);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email || '')) bad('Valid email required');
  if (!['editor', 'viewer'].includes(b.role)) bad('Role must be editor or viewer');
  if (D.users.filter((x) => x.role !== 'owner' && x.active).length + D.invitations.filter((i) => i.status === 'pending').length >= 5) bad('Collaborator limit (5) reached');
  const { token, tokenHash } = auth.inviteToken();
  const inv = { id: uid('inv'), email: b.email, role: b.role, scope: (b.scope || []).filter((s) => ['collection', 'record', 'file'].includes(s.resourceType)), tokenHash, status: 'pending', createdAt: now(), expiresAt: new Date(Date.now() + 72 * 3600e3).toISOString(), by: u.id };
  D.invitations.push(inv);
  D.outbox.unshift({ id: uid('eml'), to: b.email, subject: 'You were invited to a private vault', at: now(), status: 'sent' });
  log(u.id, 'sharing.invite.create', `${b.email} as ${b.role}`); store.save();
  return { invitation: { ...inv, tokenHash: undefined }, link: `/vault#/accept/${token}`, note: 'The raw token is shown once and stored only as a hash. It expires in 72 hours and works once.' };
});
route('DELETE', '/api/invitations/:id', async (ctx) => { const u = requireOwner(ctx); const i = db().invitations.find((x) => x.id === ctx.params.id) || notFound(); if (i.status === 'pending') i.status = 'revoked'; log(u.id, 'sharing.invite.revoke', i.email); store.save(); return i; });
route('POST', '/api/invitations/accept', async (ctx) => {
  if (!auth.rateLimit('accept:' + ctx.req.socket.remoteAddress, 10, 60000)) throw new HttpError(429, 'Too many attempts');
  const D = db(); const b = await jsonBody(ctx.req);
  const inv = D.invitations.find((i) => i.tokenHash === auth.hashToken(b.token));
  if (!inv || inv.status !== 'pending') throw new HttpError(410, 'This invitation is invalid, revoked or already used');
  if (new Date(inv.expiresAt) < new Date()) { inv.status = 'expired'; store.save(); throw new HttpError(410, 'This invitation has expired'); }
  if (!b.password || String(b.password).length < 10) bad('Password must be at least 10 characters');
  if (D.users.some((x) => x.email.toLowerCase() === inv.email.toLowerCase())) bad('An account with this email already exists');
  const user = { id: uid('usr'), email: inv.email, name: String(b.name || inv.email).slice(0, 60), role: inv.role, ...auth.hashPassword(b.password), active: true, createdAt: now() };
  D.users.push(user);
  for (const s of inv.scope) D.grants.push({ id: uid('gr'), userId: user.id, resourceType: s.resourceType, resourceId: s.resourceId, level: inv.role === 'viewer' ? 'view' : (s.level || 'view'), effect: 'allow', createdAt: now(), by: inv.by, fromInvitation: inv.id });
  inv.status = 'accepted'; inv.acceptedAt = now();
  log(user.id, 'sharing.invite.accept', inv.email); store.save();
  return { ok: true };
});
route('POST', '/api/grants', async (ctx) => {
  const u = requireOwner(ctx); const D = db(); const b = await jsonBody(ctx.req);
  const target = userById(b.userId); if (!target || target.role === 'owner') bad('Pick a collaborator');
  if (!['collection', 'record', 'file'].includes(b.resourceType)) bad('Bad resource type');
  const exists = b.resourceType === 'collection' ? D.collections.find((c) => c.id === b.resourceId) : b.resourceType === 'record' ? D.records.find((r) => r.id === b.resourceId) : D.files.find((f) => f.id === b.resourceId);
  if (!exists) bad('Resource not found');
  const g = { id: uid('gr'), userId: target.id, resourceType: b.resourceType, resourceId: b.resourceId, level: b.level === 'edit' ? 'edit' : 'view', effect: b.effect === 'deny' ? 'deny' : 'allow', createdAt: now(), by: u.id };
  D.grants.push(g); log(u.id, `sharing.grant.${g.effect}`, `${target.name} → ${b.resourceType}:${b.resourceId} (${g.level})`); store.save(); return g;
});
route('DELETE', '/api/grants/:id', async (ctx) => {
  const u = requireOwner(ctx); const g = db().grants.find((x) => x.id === ctx.params.id) || notFound();
  g.revokedAt = now(); log(u.id, 'sharing.grant.revoke', g.id); store.save();
  return { ok: true, note: 'Takes effect on the next request. Outstanding signed links for this user are re-checked and stop working.' };
});
route('PATCH', '/api/users/:id', async (ctx) => {
  const u = requireOwner(ctx); const t = userById(ctx.params.id) || notFound(); const b = await jsonBody(ctx.req);
  if (t.role === 'owner') bad('Cannot change the owner');
  if (b.active !== undefined) { t.active = !!b.active; if (!t.active) auth.revokeUserSessions(t.id); log(u.id, t.active ? 'sharing.user.reactivate' : 'sharing.user.deactivate', t.email); }
  store.save(); return publicUser(t);
});

// ---------- notifications, jobs, activity
route('GET', '/api/notifications', async (ctx) => { const u = requireUser(ctx); return db().notifications.filter((n) => n.userId === u.id).slice(0, 50); });
route('POST', '/api/notifications/read', async (ctx) => { const u = requireUser(ctx); db().notifications.forEach((n) => { if (n.userId === u.id) n.read = true; }); store.save(); return { ok: true }; });
route('GET', '/api/jobs', async (ctx) => { requireOwner(ctx); const D = db(); return { jobs: D.jobs, runs: D.jobRuns.slice(0, 60), outbox: D.outbox.slice(0, 30), timezone: D.site.published.timezone }; });
route('POST', '/api/jobs', async (ctx) => {
  const u = requireOwner(ctx); const b = await jsonBody(ctx.req); const D = db();
  if (!b.title || Number.isNaN(Date.parse(b.runAt))) bad('Title and a valid time are required');
  const j = { id: uid('job'), type: 'reminder', name: String(b.title).slice(0, 80), runAt: new Date(b.runAt).toISOString(), recurrence: ['daily', 'weekly'].includes(b.recurrence) ? b.recurrence : null, enabled: true, payload: { userId: u.id, title: String(b.title), body: String(b.body || ''), channels: b.email ? ['inapp', 'email'] : ['inapp'], simulateFailures: b.simulateFailure ? 1 : 0 }, attempts: 0, status: 'scheduled', lastRunAt: null, createdAt: now() };
  D.jobs.push(j); log(u.id, 'automation.job.create', j.name); store.save(); return j;
});
route('POST', '/api/jobs/:id/run', async (ctx) => { const u = requireOwner(ctx); const D = db(); const j = D.jobs.find((x) => x.id === ctx.params.id) || notFound(); log(u.id, 'automation.job.run_now', j.name); return jobs.runJob(D, j, { manual: true }); });
route('PATCH', '/api/jobs/:id', async (ctx) => { const u = requireOwner(ctx); const j = db().jobs.find((x) => x.id === ctx.params.id) || notFound(); const b = await jsonBody(ctx.req); if (b.enabled !== undefined) { j.enabled = !!b.enabled; if (j.enabled && ['failed', 'completed', 'cancelled'].includes(j.status)) { j.status = 'scheduled'; j.attempts = 0; if (new Date(j.runAt) < new Date()) j.runAt = new Date(Date.now() + 60000).toISOString(); } } log(u.id, j.enabled ? 'automation.job.enable' : 'automation.job.disable', j.name); store.save(); return j; });
route('GET', '/api/activity', async (ctx) => { requireOwner(ctx); return db().activity.slice(0, 300).map((a) => ({ ...a, actorName: (userById(a.actor) || { name: a.actor }).name })); });

// ---------- backups & export
route('GET', '/api/backups', async (ctx) => { requireOwner(ctx); const D = db(); return { backups: D.backups, retentionDays: backup.RETENTION_DAYS, usage: backup.usage(), primaryBytes: D.files.reduce((a, f) => a + f.size, 0) }; });
route('POST', '/api/backups/run', async (ctx) => { const u = requireOwner(ctx); const D = db(); const b = backup.run(D, u.id); log(u.id, 'backup.run', b.id); store.save(); return b; });
route('POST', '/api/backups/:id/verify', async (ctx) => { const u = requireOwner(ctx); const D = db(); const r = backup.verify(D, ctx.params.id); log(u.id, 'backup.verify', ctx.params.id, r.ok ? 'ok' : 'failed'); store.save(); return r; });
route('POST', '/api/backups/:id/restore', async (ctx) => {
  const u = requireOwner(ctx); const b = await jsonBody(ctx.req);
  if (b.confirm !== 'RESTORE') bad('Type RESTORE to confirm');
  const safety = backup.run(db(), u.id); // take a safety snapshot first
  const r = backup.restore(ctx.params.id);
  return { ...r, safetySnapshot: safety.id };
});
route('GET', '/api/export', async (ctx) => {
  const u = requireOwner(ctx); const D = clone(db());
  D.users = D.users.map((x) => ({ ...x, pwHash: undefined, salt: undefined }));
  D.invitations = D.invitations.map((x) => ({ ...x, tokenHash: undefined }));
  D.files = D.files.map((f) => ({ ...f, exportPath: `files/${f.id}-${f.name}` }));
  log(u.id, 'export.json', 'workspace'); store.save();
  return { raw: JSON.stringify({ exportedAt: now(), format: 'vault-export/1', note: 'Credentials excluded. Download originals from Files; exportPath maps metadata to file names.', data: D }, null, 2), type: 'application/json', headers: { 'Content-Disposition': 'attachment; filename="vault-export.json"' } };
});

// ---------- Visibility Agent
route('GET', '/api/seo', async (ctx) => { requireOwner(ctx); const D = db(); const s = D.seo; const gsc = s.gsc ? summarizeGsc(s.gsc, D.site.published.person.name) : null; return { audit: s.audits[0] || null, history: s.audits.map((a) => ({ id: a.id, at: a.at, open: a.findings.length, critical: a.findings.filter((f) => f.severity === 'critical').length, resolved: a.resolved.length })), tasks: s.tasks, changes: s.changes, gsc }; });
route('POST', '/api/seo/audit', async (ctx) => { const u = requireOwner(ctx); const D = db(); const a = await agent.audit(D, BASE, { actor: 'visibility-agent' }); log('visibility-agent', 'agent.audit', `${a.findings.length} findings`, 'ok'); log(u.id, 'agent.audit.requested', a.id); store.save(); return a; });
route('GET', '/api/seo/report', async (ctx) => { requireOwner(ctx); return { markdown: agent.report(db()) }; });
route('POST', '/api/seo/tasks', async (ctx) => {
  requireOwner(ctx); const D = db(); const b = await jsonBody(ctx.req);
  const f = (D.seo.audits[0] || { findings: [] }).findings.find((x) => x.id === b.findingId) || notFound('Finding not in latest audit');
  const existing = D.seo.tasks.find((t) => t.findingId === f.id && !['completed', 'rejected', 'rolled_back'].includes(t.status));
  if (existing) return existing;
  const t = { task_id: `seo-task-${String(D.seo.tasks.length + 1).padStart(4, '0')}`, findingId: f.id, task_type: f.category, title: f.title, status: 'awaiting_approval', priority: f.severity, affected_urls: [f.url], evidence: f.evidence, assumptions: f.confidence === 'Hypothesis' ? ['Wording is a suggestion; owner should edit before approving'] : [], recommended_action: f.recommendation, proposal: f.proposal || null, expected_outcome: f.proposal ? `Served HTML for ${f.url} shows the new ${f.proposal.field}.` : 'Issue no longer detected by the next audit.', risk_level: f.severity === 'critical' ? 'high' : 'low', approval_required: true, approval_status: 'pending', implementation_status: 'not_started', validation_status: 'not_started', rollback_plan: f.proposal ? `Restore previous ${f.proposal.field} value from the change log, then republish.` : 'Revert the CMS change.', measurement_plan: { metric: 'Search Console impressions & CTR for the URL', window: '28 days before vs 28 days after publish', baseline: D.seo.gsc ? 'from imported export' : 'Unknown — connect Search Console' }, history: [{ at: now(), status: 'awaiting_approval', by: 'visibility-agent' }], created_at: now(), updated_at: now() };
  D.seo.tasks.unshift(t); log('visibility-agent', 'agent.task.propose', t.task_id); store.save(); return t;
});
function applyProposal(D, prop, value) {
  if (prop.kind === 'seo') { const p = D.pages.find((x) => x.id === prop.pageId); const prev = p.draft.seo[prop.field] || ''; p.draft.seo[prop.field] = value; p.updatedAt = now(); return { prev, url: '/' + p.draft.slug }; }
  if (prop.kind === 'block') { const p = D.pages.find((x) => x.id === prop.pageId); const bl = p.draft.blocks.find((x) => x.id === prop.blockId); if (!bl) bad('Block no longer exists'); const prev = bl[prop.field] || ''; bl[prop.field] = value; p.updatedAt = now(); return { prev, url: '/' + p.draft.slug }; }
  if (prop.kind === 'file_alt') { const f = D.files.find((x) => x.id === prop.fileId); const prev = f.alt; f.alt = value; return { prev, url: `/media/${f.publicSlug}`, live: true }; }
  bad('Unsupported proposal');
}
route('POST', '/api/seo/tasks/:id/:action', async (ctx) => {
  const u = requireOwner(ctx); const D = db(); const t = D.seo.tasks.find((x) => x.task_id === ctx.params.id) || notFound(); const b = await jsonBody(ctx.req);
  const step = (status, extra = {}) => { Object.assign(t, extra, { status, updated_at: now() }); t.history.push({ at: now(), status, by: extra._by || u.id }); delete t._by; };
  switch (ctx.params.action) {
    case 'approve':
      if (t.status !== 'awaiting_approval') bad('Only tasks awaiting approval can be approved');
      if (b.value && t.proposal) t.proposal.value = String(b.value).slice(0, 300);
      step('approved', { approval_status: 'approved', approved_by: u.id }); log(u.id, 'agent.task.approve', t.task_id); break;
    case 'reject': step('rejected', { approval_status: 'rejected' }); log(u.id, 'agent.task.reject', t.task_id); break;
    case 'implement': {
      if (t.status !== 'approved') bad('The agent may only implement approved tasks (never treat missing approval as approval)');
      if (!t.proposal) bad('No automatic change for this task — fix it in the CMS, then validate');
      const r = applyProposal(D, t.proposal, t.proposal.value);
      D.seo.changes.unshift({ change_id: uid('chg'), task_id: t.task_id, changed_url: r.url, change_type: t.proposal.kind + '.' + t.proposal.field, previous_value: r.prev, new_value: t.proposal.value, approval_reference: t.approved_by, implemented_at: now(), implemented_by: 'visibility-agent', target: r.live ? 'live file metadata' : 'CMS draft (not published)', validation_result: null, rollback_reference: null });
      step('implemented', { implementation_status: r.live ? 'applied' : 'draft_written', _by: 'visibility-agent' });
      log('visibility-agent', 'agent.change.draft', `${r.url} ${t.proposal.field}`); break;
    }
    case 'validate': {
      if (!['implemented', 'validation_failed'].includes(t.status)) bad('Implement first');
      const url = t.affected_urls[0];
      const html = await (await fetch(BASE + (url === 'site' ? '/' : url))).text();
      let ok = false; let detail = '';
      if (t.proposal) {
        const v = t.proposal.value;
        const enc = esc(v);
        if (t.proposal.field === 'description') ok = html.includes(`<meta name="description" content="${enc}">`);
        else if (t.proposal.field === 'title') ok = html.includes(`<title>${enc}</title>`);
        else if (t.proposal.field === 'alt') ok = html.includes(`alt="${enc}"`);
        detail = ok ? 'New value is present in the live HTML.' : 'Live page still shows the old value. The change is in the CMS draft — publish the page, then validate again.';
        if (ok) { const priv = R.privateValues(D).filter((p) => html.includes(p)); if (priv.length) { ok = false; detail = 'Private data detected on page — validation failed.'; } }
      }
      const chg = D.seo.changes.find((c) => c.task_id === t.task_id && !c.rollback_reference);
      if (chg) chg.validation_result = ok ? 'passed' : 'failed';
      step(ok ? 'measuring' : 'validation_failed', { validation_status: ok ? 'passed' : 'failed', validation_detail: detail, measuring_since: ok ? now() : undefined });
      log('visibility-agent', 'agent.validate', t.task_id, ok ? 'ok' : 'failed');
      break;
    }
    case 'complete': if (t.status !== 'measuring') bad('Only measured tasks can be completed'); step('completed'); break;
    case 'rollback': {
      const chg = D.seo.changes.find((c) => c.task_id === t.task_id && !c.rollback_reference) || bad('Nothing to roll back');
      applyProposal(D, t.proposal, chg.previous_value);
      chg.rollback_reference = now();
      step('rolled_back'); log(u.id, 'agent.task.rollback', t.task_id); break;
    }
    default: notFound();
  }
  store.save(); return t;
});
function summarizeGsc(g, name) {
  const brand = name.toLowerCase().split(' ');
  const isBrand = (q) => brand.some((b) => b.length > 2 && q.toLowerCase().includes(b));
  const sum = (rows) => rows.reduce((a, r) => ({ clicks: a.clicks + r.clicks, impressions: a.impressions + r.impressions }), { clicks: 0, impressions: 0 });
  const br = g.rows.filter((r) => isBrand(r.query)); const nb = g.rows.filter((r) => !isBrand(r.query));
  return { importedAt: g.importedAt, source: g.source, sample: g.sample, rows: g.rows.length, branded: sum(br), nonBranded: sum(nb), top: nb.sort((a, b) => b.impressions - a.impressions).slice(0, 12), brandedTop: br.slice(0, 5) };
}
route('POST', '/api/seo/gsc', async (ctx) => {
  const u = requireOwner(ctx); const D = db();
  const text = (await readBody(ctx.req, 5 * 1024 * 1024)).toString('utf8');
  let rows; try { rows = agent.parseGscCsv(text); } catch (e) { bad(e.message); }
  const name = String(ctx.url.searchParams.get('name') || 'upload.csv');
  D.seo.gsc = { importedAt: now(), source: name, sample: /sample/i.test(name), rows };
  log(u.id, 'measurement.gsc.import', `${rows.length} rows from ${name}`); store.save();
  return summarizeGsc(D.seo.gsc, D.site.published.person.name);
});
route('DELETE', '/api/seo/gsc', async (ctx) => { requireOwner(ctx); db().seo.gsc = null; store.save(); return { ok: true }; });

// ---------- Security self-test (PRD §15.4)
route('POST', '/api/selftest', async (ctx) => {
  requireOwner(ctx); const D = db();
  const sess = (id) => auth.createSession(id);
  const ed = sess('usr_editor'); const vw = sess('usr_viewer');
  const call = async (method, p, s, body) => { const r = await fetch(BASE + p, { method, headers: { ...(s ? { cookie: `sid=${s.token}`, 'x-csrf': s.csrf } : {}), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined, redirect: 'manual' }); return { status: r.status, text: await r.text() }; };
  const tests = [];
  const T = async (name, prd, fn) => { try { const r = await fn(); tests.push({ name, prd, ok: !!r.ok, detail: r.detail }); } catch (e) { tests.push({ name, prd, ok: false, detail: e.message }); } };
  await T('Unauthenticated visitor cannot read vault data', '§15.4', async () => { const r = await call('GET', '/api/collections'); return { ok: r.status === 401, detail: `GET /api/collections → ${r.status}` }; });
  await T('Viewer cannot see records that were not shared', '§15.4', async () => { const r = await call('GET', '/api/records/rec_a_1', vw); return { ok: r.status === 404, detail: `marksheet record → ${r.status} (404 hides existence)` }; });
  await T('Viewer cannot edit a record shared with them', '§15.4', async () => { const r = await call('PATCH', '/api/records/rec_t_1', vw, { values: { f_t_status: 'Done' } }); return { ok: r.status === 403, detail: `PATCH shared task → ${r.status}` }; });
  await T('Editor cannot manage invitations', '§15.4', async () => { const r = await call('POST', '/api/invitations', ed, { email: 'x@example.com', role: 'viewer' }); return { ok: r.status === 403, detail: `POST /api/invitations → ${r.status}` }; });
  await T('Editor cannot publish', '§4.2', async () => { const r = await call('PATCH', '/api/records/rec_p_vl', ed, { published: false }); return { ok: r.status === 403, detail: `publish toggle → ${r.status}` }; });
  await T('Explicit deny beats collection grant', 'O-09', async () => { const r = await call('GET', '/api/records/rec_p_site', ed); return { ok: r.status === 404, detail: `editor has Projects:edit but deny on this record → ${r.status}` }; });
  await T('Relations do not leak related records', '§7.5', async () => { const r = await call('GET', '/api/records/rec_t_1', vw); const j = JSON.parse(r.text); const rel = j.record.rel.f_t_project[0]; return { ok: rel.restricted === true && !rel.title, detail: `viewer sees task, project shown as ${JSON.stringify(rel)}` }; });
  await T('Search does not leak unshared titles', '§7.7', async () => { const r = await call('GET', '/api/search?q=sample', vw); const j = JSON.parse(r.text); return { ok: !j.some((x) => /SAMPLE —|Sample mentor/.test(x.title)), detail: `viewer search "sample" → ${j.length} results: ${j.map((x) => x.title).join(', ') || 'none'}` }; });
  await T('Private file cannot be downloaded without auth', '§15.4', async () => { const r = await call('GET', '/api/files/file_marksheet/download'); return { ok: r.status === 401, detail: `→ ${r.status}` }; });
  await T('Guessing the storage key does not work', '§15.4', async () => { const f = D.files.find((x) => x.id === 'file_marksheet'); const a = await call('GET', `/data/files/${f.key}`); const b = await call('GET', `/media/${f.key}`); return { ok: a.status === 404 && b.status === 404, detail: `/data/files/<key> → ${a.status}, /media/<key> → ${b.status}` }; });
  await T('Private file is not public media even when used in a record', '§6.6', async () => { const r = await call('GET', '/media/SAMPLE-marksheet-sem1.pdf'); return { ok: r.status === 404, detail: `→ ${r.status}` }; });
  await T('Public projection contains only approved fields', '§6.5', async () => { const r = await call('GET', '/api/public/projects'); const leak = ['Internal notes', 'Budget', 'STPI pitch deck v3', '185000'].filter((s) => r.text.includes(s)); return { ok: !leak.length, detail: leak.length ? `LEAK: ${leak.join(', ')}` : 'no private fields or values in response' }; });
  await T('Unpublished records are not projected', '§11.1', async () => { const r = await call('GET', '/api/public/projects'); return { ok: !r.text.includes('MSME bookkeeping'), detail: 'idea record absent' }; });
  await T('Drafts are not publicly retrievable', '§6.4', async () => { const r = await call('GET', '/notes/answer-engines-for-personal-sites'); return { ok: r.status === 404, detail: `draft URL → ${r.status}` }; });
  await T('Preview requires the owner', '§6.4', async () => { const a = await call('GET', '/preview/pg_note_draft'); const b = await call('GET', '/preview/pg_note_draft', ed); return { ok: a.status === 401 && b.status === 403, detail: `anon → ${a.status}, editor → ${b.status}` }; });
  await T('Vault and API are marked noindex', '§17', async () => { const r = await fetch(BASE + '/vault'); return { ok: /noindex/.test(r.headers.get('x-robots-tag') || ''), detail: `X-Robots-Tag: ${r.headers.get('x-robots-tag')}` }; });
  await T('Revoked grant stops access immediately (incl. signed links)', '§9.3', async () => {
    const s = auth.sign('file_pitch', 'usr_viewer', 300);
    const before = await call('GET', s.url);
    const g = D.grants.find((x) => x.id === 'gr_4'); const was = g.revokedAt; g.revokedAt = now();
    const after = await call('GET', s.url); const after2 = await call('GET', '/api/files/file_pitch/download', vw);
    g.revokedAt = was;
    return { ok: before.status === 200 && after.status === 403 && after2.status === 404, detail: `signed link before → ${before.status}, after revoke → ${after.status}; direct download → ${after2.status}` };
  });
  await T('Expired signed link is refused', '§8.4', async () => { const exp = Math.floor(Date.now() / 1000) - 5; const r = await call('GET', `/api/files/file_pitch/signed?u=usr_viewer&exp=${exp}&sig=deadbeefdeadbeefdeadbeefdeadbeef`); return { ok: r.status === 403, detail: `→ ${r.status}` }; });
  await T('State-changing requests need the CSRF token', '§15.1', async () => { const r = await fetch(BASE + '/api/records/rec_t_1', { method: 'PATCH', headers: { cookie: `sid=${ed.token}`, 'content-type': 'application/json' }, body: '{}' }); return { ok: r.status === 403, detail: `PATCH without x-csrf → ${r.status}` }; });
  await T('Publishing a page that uses a private image is blocked', 'Test H', async () => {
    const p = D.pages.find((x) => x.id === 'pg_note_draft'); const before = clone(p.draft);
    p.draft.blocks.push({ id: 'blk_test', type: 'image', file: 'file_marksheet', alt: 'x' });
    const chk = validateForPublish(D, p.draft, p.id); p.draft = before;
    return { ok: chk.errors.some((e) => /PRIVATE/.test(e)), detail: chk.errors[0] || 'not blocked' };
  });
  await T('Rich text cannot inject script', '§15.3', async () => { const { md } = require('./lib/util'); const out = md('<script>alert(1)</script> [x](javascript:alert(1))'); return { ok: !/<script|javascript:/i.test(out), detail: out.slice(0, 80) }; });
  await T('No secrets in client bundle', '§15.4', async () => { const js = fs.readFileSync(path.join(VAULT_DIR, 'app.js'), 'utf8'); return { ok: !/pwHash|VAULT_SECRET|salt/.test(js), detail: 'app.js scanned' }; });
  auth.destroySession(ed.token); auth.destroySession(vw.token);
  const passed = tests.filter((t) => t.ok).length;
  log(ctx.user.id, 'security.selftest', `${passed}/${tests.length} passed`, passed === tests.length ? 'ok' : 'failed'); store.save();
  return { at: now(), passed, total: tests.length, tests };
});

// ------------------------------------------------------------------ server
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, BASE);
  const cookies = auth.parseCookies(req);
  const session = auth.getSession(cookies.sid);
  const user = session ? userById(session.userId) : null;
  const ctx = { req, res, url, token: cookies.sid, session, user: user && user.active ? user : null };
  try {
    // Vault single-page app (always noindex, never cached publicly)
    if (url.pathname === '/vault' || url.pathname.startsWith('/vault/')) {
      const rel = url.pathname.replace(/^\/vault\/?/, '');
      const file = ['app.js', 'app.css'].includes(rel) ? rel : 'index.html';
      const type = file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html';
      return send(res, 200, fs.readFileSync(path.join(VAULT_DIR, file)), { 'Content-Type': `${type}; charset=utf-8`, 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; frame-src 'self'; frame-ancestors 'self'" });
    }
    if (url.pathname.startsWith('/preview/')) {
      if (!ctx.user) throw new HttpError(401, 'Sign in as the owner to preview');
      if (ctx.user.role !== 'owner') deny('Only the owner can preview drafts');
      const p = db().pages.find((x) => x.id === url.pathname.split('/')[2]) || notFound();
      return send(res, 200, renderPage(db(), { snap: p.draft, site: db().site.draft, page: p, mode: 'preview' }), { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' });
    }
    if (url.pathname.startsWith('/api/') && !url.pathname.startsWith('/api/public/')) {
      const m = routes.find((r) => r.method === req.method && r.re.test(url.pathname));
      if (!m) notFound('No such endpoint');
      ctx.params = url.pathname.match(m.re).groups || {};
      const exempt = ['/api/login', '/api/invitations/accept'].includes(url.pathname);
      if (req.method !== 'GET' && !exempt && ctx.session && req.headers['x-csrf'] !== ctx.session.csrf) deny('Missing CSRF token');
      const out = await m.handler(ctx);
      if (out && out.raw !== undefined) return send(res, 200, out.raw, { 'Content-Type': out.type, 'X-Robots-Tag': 'noindex', ...(out.headers || {}) });
      if (out && out.body !== undefined && out.headers) return json(res, out.status || 200, out.body, out.headers);
      return json(res, 200, out);
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');
    return publicRoutes(req, res, url);
  } catch (e) {
    const status = e.status || 500;
    if (status === 500) console.error(e);
    if (url.pathname.startsWith('/preview/')) return send(res, status, `<!doctype html><title>${status}</title><p style="font-family:system-ui;padding:40px">${esc(e.message)} — <a href="/vault">open the vault</a></p>`, { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex' });
    return json(res, status, { error: status === 500 ? 'Something went wrong (details in the server log, never in the response)' : e.message, ...(e.extra || {}) });
  }
});

jobs.register('visibility_audit', async (D) => { const a = await agent.audit(D, BASE, { actor: 'scheduler' }); const crit = a.findings.filter((f) => f.severity === 'critical'); if (crit.length) D.notifications.unshift({ id: uid('ntf'), userId: 'usr_owner', title: `Visibility: ${crit.length} critical issue(s)`, body: crit.map((c) => c.title).join('; '), at: now(), read: false }); return `${a.findings.length} findings (${crit.length} critical)`; });
jobs.register('backup', async (D) => { const b = backup.run(D, 'scheduler'); const v = backup.verify(D, b.id); if (!v.ok) throw new Error('Backup verification failed'); return `${b.id}: ${b.files} files, ${b.newBlobs} new blobs, verified`; });

server.listen(PORT, () => {
  jobs.start();
  console.log(`\n  Personal Website + Vault prototype\n\n  Public site   → http://localhost:${PORT}/\n  Private vault → http://localhost:${PORT}/vault\n\n  Demo sign-ins (local prototype only):\n    owner   owner@vault.local   / owner-demo\n    editor  editor@vault.local  / editor-demo\n    viewer  viewer@vault.local  / viewer-demo\n\n  Data is stored in ./data  (delete that folder to reset)\n`);
});
