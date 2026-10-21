'use strict';
/*
  Visibility Agent (SEO · AEO · GEO) — rule-based prototype.
  It crawls the PUBLIC site over HTTP exactly like a search engine would, records evidence,
  scores findings, and proposes the smallest useful change. It can write CMS *drafts* only.
  Publishing stays an owner action (Agent Instructions §4). In production an LLM would draft
  copy inside the same approval-gated workflow; the gates do not change.
*/
const crypto = require('crypto');
const { mdText, esc } = require('./util');
const { privateValues } = require('./records');

const CONF = { Verified: 5, 'Strongly supported': 4, Likely: 3, Hypothesis: 2, Unknown: 1 };
const fid = (check, url) => 'fnd_' + crypto.createHash('sha1').update(check + '|' + url).digest('hex').slice(0, 10);

function between(html, re) { const m = html.match(re); return m ? m[1] : null; }
function all(html, re) { return [...html.matchAll(re)].map((m) => m[1]); }
function textOf(html) {
  return html.replace(/<head>[\s\S]*?<\/head>/, ' ').replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<header[\s\S]*?<\/header>/g, ' ').replace(/<footer[\s\S]*?<\/footer>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
}
const unesc = (s) => String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

function trimTo(s, n) { s = s.replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; const cut = s.slice(0, n - 1); return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\-—]+$/, '') + '…'; }

