/**
 * Route-by-route visibility audit for Surajdhal.com.
 *
 * Set AUDIT_URL to one URL to audit, or AUDIT_BASE_URL to audit the current
 * route manifest. The audit reports evidence for every route and exits non-zero
 * when a required check fails.
 */
const fs = require('node:fs');

const defaultBaseUrl = process.env.AUDIT_BASE_URL || process.env.AUDIT_URL || 'http://localhost:3000';
const baseUrl = new URL(defaultBaseUrl).origin;
const manifestRoutes = JSON.parse(fs.readFileSync('docs/route-manifest.json', 'utf8')).routes;
const routes = process.env.AUDIT_URL
  ? manifestRoutes.filter((route) => route.path === (new URL(process.env.AUDIT_URL).pathname || '/'))
  : manifestRoutes;

async function fetchRoute(path) {
  const response = await fetch(new URL(path, baseUrl), {
    signal: AbortSignal.timeout(10_000),
  });
  return { status: response.status, body: await response.text() };
}

function checkPage(route, body, status) {
  const { path } = route;
  const checks = [];
  const report = (name, passed, evidence) => {
    checks.push({ name, passed, evidence });
  };
  const title = body.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] || '';
  const description = body.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i)?.[1] || '';
  const h1Count = (body.match(/<h1[^>]*>/gi) || []).length;
  const images = body.match(/<img[^>]+>/gi) || [];
  const imagesWithAlt = images.filter((image) => /alt="[^"]+"/i.test(image)).length;

  report('HTTP status', status === 200, `${status}`);
  report('Title', title.length >= 40 && title.length <= 70, `${title.length} characters`);
  report('Meta description', description.length >= 120 && description.length <= 170, `${description.length} characters`);
  report('Single h1', h1Count === 1, `${h1Count} h1 element(s)`);
  report('Image alt text', imagesWithAlt === images.length, `${imagesWithAlt}/${images.length} images`);

  if (path === '/') {
    const hasPersonSchema = body.includes('application/ld+json') &&
      (body.includes('"@type":"Person"') || body.includes('"@type": "Person"')) &&
      body.includes('Suraj Dhal');
    report('Person JSON-LD', hasPersonSchema, hasPersonSchema ? 'Person schema found' : 'Person schema missing');
  }

  if (route.indexable === false) {
    const hasNoindex = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(body);
    report('Private/prototype noindex', hasNoindex, hasNoindex ? 'noindex found' : 'noindex missing');
  }

  return checks;
}

async function audit() {
  console.log(`\n🔍 Visibility audit: ${baseUrl}`);
  const routeResults = [];
  let failed = false;

  for (const route of routes) {
    const { path } = route;
    try {
      const result = await fetchRoute(path);
      const checks = path.endsWith('.txt')
        ? [
          { name: 'HTTP status', passed: result.status === 200, evidence: `${result.status}` },
          { name: 'Disallow directive', passed: /(?:^|\r?\n)Disallow:\s+\/\S*\s*(?:\r?\n|$)/.test(result.body), evidence: 'standalone Disallow path line' },
          { name: 'Sitemap directive', passed: /(?:^|\r?\n)Sitemap:\s*\S+\s*(?:\r?\n|$)/.test(result.body), evidence: 'Sitemap line found' },
        ]
        : path.endsWith('.xml')
          ? [
            { name: 'HTTP status', passed: result.status === 200, evidence: `${result.status}` },
            { name: 'Sitemap locations', passed: /<loc>[^<]+<\/loc>/i.test(result.body), evidence: 'at least one <loc> element' },
          ]
          : checkPage(route, result.body, result.status);
      const passed = checks.filter((check) => check.passed).length;
      const routePassed = passed === checks.length;
      failed ||= !routePassed;
      routeResults.push({ path, passed, total: checks.length, checks });
      console.log(`\n${routePassed ? '✅' : '❌'} ${path}: ${passed}/${checks.length} checks passed`);
      for (const check of checks) {
        console.log(`   ${check.passed ? '✅' : '❌'} ${check.name}: ${check.evidence}`);
      }
    } catch (error) {
      failed = true;
      routeResults.push({ path, passed: 0, total: 1, checks: [{ name: 'Request', passed: false, evidence: error.message }] });
      console.log(`\n❌ ${path}: request failed — ${error.message}`);
    }
  }

  const total = routeResults.reduce((sum, route) => sum + route.total, 0);
  const passed = routeResults.reduce((sum, route) => sum + route.passed, 0);
  console.log(`\nOverall evidence: ${passed}/${total} checks passed across ${routeResults.length} routes.`);
  if (failed) process.exitCode = 1;
}

audit().catch((error) => {
  console.error(`❌ Audit failed: ${error.message}`);
  process.exitCode = 1;
});
