import { readFile } from 'node:fs/promises';

const css = await readFile('app/globals.css', 'utf8');
const requiredThemes = ['approved', 'editorial', 'ember', 'coastal'];
const requiredTokens = [
  '--bg-canvas',
  '--bg-surface',
  '--text-primary',
  '--text-secondary',
  '--accent-orange',
  '--border-subtle',
];

const missingThemes = requiredThemes.filter(
  (theme) => theme !== 'approved' && !css.includes(`[data-theme="${theme}"]`),
);
const missingTokens = requiredTokens.filter((token) => !css.includes(token));

if (missingThemes.length || missingTokens.length) {
  if (missingThemes.length) console.error(`Missing theme selectors: ${missingThemes.join(', ')}`);
  if (missingTokens.length) console.error(`Missing semantic tokens: ${missingTokens.join(', ')}`);
  process.exitCode = 1;
} else {
  console.log(`Theme check passed: ${requiredThemes.length} themes and ${requiredTokens.length} semantic tokens found.`);
}