function pageForPath(db, p) {
  const slug = p.replace(/^\//, '');
  return db.pages.find((x) => x.publishedVersionId && x.versions.find((v) => v.id === x.publishedVersionId).snapshot.slug === slug);
}
function liveSnap(page) { return page.versions.find((v) => v.id === page.publishedVersionId).snapshot; }

function proposeDescription(snap, site) {
  const texts = snap.blocks.filter((b) => !b.hidden).map((b) => b.type === 'hero' ? b.text : b.type === 'richtext' ? mdText(b.text) : '').filter((t) => t && t.length > 40);
  const base = texts[0] || `${snap.title} by ${site.person.name}.`;
  return trimTo(base, 155);
}
function proposeTitle(snap, site) {
  const t = snap.title.replace(/^Draft:\s*/i, '');
  const cand = t.toLowerCase().includes(site.person.name.toLowerCase()) ? t : `${t} — ${site.person.name}`;
  return trimTo(cand, 60);
}

async function audit(db, baseUrl, { actor = 'visibility-agent' } = {}) {
  const startedAt = new Date().toISOString();
  const site = db.site.published;
  const canonBase = site.canonicalDomain.replace(/\/$/, '');
  const findings = [];
  const evidenceLog = [];
  const add = (f) => {
    const priority = f.severity === 'critical' ? 999 : Math.round(((f.impact || 3) * CONF[f.confidence || 'Likely'] * (f.urgency || 3)) / Math.max(1, f.effort || 1) * 10) / 10;
    findings.push({ id: fid(f.check, f.url || 'site'), status: 'open', detectedAt: startedAt, priority, ...f });
  };
  const get = async (p, opts) => {
    const r = await fetch(baseUrl + p, { redirect: 'manual', ...opts });
    const body = await r.text();
    evidenceLog.push({ url: p, status: r.status, bytes: body.length });
    return { status: r.status, headers: r.headers, body };
  };

  // ---------- site-level ----------
  const robots = await get('/robots.txt');
  if (robots.status !== 200) add({ check: 'robots.missing', category: 'Crawlability', severity: 'high', title: 'robots.txt is missing', url: '/robots.txt', evidence: [`HTTP ${robots.status}`], recommendation: 'Serve a robots.txt that allows public pages, disallows /vault and /api, and links the sitemap.', confidence: 'Verified', impact: 4, effort: 1 });
  else {
    const lines = robots.body.split('\n').map((l) => l.trim().toLowerCase());
    if (lines.includes('disallow: /')) add({ check: 'robots.blockall', category: 'Crawlability', severity: 'critical', title: 'robots.txt blocks the entire site', url: '/robots.txt', evidence: ['Found "Disallow: /"'], recommendation: 'Remove the site-wide disallow immediately.', confidence: 'Verified', impact: 5, effort: 1 });
    if (!lines.some((l) => l.startsWith('disallow: /vault'))) add({ check: 'robots.vault', category: 'Privacy boundary', severity: 'high', title: 'robots.txt does not disallow /vault', url: '/robots.txt', evidence: ['No "Disallow: /vault" line'], recommendation: 'Disallow /vault and /api. (Authentication is the real control; this only reduces crawl noise.)', confidence: 'Verified', impact: 3, effort: 1 });
    if (!lines.some((l) => l.startsWith('sitemap:'))) add({ check: 'robots.sitemap', category: 'Crawlability', severity: 'low', title: 'robots.txt does not reference the sitemap', url: '/robots.txt', evidence: ['No Sitemap: line'], recommendation: 'Add a Sitemap: line with the canonical sitemap URL.', confidence: 'Verified', impact: 2, effort: 1 });
  }

  const sm = await get('/sitemap.xml');
  const locs = sm.status === 200 ? all(sm.body, /<loc>([^<]+)<\/loc>/g).map(unesc) : [];
  if (sm.status !== 200) add({ check: 'sitemap.missing', category: 'Indexability', severity: 'high', title: 'sitemap.xml is missing', url: '/sitemap.xml', evidence: [`HTTP ${sm.status}`], recommendation: 'Generate a sitemap from published pages only.', confidence: 'Verified', impact: 4, effort: 1 });
  const published = db.pages.filter((p) => p.publishedVersionId && !liveSnap(p).seo.noindex);
  const expected = published.map((p) => canonBase + (liveSnap(p).slug ? '/' + liveSnap(p).slug : '/'));
  for (const e of expected) if (!locs.includes(e)) add({ check: 'sitemap.omits', category: 'Indexability', severity: 'medium', title: 'Published page missing from sitemap', url: e.replace(canonBase, '') || '/', evidence: [`${e} not in sitemap.xml`], recommendation: 'Include every indexable canonical URL in the sitemap.', confidence: 'Verified', impact: 3, effort: 1 });
  for (const l of locs) if (!expected.includes(l)) add({ check: 'sitemap.extra', category: 'Indexability', severity: /\/vault|\/api|\/preview/.test(l) ? 'critical' : 'medium', title: 'Sitemap lists a URL that is not a published page', url: l.replace(canonBase, ''), evidence: [`${l} in sitemap but not published/indexable`], recommendation: 'Remove drafts, private and utility URLs from the sitemap.', confidence: 'Verified', impact: 4, effort: 1 });

  if (!site.canonicalVerified) add({ check: 'domain.unverified', category: 'Canonicalization', severity: 'high', title: 'Canonical domain not yet verified', url: 'site', evidence: [`Canonical URLs point to ${canonBase}`, 'Site settings: canonicalVerified = false', '02_WEBSITE_PROFILE: "Canonical website: To be confirmed"'], recommendation: `Confirm ${canonBase} (https, with or without www) is the live production host, then mark it verified in Site settings. Every canonical, sitemap and JSON-LD URL depends on it.`, confidence: 'Unknown', impact: 5, urgency: 5, effort: 1 });
  if (!db.seo.gsc) add({ check: 'data.gsc', category: 'Measurement', severity: 'info', title: 'No Search Console data connected', url: 'site', evidence: ['No GSC property connected or export imported'], recommendation: 'Verify the domain property in Google Search Console and import a Performance → Queries export (Visibility → Search data). Until then, impressions, clicks and queries are Unknown.', confidence: 'Verified', impact: 4, effort: 2 });

  const vault = await get('/vault');
  if (!/noindex/i.test(vault.headers.get('x-robots-tag') || '')) add({ check: 'vault.indexable', category: 'Privacy boundary', severity: 'critical', title: 'Vault shell is indexable', url: '/vault', evidence: ['Missing X-Robots-Tag: noindex'], recommendation: 'Send X-Robots-Tag: noindex, nofollow on every vault and API response.', confidence: 'Verified', impact: 5, effort: 1 });
  for (const p of db.pages.filter((x) => !x.publishedVersionId)) {
    const r = await get('/' + p.draft.slug);
    if (r.status === 200) add({ check: 'draft.public', category: 'Privacy boundary', severity: 'critical', title: 'Unpublished draft is publicly reachable', url: '/' + p.draft.slug, evidence: [`HTTP 200 for a page that was never published`], recommendation: 'Drafts must 404 publicly. Investigate the router immediately.', confidence: 'Verified', impact: 5, effort: 2 });
  }

  // ---------- page-level ----------
  const priv = privateValues(db);
  const facts = db.records.filter((r) => r.collectionId === 'col_facts' && r.values.f_fa_public && r.values.f_fa_status !== 'Verified');
  const titles = new Map(); const descs = new Map();
  const internal = new Set();
  const factUse = new Map();
  const pagesInspected = [];
  for (const page of published) {
    const snap = liveSnap(page);
    const path = '/' + snap.slug;
    const r = await get(path);
    pagesInspected.push(path);
    if (r.status !== 200) { add({ check: 'page.status', category: 'Indexability', severity: 'high', title: `Published page returns ${r.status}`, url: path, evidence: [`HTTP ${r.status}`], recommendation: 'Fix the route or unpublish.', confidence: 'Verified', impact: 5, effort: 2 }); continue; }
    const html = r.body;
    const title = unesc(between(html, /<title>([^<]*)<\/title>/) || '');
    const desc = unesc(between(html, /<meta name="description" content="([^"]*)"/) || '');
    const canon = unesc(between(html, /<link rel="canonical" href="([^"]*)"/) || '');
    const h1s = all(html, /<h1[^>]*>([\s\S]*?)<\/h1>/g);
    const words = textOf(html).split(' ').filter(Boolean).length;
    const ld = all(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g);
    titles.set(title, [...(titles.get(title) || []), path]);
    if (desc) descs.set(desc, [...(descs.get(desc) || []), path]);

    if (/<meta name="robots" content="[^"]*noindex/.test(html)) add({ check: 'page.noindex', category: 'Indexability', severity: 'critical', title: 'Published page carries noindex', url: path, evidence: ['<meta name="robots" content="noindex">'], recommendation: 'Remove noindex unless the page is intentionally excluded.', confidence: 'Verified', impact: 5, effort: 1 });
    if (title.length < 15 || title.length > 65) add({ check: 'meta.title', category: 'On-page', severity: 'medium', title: title.length < 15 ? 'Title tag is too short to describe the page' : 'Title tag is long and may be truncated', url: path, evidence: [`<title> = "${title}" (${title.length} chars)`], recommendation: 'Use a specific, truthful title of roughly 30–60 characters that names the topic first.', confidence: 'Likely', impact: 3, effort: 1, proposal: { kind: 'seo', pageId: page.id, field: 'title', value: proposeTitle(snap, site) } });
    if (!desc) add({ check: 'meta.desc', category: 'On-page', severity: snap.slug.split('/').length > 1 || ['projects'].includes(snap.slug) ? 'high' : 'medium', title: 'Missing meta description', url: path, evidence: ['No <meta name="description">'], recommendation: 'Write a 120–155 character summary of what the reader gets. Search engines may still rewrite it.', confidence: 'Likely', impact: 3, effort: 1, proposal: { kind: 'seo', pageId: page.id, field: 'description', value: proposeDescription(snap, site) } });
    else if (desc.length < 70 || desc.length > 170) add({ check: 'meta.desclen', category: 'On-page', severity: 'low', title: 'Meta description length is outside 70–170 characters', url: path, evidence: [`${desc.length} chars`], recommendation: 'Aim for one or two complete sentences.', confidence: 'Hypothesis', impact: 2, effort: 1, proposal: { kind: 'seo', pageId: page.id, field: 'description', value: proposeDescription(snap, site) } });
    if (h1s.length !== 1) add({ check: 'page.h1', category: 'On-page', severity: 'medium', title: h1s.length ? `Page has ${h1s.length} H1 headings` : 'Page has no H1', url: path, evidence: [`H1 count: ${h1s.length}`], recommendation: 'Use exactly one H1 that states the page topic.', confidence: 'Likely', impact: 2, effort: 1 });
    const want = snap.seo.canonical || canonBase + (snap.slug ? path : '/');
    if (canon !== want) add({ check: 'page.canonical', category: 'Canonicalization', severity: 'high', title: 'Canonical URL mismatch', url: path, evidence: [`found "${canon}"`, `expected "${want}"`], recommendation: 'Point canonical to the preferred https URL.', confidence: 'Verified', impact: 4, effort: 1 });
    let parsed = [];
    for (const block of ld) { try { const j = JSON.parse(block); parsed = parsed.concat(j['@graph'] || [j]); } catch (e) { add({ check: 'ld.invalid', category: 'Structured data', severity: 'high', title: 'Invalid JSON-LD', url: path, evidence: [e.message], recommendation: 'Fix the JSON-LD syntax.', confidence: 'Verified', impact: 3, effort: 1 }); } }
    const types = parsed.map((x) => x['@type']);
    if (snap.slug === '' && !types.includes('Person')) add({ check: 'ld.person', category: 'Entity', severity: 'medium', title: 'Home page has no Person markup', url: path, evidence: [`Types: ${types.join(', ') || 'none'}`], recommendation: 'Add Person + WebSite JSON-LD that matches visible content.', confidence: 'Likely', impact: 3, effort: 1 });
    const person = parsed.find((x) => x['@type'] === 'Person');
    if (person && (!person.sameAs || !person.sameAs.length) && snap.slug === '') add({ check: 'entity.sameas', category: 'Entity', severity: 'low', title: 'Person markup has no verified profile links (sameAs)', url: path, evidence: ['sameAs is empty'], recommendation: 'Add only profiles you control (e.g. LinkedIn, GitHub) once their URLs are verified. Never add profiles that are not yours.', confidence: 'Hypothesis', impact: 2, effort: 1 });
    for (const m of html.matchAll(/<img\b[^>]*>/g)) {
      const alt = (m[0].match(/alt="([^"]*)"/) || [])[1];
      const src = (m[0].match(/src="([^"]*)"/) || [])[1];
      if (!alt) {
        const file = db.files.find((f) => src && src.endsWith('/' + f.publicSlug));
        const blockRef = snap.blocks.find((b) => b.type === 'image' && b.file === (file && file.id) && !b.alt);
        add({ check: 'img.alt:' + src, category: 'Images', severity: 'medium', title: 'Image has empty alt text', url: path, evidence: [`<img src="${src}" alt="">`], recommendation: 'Describe what the image shows and why it is there. Use empty alt only for purely decorative images.', confidence: 'Likely', impact: 2, effort: 1, proposal: blockRef ? { kind: 'block', pageId: page.id, blockId: blockRef.id, field: 'alt', value: `Cover illustration for the ${file.name.replace(/-cover\.\w+$/, '').replace(/[-_]/g, ' ')} project` } : (file ? { kind: 'file_alt', fileId: file.id, field: 'alt', value: `Cover illustration for the ${file.name.replace(/-cover\.\w+$/, '').replace(/[-_]/g, ' ')} project` } : null) });
      }
    }
    if (!/property="og:image"/.test(html)) add({ check: 'og.image', category: 'Social preview', severity: 'low', title: 'No social preview image', url: path, evidence: ['Missing og:image'], recommendation: 'Choose a public image in page SEO settings.', confidence: 'Likely', impact: 1, effort: 1 });
    if (words < 120 && snap.slug !== 'contact') add({ check: 'content.thin', category: 'Content', severity: 'low', title: 'Very little text on the page', url: path, evidence: [`~${words} words of main content`], recommendation: 'Hypothesis: add context a recruiter or peer would need (what, why, outcome, your role). Do not pad.', confidence: 'Hypothesis', impact: 2, effort: 3 });
    for (const v of priv) if (html.includes(v)) add({ check: 'privacy.leak:' + crypto.createHash('sha1').update(v).digest('hex').slice(0, 6), category: 'Privacy boundary', severity: 'critical', title: 'Private vault value appears on a public page', url: path, evidence: [`A non-publishable value (${v.length} chars) was found in the HTML`], recommendation: 'Unpublish or edit the page immediately and review the projection.', confidence: 'Verified', impact: 5, effort: 1 });
    const lower = textOf(html).toLowerCase();
    for (const f of facts) if (String(f.values.f_fa_value).split(/[,()·–]/).map((x) => x.trim()).filter((x) => x.length >= 5).some((chunk) => lower.includes(chunk.toLowerCase()))) factUse.set(f, [...(factUse.get(f) || []), path]);
    if (page.template === 'article' && !(page.meta && page.meta.date)) add({ check: 'article.date', category: 'Content', severity: 'low', title: 'Article has no visible publication date', url: path, evidence: ['No <time>'], recommendation: 'Show the original publication date.', confidence: 'Likely', impact: 1, effort: 1 });
    for (const href of all(html, /href="(\/[^"#?]*)"/g)) if (!href.startsWith('/media/')) internal.add(href);
  }
  if (factUse.size) add({ check: 'facts.unverified', category: 'Accuracy', severity: 'medium', title: `Published pages rely on ${factUse.size} unverified fact${factUse.size > 1 ? 's' : ''}`, url: 'site', evidence: [...factUse].map(([f, ps]) => `${f.values.f_fa_fact}: “${f.values.f_fa_value}” — ${f.values.f_fa_status} — used on ${ps.join(', ')}`), recommendation: 'Confirm each fact in Vault → Approved facts (or correct the pages). Consistent entity facts help search and AI answers — but only if they are true.', confidence: 'Verified', impact: 4, urgency: 4, effort: 1 });
  for (const [t, ps] of titles) if (ps.length > 1) add({ check: 'dup.title', category: 'On-page', severity: 'medium', title: 'Duplicate title tags', url: ps.join(', '), evidence: [`"${t}" used on ${ps.length} pages`], recommendation: 'Give each page a distinct title.', confidence: 'Verified', impact: 3, effort: 1 });
  for (const [d, ps] of descs) if (ps.length > 1) add({ check: 'dup.desc', category: 'On-page', severity: 'low', title: 'Duplicate meta descriptions', url: ps.join(', '), evidence: [`Same description on ${ps.length} pages`], recommendation: 'Write page-specific descriptions.', confidence: 'Verified', impact: 2, effort: 1 });
  for (const href of internal) {
    if (href === '/sitemap.xml') continue;
    const r = await get(href);
    if (r.status >= 400) add({ check: 'link.broken', category: 'Internal links', severity: 'high', title: 'Broken internal link', url: href, evidence: [`HTTP ${r.status}`], recommendation: 'Fix the link or add a redirect.', confidence: 'Verified', impact: 4, effort: 1 });
  }

  // reconcile with previous audit: keep status of tasks, mark fixed ones resolved
  const prev = db.seo.audits[0];
  const ids = new Set(findings.map((f) => f.id));
  const resolved = prev ? prev.findings.filter((f) => f.status === 'open' && !ids.has(f.id)).map((f) => ({ ...f, status: 'resolved', resolvedAt: startedAt })) : [];
  findings.sort((a, b) => b.priority - a.priority);
  const auditRec = { id: 'aud_' + crypto.randomBytes(4).toString('hex'), at: startedAt, finishedAt: new Date().toISOString(), actor, pagesInspected, requests: evidenceLog.length, findings, resolved, tools: ['HTTP crawl of public site', 'robots.txt', 'sitemap.xml', 'HTML/JSON-LD parse', 'privacy projection check'], limitations: [db.seo.gsc ? null : 'No Search Console data — demand, impressions and indexation are Unknown', 'Core Web Vitals not measured (needs field data, e.g. CrUX)', 'Rendering checked as server HTML only', 'Off-site entity signals not checked'].filter(Boolean) };
  db.seo.audits.unshift(auditRec);
  db.seo.audits = db.seo.audits.slice(0, 20);
  return auditRec;
}

// Required response format (Agent Instructions §13)
function report(db) {
  const a = db.seo.audits[0];
  if (!a) return '# No audit yet\n\nRun an audit first.';
  const open = a.findings;
  const crit = open.filter((f) => f.severity === 'critical');
  const top = open.slice(0, 5);
  const tasks = db.seo.tasks;
  const L = [];
  L.push(`# Visibility report — ${a.at.slice(0, 16).replace('T', ' ')} UTC`);
  L.push('## 1. Executive Summary');
  L.push(`Audited ${a.pagesInspected.length} published pages with ${a.requests} HTTP requests. Found ${open.length} open findings (${crit.length} critical). ${a.resolved.length} findings from the previous audit are now resolved.`);
  L.push(crit.length ? `**Most important:** ${crit[0].title} (${crit[0].url}).` : `**Most important:** ${top[0] ? `${top[0].title} (${top[0].url})` : 'nothing urgent'}. No privacy or deindexing emergencies detected.`);
  L.push('## 2. Evidence and Diagnosis');
  L.push(`Pages inspected: ${a.pagesInspected.join(', ')}.`);
  L.push(...top.map((f) => `- **${f.title}** — ${f.url} · ${f.category} · confidence: ${f.confidence}. Evidence: ${f.evidence.join('; ')}`));
  L.push('## 3. Prioritized Recommendations');
  L.push(...top.map((f, i) => `${i + 1}. ${f.recommendation} _(priority ${f.priority === 999 ? 'critical — bypasses scoring' : f.priority})_`));
  L.push('## 4. Proposed Changes');
  const props = open.filter((f) => f.proposal).slice(0, 5);
  L.push(...(props.length ? props.map((f) => `- ${f.url}: set **${f.proposal.field}** → “${f.proposal.value}”`) : ['- None ready for drafting.']));
  L.push('## 5. Validation Plan');
  L.push('- After the owner publishes, re-fetch each changed URL and confirm the new value is present in the served HTML, status 200, canonical unchanged, no private values present.');
  L.push('## 6. Measurement Plan');
  L.push(db.seo.gsc ? `- Compare 28 days before and after each change in the imported Search Console data (${db.seo.gsc.rows.length} query rows, imported ${db.seo.gsc.importedAt.slice(0, 10)}). Separate branded and non-branded queries.` : '- **Unknown:** no Search Console data yet. Record the change date now; compare 28-day windows once data is connected. Do not attribute changes without data.');
  L.push('## 7. Risks and Open Questions');
  L.push(...a.limitations.map((l) => `- ${l}`));
  L.push(`- Open optimization tasks: ${tasks.filter((t) => !['completed', 'rejected', 'rolled_back'].includes(t.status)).length}; awaiting your approval: ${tasks.filter((t) => t.status === 'awaiting_approval').length}.`);
  return L.join('\n\n');
}

function parseGscCsv(text) {
  const lines = String(text).replace(/\r/g, '').split('\n').filter(Boolean);
  const head = lines.shift().split(',').map((h) => h.trim().toLowerCase());
  const qi = head.findIndex((h) => h.includes('quer')); const ci = head.indexOf('clicks'); const ii = head.indexOf('impressions'); const pi = head.findIndex((h) => h.startsWith('position'));
  if (qi < 0 || ci < 0 || ii < 0) throw new Error('Expected a Search Console "Queries" export with Query, Clicks, Impressions columns');
  return lines.map((l) => { const c = l.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map((x) => x.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"')); return { query: c[qi], clicks: Number(c[ci]) || 0, impressions: Number(c[ii]) || 0, position: pi >= 0 ? Number(c[pi]) || null : null }; });
}

module.exports = { audit, report, parseGscCsv, pageForPath, liveSnap, esc };
