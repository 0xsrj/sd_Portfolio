'use strict';
const { parse, evaluate } = require('./formula');
const perms = require('./perms');

const astCache = new Map();
function compile(src) {
  if (!astCache.has(src)) { try { astCache.set(src, { ast: parse(src) }); } catch (e) { astCache.set(src, { error: e.message }); } }
  return astCache.get(src);
}

function rollup(db, rec, cfg) {
  const kids = db.records.filter((r) => r.collectionId === cfg.collection && !r.archived && Array.isArray(r.values[cfg.via]) && r.values[cfg.via].includes(rec.id))
    .filter((r) => !cfg.where || r.values[cfg.where.field] !== cfg.where.neq);
  if (cfg.op === 'count') return kids.length;
  const vals = kids.map((r) => Number(r.values[cfg.field])).filter((n) => !Number.isNaN(n));
  if (!vals.length) return null;
  if (cfg.op === 'sum') return vals.reduce((a, b) => a + b, 0);
  if (cfg.op === 'min') return Math.min(...vals);
  if (cfg.op === 'max') return Math.max(...vals);
  return null;
}

// Computes rollups and formulas. Formulas may reference other formulas; a depth guard catches cycles.
function computed(db, col, rec) {
  const out = {};
  const byName = new Map(col.fields.map((f) => [f.name.toLowerCase(), f]));
  const stack = new Set();
  function valueOf(f) {
    if (f.type === 'rollup') return rollup(db, rec, f.rollup);
    if (f.type === 'formula') {
      if (stack.has(f.id)) throw new Error('Circular reference');
      stack.add(f.id);
      try {
        const c = compile(f.formula || '');
        if (c.error) throw new Error(c.error);
        return evaluate(c.ast, (name) => {
          const ref = byName.get(String(name).toLowerCase());
          if (!ref) throw new Error(`Unknown field {${name}}`);
          return valueOf(ref);
        });
      } finally { stack.delete(f.id); }
    }
    return rec.values[f.id];
  }
  for (const f of col.fields) {
    if (f.type !== 'rollup' && f.type !== 'formula') continue;
    try { const v = valueOf(f); out[f.id] = typeof v === 'number' && !Number.isFinite(v) ? null : v; } catch (e) { out[f.id] = { error: e.message }; }
  }
  return out;
}

function titleOf(db, rec) {
  const col = db.collections.find((c) => c.id === rec.collectionId);
  return (col && rec.values[col.titleField]) || '(untitled)';
}

// Serialize a record for a specific user. Relations to records they can't see are redacted (PRD §7.5, rule 6).
function serialize(db, user, rec) {
  const col = db.collections.find((c) => c.id === rec.collectionId);
  const values = { ...rec.values, ...computed(db, col, rec) };
  const rel = {};
  for (const f of col.fields) {
    if (f.type === 'relation') {
      rel[f.id] = (rec.values[f.id] || []).map((rid) => {
        const target = db.records.find((r) => r.id === rid);
        if (!target) return { id: rid, missing: true };
        return perms.can(db, user, 'record', rid, 'view') ? { id: rid, title: titleOf(db, target) } : { id: rid, restricted: true };
      });
    }
    if (f.type === 'file' && rec.values[f.id]) {
      const file = db.files.find((x) => x.id === rec.values[f.id]);
      rel[f.id] = file && perms.can(db, user, 'file', file.id, 'view') ? { id: file.id, name: file.name, mime: file.mime, public: file.public } : { id: rec.values[f.id], restricted: true };
    }
  }
  return { id: rec.id, collectionId: rec.collectionId, values, rel, published: rec.published, archived: rec.archived, createdAt: rec.createdAt, updatedAt: rec.updatedAt, access: perms.level(db, user, 'record', rec.id) };
}

// THE publication projection (PRD §6.5, §11.1). Public code paths call only this.
function publicProjection(db, collectionId) {
  const col = db.collections.find((c) => c.id === collectionId);
  if (!col) return [];
  const pubFields = col.fields.filter((f) => f.publishable);
  return db.records.filter((r) => r.collectionId === collectionId && r.published && !r.archived).map((r) => {
    const o = { id: r.id };
    for (const f of pubFields) {
      let v = r.values[f.id];
      if (f.type === 'file') {
        const file = db.files.find((x) => x.id === v);
        v = file && file.public ? { src: `/media/${file.publicSlug}`, alt: file.alt || '' } : null; // private files are never projected
      }
      o[f.name] = v ?? null;
    }
    return o;
  });
}

// Every value that must never appear publicly: unpublishable fields, unpublished records, private files' names.
function privateValues(db) {
  const vals = new Set();
  for (const r of db.records) {
    const col = db.collections.find((c) => c.id === r.collectionId);
    for (const f of col.fields) {
      const v = r.values[f.id];
      if (!['text', 'longtext', 'email', 'phone', 'url'].includes(f.type)) continue;
      if (typeof v !== 'string' || v.trim().length < 8) continue;
      const isPublic = r.published && f.publishable;
      const factPublic = col.id === 'col_facts' && r.values.f_fa_public === true;
      if (!isPublic && !factPublic) vals.add(v.trim());
    }
  }
  for (const f of db.files) if (!f.public) vals.add(f.key);
  return [...vals];
}

const VALID = {
  text: (v) => typeof v === 'string', longtext: (v) => typeof v === 'string',
  number: (v) => typeof v === 'number' && Number.isFinite(v), currency: (v) => typeof v === 'number' && Number.isFinite(v),
  boolean: (v) => typeof v === 'boolean',
  date: (v) => /^\d{4}-\d{2}-\d{2}$/.test(v), datetime: (v) => !Number.isNaN(Date.parse(v)),
  url: (v) => /^https?:\/\/[^\s]+$/.test(v), email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), phone: (v) => /^[+()\d\s-]{6,20}$/.test(v),
  select: (v, f) => (f.options || []).includes(v), multiselect: (v, f) => Array.isArray(v) && v.every((x) => (f.options || []).includes(x)),
  relation: (v) => Array.isArray(v) && v.every((x) => typeof x === 'string'), file: (v) => typeof v === 'string',
};
function validateValues(db, col, values, { partial } = {}) {
  const errors = {};
  const clean = {};
  for (const f of col.fields) {
    if (!(f.id in values)) { if (!partial && f.required) errors[f.id] = 'Required'; continue; }
    if (f.type === 'formula' || f.type === 'rollup') continue;
    let v = values[f.id];
    if (v === '' || v === null || (Array.isArray(v) && !v.length && f.type !== 'multiselect' && f.type !== 'relation')) { if (f.required) errors[f.id] = 'Required'; clean[f.id] = null; continue; }
    if ((f.type === 'number' || f.type === 'currency') && typeof v === 'string') v = Number(v);
    const check = VALID[f.type];
    if (check && !check(v, f)) { errors[f.id] = `Invalid ${f.type}`; continue; }
    if (f.type === 'relation' && v.some((rid) => !db.records.find((r) => r.id === rid && r.collectionId === f.relationTo))) { errors[f.id] = 'Unknown related record'; continue; }
    if (f.type === 'file' && !db.files.find((x) => x.id === v)) { errors[f.id] = 'Unknown file'; continue; }
    clean[f.id] = v;
  }
  return { errors, clean };
}

module.exports = { computed, serialize, publicProjection, privateValues, validateValues, titleOf, compile };
