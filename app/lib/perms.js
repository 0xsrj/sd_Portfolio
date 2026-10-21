'use strict';
/*
  Deterministic permission policy (PRD §9.3, decision O-09 — proposed):

  1. Owner can do everything. Nobody else can manage invitations, grants, schema, publishing or settings.
  2. No grant → no access (default deny).
  3. The most specific grant wins: a record/file grant overrides its collection grant.
  4. At the same level of specificity, deny beats allow.
  5. A role caps the level: a viewer can never edit, even with an "edit" grant.
  6. A relation never grants access to the related record (it is shown as "restricted").
  7. Public publication is separate: the public site reads only the publication projection.
*/
const RANK = { none: 0, view: 1, edit: 2 };
const ROLE_CAP = { owner: 'edit', editor: 'edit', viewer: 'view' };
const cap = (lvl, role) => (RANK[lvl] > RANK[ROLE_CAP[role] || 'none'] ? ROLE_CAP[role] : lvl);
const best = (gs) => gs.reduce((a, g) => (RANK[g.level] > RANK[a] ? g.level : a), 'none');

function explain(db, user, type, resId) {
  if (!user) return { level: 'none', rule: 'Not signed in → default deny' };
  if (user.role === 'owner') return { level: 'edit', rule: 'Owner has full access' };
  if (!user.active) return { level: 'none', rule: 'Account deactivated' };
  let collectionId = null;
  if (type === 'collection') collectionId = resId;
  if (type === 'record') {
    const r = db.records.find((x) => x.id === resId);
    if (!r) return { level: 'none', rule: 'Record does not exist' };
    collectionId = r.collectionId;
  }
  if (type === 'file') {
    const f = db.files.find((x) => x.id === resId);
    if (!f) return { level: 'none', rule: 'File does not exist' };
    collectionId = f.collectionId;
  }
  const mine = db.grants.filter((g) => g.userId === user.id && !g.revokedAt);
  if (type !== 'collection') {
    const direct = mine.filter((g) => g.resourceType === type && g.resourceId === resId);
    if (direct.some((g) => g.effect === 'deny')) return { level: 'none', rule: `Explicit deny on this ${type} (rule 4)`, grant: direct.find((g) => g.effect === 'deny').id };
    if (direct.length) {
      const lvl = cap(best(direct), user.role);
      return { level: lvl, rule: `Direct ${type} grant (rule 3)${lvl !== best(direct) ? `, capped by ${user.role} role (rule 5)` : ''}`, grant: direct[0].id };
    }
  }
  if (collectionId) {
    const cg = mine.filter((g) => g.resourceType === 'collection' && g.resourceId === collectionId);
    if (cg.some((g) => g.effect === 'deny')) return { level: 'none', rule: 'Explicit deny on the collection (rule 4)' };
    if (cg.length) {
      const lvl = cap(best(cg), user.role);
      return { level: lvl, rule: `Inherited from collection grant (rule 3)${lvl !== best(cg) ? `, capped by ${user.role} role (rule 5)` : ''}`, grant: cg[0].id };
    }
  }
  return { level: 'none', rule: 'No matching grant → default deny (rule 2)' };
}

const level = (db, user, type, id) => explain(db, user, type, id).level;
const can = (db, user, type, id, action) => RANK[level(db, user, type, id)] >= RANK[action === 'edit' ? 'edit' : 'view'];

// Collections visible in the sidebar: full grant, or at least one record grant inside it.
function visibleCollections(db, user) {
  if (!user) return [];
  if (user.role === 'owner') return db.collections.map((c) => ({ id: c.id, access: 'edit', scope: 'full' }));
  const out = [];
  for (const c of db.collections) {
    const lvl = level(db, user, 'collection', c.id);
    if (lvl !== 'none') { out.push({ id: c.id, access: lvl, scope: 'full' }); continue; }
    const anyRec = db.records.some((r) => r.collectionId === c.id && can(db, user, 'record', r.id, 'view'));
    if (anyRec) out.push({ id: c.id, access: 'view', scope: 'partial' });
  }
  return out;
}

module.exports = { explain, level, can, visibleCollections, RANK };
