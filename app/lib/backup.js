'use strict';
/*
  Backup & recovery (PRD §14).
  - Daily snapshot of the database + a manifest of every file object with its SHA-256.
  - Files are stored content-addressed (blobs/<hash>), so 30 daily snapshots of an unchanged
    100 GB library cost ~1 copy, not 30 (PRD §14.3 "avoid 30 full copies").
  - Retention: snapshots older than 30 days are pruned; blobs no longer referenced are removed.
  - Verify = re-hash every blob and check every metadata→object reference.
  Production: a separate account/provider with write-only credentials (PRD §14.4).
*/
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const store = require('./store');
const { sha256 } = require('./util');

const RETENTION_DAYS = 30;
const dir = () => store.paths.BACKUPS;

function run(db, actor = 'scheduler') {
  const id = 'bk_' + new Date().toISOString().replace(/[:.]/g, '-');
  const target = path.join(dir(), id);
  fs.mkdirSync(target, { recursive: true });
  const dbJson = JSON.stringify(db);
  fs.writeFileSync(path.join(target, 'db.json'), dbJson);
  let newBlobs = 0; let reused = 0; let bytes = 0;
  const manifest = [];
  for (const f of db.files) {
    const src = path.join(store.paths.FILES, f.key);
    if (!fs.existsSync(src)) { manifest.push({ fileId: f.id, key: f.key, hash: f.hash, missing: true }); continue; }
    const blob = path.join(dir(), 'blobs', f.hash);
    if (!fs.existsSync(blob)) { fs.copyFileSync(src, blob); newBlobs++; bytes += f.size; } else reused++;
    manifest.push({ fileId: f.id, key: f.key, hash: f.hash, size: f.size });
  }
  const meta = { id, at: new Date().toISOString(), actor, dbHash: sha256(dbJson), dbBytes: dbJson.length, files: manifest.length, newBlobs, reusedBlobs: reused, newBytes: bytes, status: 'completed' };
  fs.writeFileSync(path.join(target, 'manifest.json'), JSON.stringify({ ...meta, manifest }, null, 1));
  db.backups.unshift(meta);
  prune(db);
  return meta;
}

function prune(db) {
  const cutoff = Date.now() - RETENTION_DAYS * 86400000;
  const keep = []; const removed = [];
  for (const b of db.backups) (new Date(b.at).getTime() < cutoff ? removed : keep).push(b);
  for (const b of removed) fs.rmSync(path.join(dir(), b.id), { recursive: true, force: true });
  db.backups = keep;
  const live = new Set(db.files.map((f) => f.hash));
  for (const b of keep) { try { JSON.parse(fs.readFileSync(path.join(dir(), b.id, 'manifest.json'))).manifest.forEach((m) => live.add(m.hash)); } catch (_) { /* skip */ } }
  for (const h of fs.readdirSync(path.join(dir(), 'blobs'))) if (!live.has(h)) fs.rmSync(path.join(dir(), 'blobs', h));
  return removed.length;
}

function verify(db, id) {
  const b = db.backups.find((x) => x.id === id) || db.backups[0];
  if (!b) return { ok: false, checks: [{ name: 'Backup exists', ok: false }] };
  const target = path.join(dir(), b.id);
  const checks = [];
  const m = JSON.parse(fs.readFileSync(path.join(target, 'manifest.json')));
  const snap = fs.readFileSync(path.join(target, 'db.json'), 'utf8');
  checks.push({ name: 'Database snapshot hash matches', ok: sha256(snap) === b.dbHash });
  let parsed; try { parsed = JSON.parse(snap); checks.push({ name: 'Snapshot parses', ok: true }); } catch (e) { checks.push({ name: 'Snapshot parses', ok: false, detail: e.message }); }
  let bad = 0;
  for (const e of m.manifest) { const blob = path.join(dir(), 'blobs', e.hash); if (e.missing || !fs.existsSync(blob) || sha256(fs.readFileSync(blob)) !== e.hash) bad++; }
  checks.push({ name: `File objects intact (${m.manifest.length})`, ok: bad === 0, detail: bad ? `${bad} missing or corrupt` : '' });
  if (parsed) {
    const fileIds = new Set(parsed.files.map((f) => f.id));
    const refs = parsed.records.flatMap((r) => Object.values(r.values).filter((v) => typeof v === 'string' && v.startsWith('file_')));
    checks.push({ name: 'Record → file references resolve', ok: refs.every((r) => fileIds.has(r)) });
    const recIds = new Set(parsed.records.map((r) => r.id));
    const rels = parsed.records.flatMap((r) => Object.values(r.values).filter(Array.isArray).flat().filter((v) => typeof v === 'string' && v.startsWith('rec_')));
    checks.push({ name: 'Relations resolve', ok: rels.every((r) => recIds.has(r)) });
    checks.push({ name: 'Permission grants included', ok: Array.isArray(parsed.grants) });
    checks.push({ name: 'Scheduled jobs included (pending work recoverable)', ok: Array.isArray(parsed.jobs) && parsed.jobs.length > 0 });
    checks.push({ name: 'Public/private flags preserved', ok: parsed.files.every((f) => typeof f.public === 'boolean') && parsed.records.every((r) => typeof r.published === 'boolean') });
  }
  const ok = checks.every((c) => c.ok);
  b.verifiedAt = new Date().toISOString(); b.verified = ok;
  return { ok, backup: b.id, checks };
}

function restore(id) {
  const target = path.join(dir(), id);
  const snap = JSON.parse(fs.readFileSync(path.join(target, 'db.json'), 'utf8'));
  const m = JSON.parse(fs.readFileSync(path.join(target, 'manifest.json')));
  for (const e of m.manifest) { const blob = path.join(dir(), 'blobs', e.hash); if (fs.existsSync(blob)) fs.copyFileSync(blob, path.join(store.paths.FILES, e.key)); }
  const current = store.get();
  snap.backups = current.backups; // keep the backup catalog itself
  snap.activity.unshift({ id: 'act_' + crypto.randomBytes(4).toString('hex'), at: new Date().toISOString(), actor: 'usr_owner', action: 'backup.restored', target: id, outcome: 'ok' });
  store.replace(snap);
  return { restored: id, files: m.manifest.length };
}

function usage() {
  let blobs = 0; let n = 0;
  try { for (const h of fs.readdirSync(path.join(dir(), 'blobs'))) { blobs += fs.statSync(path.join(dir(), 'blobs', h)).size; n++; } } catch (_) { /* none */ }
  return { blobBytes: blobs, blobCount: n };
}

module.exports = { run, verify, restore, prune, usage, RETENTION_DAYS };
