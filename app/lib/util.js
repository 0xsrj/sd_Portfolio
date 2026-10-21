'use strict';
const crypto = require('crypto');

const uid = (p) => `${p}_${crypto.randomBytes(5).toString('hex')}`;
const now = () => new Date().toISOString();
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Only allow http(s), mailto, tel and site-relative links. Everything else (javascript:, data:) is dropped.
function safeUrl(u) {
  const s = String(u || '').trim();
  if (!s) return '';
  if (s.startsWith('/') && !s.startsWith('//')) return s;
  if (s.startsWith('#')) return s;
  try {
    const p = new URL(s);
    if (['http:', 'https:', 'mailto:', 'tel:'].includes(p.protocol)) return s;
  } catch (_) { /* invalid */ }
  return '';
}

// Tiny, safe markdown: escape first, then add a whitelisted set of formatting.
function inlineMd(t) {
  let s = esc(t);
  s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*(?!\s)(.+?)\*/g, '$1<em>$2</em>');
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, href) => {
    const raw = href.replace(/&amp;/g, '&');
    const ok = safeUrl(raw);
    if (!ok) return label;
    const ext = /^https?:/.test(ok);
    return `<a href="${esc(ok)}"${ext ? ' rel="noopener" target="_blank"' : ''}>${label}</a>`;
  });
  return s;
}
function md(text) {
  const blocks = String(text || '').replace(/\r/g, '').split(/\n{2,}/);
  return blocks.map((b) => {
    const lines = b.split('\n');
    if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
      return '<ul>' + lines.map((l) => `<li>${inlineMd(l.replace(/^\s*[-*]\s+/, ''))}</li>`).join('') + '</ul>';
    }
    if (lines.every((l) => /^\s*\d+\.\s+/.test(l))) {
      return '<ol>' + lines.map((l) => `<li>${inlineMd(l.replace(/^\s*\d+\.\s+/, ''))}</li>`).join('') + '</ol>';
    }
    const h = b.match(/^(#{2,4})\s+(.+)$/);
    if (h) return `<h${h[1].length}>${inlineMd(h[2])}</h${h[1].length}>`;
    if (!b.trim()) return '';
    return `<p>${lines.map(inlineMd).join('<br>')}</p>`;
  }).join('\n');
}
function mdText(text) {
  return String(text || '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`#>-]/g, '').replace(/\s+/g, ' ').trim();
}

function slugify(s) {
  return String(s || '').toLowerCase().normalize('NFKD').replace(/[^\w\s/-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^\/+|\/+$/g, '');
}

const clone = (o) => JSON.parse(JSON.stringify(o));

module.exports = { uid, now, sha256, esc, safeUrl, md, mdText, inlineMd, slugify, clone };
