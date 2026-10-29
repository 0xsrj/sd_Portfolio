// Pings IndexNow (Bing, Yandex, Seznam, etc.) with updated URLs.
// Usage: INDEXNOW_KEY=... node scripts/indexnow.mjs [/path ...]   (defaults to every indexable route)
import { readFileSync } from 'node:fs';

const SITE = 'https://surajdhal.com';
const key = process.env.INDEXNOW_KEY;
if (!key) {
  console.error('INDEXNOW_KEY is not set.');
  process.exit(1);
}

const manifest = JSON.parse(readFileSync('docs/route-manifest.json', 'utf8'));
const paths = process.argv.slice(2).length
  ? process.argv.slice(2)
  : manifest.routes.filter((r) => r.indexable).map((r) => r.path);

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: new URL(SITE).host,
    key,
    keyLocation: `${SITE}/indexnow-key.txt`,
    urlList: paths.map((p) => new URL(p, SITE).href),
  }),
});

console.log(`IndexNow ${response.status} for ${paths.length} URL(s): ${paths.join(', ')}`);
process.exit(response.ok ? 0 : 1);
