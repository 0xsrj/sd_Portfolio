// Builds public/llms-full.txt from the prerendered HTML of every indexable route.
// Run after `next build` (npm run llms), then commit the output so deploys include it.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const SITE = 'https://surajdhal.com';
const manifest = JSON.parse(readFileSync('docs/route-manifest.json', 'utf8'));

const decode = (s) =>
  s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&ldquo;|&rdquo;/g, '"');

function htmlToMarkdown(html) {
  const main = html.match(/<body[^>]*>([\s\S]*)<\/body>/)?.[1] ?? html;
  return decode(
    main
      .replace(/<(script|style|svg|noscript)[\s\S]*?<\/\1>/g, '')
      .replace(/<h([1-4])[^>]*>([\s\S]*?)<\/h\1>/g, (_, n, t) => `\n\n${'#'.repeat(Number(n) + 1)} ${t}\n\n`)
      .replace(/<li[^>]*>/g, '\n- ')
      .replace(/<\/(p|div|section|article|li)>/g, '\n')
      .replace(/<[^>]+>/g, ' '),
  )
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line, i, all) => line && line !== all[i - 1])
    .join('\n')
    .replace(/\n(#+ )/g, '\n\n$1');
}

const sections = [];
for (const route of manifest.routes.filter((r) => r.indexable)) {
  const file = `.next/server/app/${route.path === '/' ? 'index' : route.path.slice(1)}.html`;
  if (!existsSync(file)) {
    console.error(`Missing prerendered HTML for ${route.path} (${file}). Run npm run build first.`);
    process.exit(1);
  }
  const html = readFileSync(file, 'utf8');
  const title = decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? route.path);
  sections.push(`# ${title}\n\nURL: ${new URL(route.path, SITE).href}\n\n${htmlToMarkdown(html)}`);
}

const header = `# Surajdhal.com — Full Site Text\n\n> Plain-text compilation of every public page on ${SITE} for AI retrieval. Index: ${SITE}/llms.txt\n\nGenerated: ${new Date().toISOString().slice(0, 10)}\n`;
writeFileSync('public/llms-full.txt', `${header}\n---\n\n${sections.join('\n\n---\n\n')}\n`);
console.log(`Wrote public/llms-full.txt (${sections.length} page(s)).`);
