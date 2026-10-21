'use strict';
// Sessions, password hashing, CSRF, rate limiting and short-lived signed URLs.
// Production: a managed auth provider (PRD O-03). The guarantees are the same shape.
const crypto = require('crypto');

const SECRET = process.env.VAULT_SECRET || crypto.randomBytes(32).toString('hex'); // new per run → old signed links die on restart
const SESSION_TTL = 8 * 3600 * 1000;
const sessions = new Map(); // token -> { userId, csrf, exp }

function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(pw, salt, 32).toString('hex');
  return { salt, pwHash: hash };
}
function verifyPassword(user, pw) {
  const h = crypto.scryptSync(String(pw), user.salt, 32);
  const expected = Buffer.from(user.pwHash, 'hex');
  return h.length === expected.length && crypto.timingSafeEqual(h, expected);
}

function createSession(userId) {
  const token = crypto.randomBytes(24).toString('hex');
  const csrf = crypto.randomBytes(16).toString('hex');
  sessions.set(token, { userId, csrf, exp: Date.now() + SESSION_TTL });
  return { token, csrf };
}
function getSession(token) {
  const s = token && sessions.get(token);
  if (!s) return null;
  if (s.exp < Date.now()) { sessions.delete(token); return null; }
  return s;
}
function destroySession(token) { sessions.delete(token); }
function revokeUserSessions(userId) {
  for (const [k, v] of sessions) if (v.userId === userId) sessions.delete(k);
}

function parseCookies(req) {
  const out = {};
  (req.headers.cookie || '').split(';').forEach((p) => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}

// naive in-memory rate limiter for sensitive endpoints
const buckets = new Map();
function rateLimit(key, max, windowMs) {
  const t = Date.now();
  const b = buckets.get(key) || { n: 0, reset: t + windowMs };
  if (t > b.reset) { b.n = 0; b.reset = t + windowMs; }
  b.n++;
  buckets.set(key, b);
  return b.n <= max;
}

// Short-lived signed URL for file preview/download (PRD §8.4)
function sign(fileId, userId, ttlSec = 300) {
  const exp = Math.floor(Date.now() / 1000) + ttlSec;
  const sig = crypto.createHmac('sha256', SECRET).update(`${fileId}.${userId}.${exp}`).digest('hex').slice(0, 32);
  return { exp, sig, url: `/api/files/${fileId}/signed?u=${userId}&exp=${exp}&sig=${sig}` };
}
function verifySig(fileId, userId, exp, sig) {
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  const good = crypto.createHmac('sha256', SECRET).update(`${fileId}.${userId}.${exp}`).digest('hex').slice(0, 32);
  return good.length === String(sig).length && crypto.timingSafeEqual(Buffer.from(good), Buffer.from(String(sig)));
}

function inviteToken() {
  const token = crypto.randomBytes(20).toString('hex');
  return { token, tokenHash: crypto.createHash('sha256').update(token).digest('hex') };
}
const hashToken = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');

module.exports = { hashPassword, verifyPassword, createSession, getSession, destroySession, revokeUserSessions, parseCookies, rateLimit, sign, verifySig, inviteToken, hashToken, sessions };
