'use strict';
/*
  Managed scheduler + workers (PRD §10.3), simulated in-process.
  - Job definitions live in the database (not in a queue) → they survive restarts and restores.
  - Each run has an idempotency key (jobId + scheduled time). A retry never sends twice.
  - Failures retry with backoff (max 3 attempts) and are visible in the job history.
  - Times are stored in UTC and displayed in the workspace time zone (Asia/Kolkata).
*/
const fs = require('fs');
const crypto = require('crypto');
const store = require('./store');

const TICK_MS = 5000;
const MAX_ATTEMPTS = 3;
const handlers = {};
const sentKeys = new Set();

function nextRun(job) {
  const d = new Date(job.runAt);
  if (job.recurrence === 'daily') d.setUTCDate(d.getUTCDate() + 1);
  else if (job.recurrence === 'weekly') d.setUTCDate(d.getUTCDate() + 7);
  else return null;
  while (d < new Date()) d.setUTCDate(d.getUTCDate() + (job.recurrence === 'weekly' ? 7 : 1));
  return d.toISOString();
}

function log(db, actor, action, target, outcome = 'ok') {
  db.activity.unshift({ id: 'act_' + crypto.randomBytes(4).toString('hex'), at: new Date().toISOString(), actor, action, target, outcome });
  db.activity = db.activity.slice(0, 500);
}

function deliver(db, job, runKey) {
  const p = job.payload;
  const user = db.users.find((u) => u.id === p.userId && u.active);
  if (!user) throw new Error('Recipient no longer has access');
  let title = p.title; let body = p.body;
  if (p.recordId) {
    const rec = db.records.find((r) => r.id === p.recordId);
    if (!rec) throw new Error('Linked task was deleted');
    // Authorization is checked at send time, not only at schedule time (PRD §10.4)
    const perms = require('./perms');
    if (!perms.can(db, user, 'record', rec.id, 'view')) throw new Error('Recipient lost access to the task');
    title = `Reminder: ${rec.values.f_t_title}`;
    body = `Due ${rec.values.f_t_due || '—'} · status ${rec.values.f_t_status || '—'}`;
  }
  if ((p.channels || []).includes('inapp') && !db.notifications.some((n) => n.runKey === runKey)) {
    db.notifications.unshift({ id: 'ntf_' + crypto.randomBytes(4).toString('hex'), userId: user.id, title, body, at: new Date().toISOString(), read: false, runKey });
  }
  if ((p.channels || []).includes('email')) {
    if (db.outbox.some((m) => m.runKey === runKey && m.status === 'sent')) return 'email already sent for this run (idempotent skip)';
    if ((p.simulateFailures || 0) > job.attempts - 1) {
      db.outbox.unshift({ id: 'eml_' + crypto.randomBytes(4).toString('hex'), to: user.email, subject: title, at: new Date().toISOString(), status: 'failed', error: 'Simulated provider outage (503)', runKey });
      throw new Error('Email provider returned 503 (simulated)');
    }
    db.outbox.unshift({ id: 'eml_' + crypto.randomBytes(4).toString('hex'), to: user.email, subject: title, at: new Date().toISOString(), status: 'sent', runKey });
    fs.appendFileSync(store.paths.OUTBOX, `[${new Date().toISOString()}] TO ${user.email} :: ${title} :: ${body}\n`);
  }
  return 'delivered';
}

async function runJob(db, job, { manual = false } = {}) {
  const runKey = `${job.id}@${job.runAt}`;
  job.attempts = (job.attempts || 0) + 1;
  job.status = 'running';
  const run = { id: 'run_' + crypto.randomBytes(4).toString('hex'), jobId: job.id, jobName: job.name, runKey, attempt: job.attempts, startedAt: new Date().toISOString(), manual };
  try {
    let msg;
    if (job.type === 'reminder') msg = deliver(db, job, runKey);
    else if (handlers[job.type]) msg = await handlers[job.type](db, job);
    else throw new Error('No worker for job type ' + job.type);
    run.outcome = 'success'; run.message = msg;
    job.lastRunAt = run.startedAt; job.attempts = 0; job.lastError = null;
    const nxt = manual ? job.runAt : nextRun(job);
    if (nxt) { job.runAt = nxt; job.status = 'scheduled'; } else if (!manual) { job.status = 'completed'; job.enabled = false; } else job.status = 'scheduled';
  } catch (e) {
    run.outcome = 'failed'; run.message = e.message; job.lastError = e.message;
    if (job.attempts >= MAX_ATTEMPTS) { job.status = 'failed'; job.enabled = false; log(db, 'scheduler', 'job.failed', job.name, 'failed');
      db.notifications.unshift({ id: 'ntf_' + crypto.randomBytes(4).toString('hex'), userId: 'usr_owner', title: `Job failed: ${job.name}`, body: e.message, at: new Date().toISOString(), read: false });
    } else { job.status = 'retrying'; job.retryAt = new Date(Date.now() + 10000 * job.attempts).toISOString(); }
  }
  run.finishedAt = new Date().toISOString();
  db.jobRuns.unshift(run);
  db.jobRuns = db.jobRuns.slice(0, 300);
  store.save();
  return run;
}

let running = false;
async function tick() {
  if (running) return;
  running = true;
  try {
    const db = store.get();
    const t = new Date();
    for (const job of db.jobs) {
      if (!job.enabled) continue;
      const due = job.status === 'retrying' ? new Date(job.retryAt) <= t : (job.status === 'scheduled' && new Date(job.runAt) <= t);
      if (due) await runJob(db, job);
    }
  } finally { running = false; }
}

function start() { setInterval(() => tick().catch((e) => console.error('scheduler', e)), TICK_MS); }
function register(type, fn) { handlers[type] = fn; }

// Keep reminder jobs in sync with task records (Tasks → "Remind at")
function syncReminder(db, rec) {
  if (rec.collectionId !== 'col_tasks') return;
  const id = 'job_rem_' + rec.id;
  const existing = db.jobs.find((j) => j.id === id);
  const at = rec.values.f_t_remind;
  if (!at || rec.archived || rec.values.f_t_status === 'Done') { if (existing) { existing.enabled = false; existing.status = 'cancelled'; } return; }
  const iso = new Date(at).toISOString();
  if (existing) { if (existing.runAt !== iso || !existing.enabled) { existing.runAt = iso; existing.enabled = true; existing.status = 'scheduled'; existing.attempts = 0; } existing.name = `Reminder: ${rec.values.f_t_title}`; }
  else db.jobs.push({ id, type: 'reminder', name: `Reminder: ${rec.values.f_t_title}`, runAt: iso, recurrence: null, enabled: true, payload: { recordId: rec.id, userId: 'usr_owner', channels: ['inapp', 'email'] }, attempts: 0, status: 'scheduled', lastRunAt: null, createdAt: new Date().toISOString() });
}

module.exports = { start, register, runJob, tick, syncReminder, log, nextRun };
