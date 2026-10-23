import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const failures = [];
const warnings = [];
const check = (condition, message) => {
  if (!condition) failures.push(message);
};
const warn = (condition, message) => {
  if (!condition) warnings.push(message);
};

for (const path of [
  'AGENTS.md',
  '.github/copilot-instructions.md',
  'docs/context.md',
  'docs/prd.md',
  'docs/design.md',
  'docs/trd.md',
  'docs/seo.md',
  'docs/agent.md',
  'docs/status.md',
  'docs/approval-matrix.md',
  'docs/route-manifest.json',
  'app/lib/agent.js',
]) {
  check(existsSync(path), `Missing required project file: ${path}`);
}

const manifest = JSON.parse(readFileSync('docs/route-manifest.json', 'utf8'));
for (const route of manifest.routes) {
  if (route.path.startsWith('/api/')) continue;
  const sourcePath = route.path === '/' ? 'app/page.tsx'
    : route.path === '/robots.txt' ? 'app/robots.ts'
      : route.path === '/sitemap.xml' ? 'app/sitemap.ts'
        : `app${route.path}/page.tsx`;
  check(existsSync(sourcePath), `Route manifest points to missing source: ${route.path} (${sourcePath})`);
}

const packageJson = JSON.parse(readFileSync('package.json', 'utf8'));
check(packageJson.scripts?.lint === 'eslint .', 'Lint must use the deterministic ESLint CLI.');
check(typeof packageJson.scripts?.doctor === 'string', 'Missing npm doctor script.');
check(typeof packageJson.scripts?.audit === 'string', 'Missing npm audit script.');

const vault = readFileSync('components/auth/vault-auth-form.tsx', 'utf8');
const vaultPage = readFileSync('app/vault/page.tsx', 'utf8');
check(vault.includes('DEMO DATA') && vaultPage.includes('Prototype'), 'Vault must be explicitly labeled as a prototype.');
check(!vault.includes('passkey.trim().length >= 4'), 'Vault must not accept arbitrary four-character passkeys.');
warn(existsSync('.vscode/mcp.json'), 'No workspace MCP configuration exists; this is intentional until an integration is approved.');
warn(existsSync('.github/workflows/check.yml'), 'No CI workflow exists; add one after a Git remote is configured.');

try {
  execFileSync(process.execPath, ['scripts/check-themes.mjs'], { encoding: 'utf8' });
} catch (error) {
  const output = [error.stdout, error.stderr].filter(Boolean).join('\n').trim();
  failures.push(`Theme check failed${output ? `:\n${output}` : '.'}`);
}

if (warnings.length) {
  console.log('Warnings:');
  warnings.forEach((message) => console.log(`- ${message}`));
}
if (failures.length) {
  console.error('Doctor failed:');
  failures.forEach((message) => console.error(`- ${message}`));
  process.exitCode = 1;
} else {
  console.log('Doctor passed: required documentation, route manifest, prototype guard, and theme checks are healthy.');
}
