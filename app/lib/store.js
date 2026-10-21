'use strict';
// JSON-file data store. In production this is managed PostgreSQL (see PRD §12.3);
// the shapes here mirror the conceptual data model in PRD §11.
const fs = require('fs');
const path = require('path');

const DATA = process.env.VAULT_DATA_DIR || path.join(__dirname, '..', 'data');
const DBF = path.join(DATA, 'db.json');
const FILES = path.join(DATA, 'files');          // private object storage (R2 in production)
const BACKUPS = path.join(DATA, 'backups');      // isolated backup target in production
const OUTBOX = path.join(DATA, 'outbox.log');    // simulated email provider

let db = null;
let timer = null;

function load() {
  fs.mkdirSync(FILES, { recursive: true });
  fs.mkdirSync(path.join(BACKUPS, 'blobs'), { recursive: true });
  if (!fs.existsSync(DBF)) {
    db = require('./seed').seed({ FILES });
    flush();
  } else {
    db = JSON.parse(fs.readFileSync(DBF, 'utf8'));
    if (migrate(db)) flush();
  }
  return db;
}
// Design v2 ("dawn + sun wheel"): moves an existing workspace to the new default theme and
// regenerates only the cover images the prototype itself created. Your content is untouched.
function migrate(d) {
  if ((d.meta && d.meta.schema) >= 2) return false;
  const { cover } = require('./seed');
  const { sha256 } = require('./util');
  const theme = { preset: 'dawn', brand: '#E0892B', motion: 'expressive' };
  for (const s of [d.site.draft, d.site.published]) s.theme = { ...s.theme, ...theme };
  const heroFix = (blocks) => blocks.forEach((b) => { if (b.type === 'hero' && !b.ornament) { b.ornament = 'ସୂରଜ'; b.ornamentNote = 'Suraj means sun'; if (b.eyebrow === 'Bhubaneswar · Odisha · India') b.eyebrow = 'Bhubaneswar, Odisha'; } });
  const home = d.pages.find((p) => p.id === 'pg_home');
  if (home) { heroFix(home.draft.blocks); home.versions.forEach((v) => heroFix(v.snapshot.blocks)); }
  const covers = { file_cover_ds: ['DrushtiSathi', 'Odia-first reading assistant', 0], file_cover_vl: ['VaaniLekh', 'Writing companion', 1], file_cover_site: ['Website + Vault', 'Personal site, CMS and private vault', 2] };
  for (const f of d.files) {
    if (!covers[f.id] || f.uploadedBy) continue;
    const buf = Buffer.from(cover(...covers[f.id]));
    fs.writeFileSync(path.join(FILES, f.key), buf);
    f.size = buf.length; f.hash = sha256(buf); f.updatedAt = new Date().toISOString();
  }
  d.meta = { ...(d.meta || {}), schema: 2 };
  d.activity.unshift({ id: 'act_migrate_v2', at: new Date().toISOString(), actor: 'system', action: 'migration.design_v2', target: 'theme + seeded covers', outcome: 'ok' });
  return true;
}
function get() { return db; }
function replace(next) { db = next; flush(); }
function save() { clearTimeout(timer); timer = setTimeout(flush, 40); }
function flush() {
  const tmp = DBF + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 1));
  fs.renameSync(tmp, DBF);
}

module.exports = { load, get, save, flush, replace, paths: { DATA, DBF, FILES, BACKUPS, OUTBOX } };
