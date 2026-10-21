# Personal Website + Private Vault + CMS + Visibility Agent: local prototype

This is a working prototype of the PRD (v0.6) and the SEO/AEO/GEO Visibility Agent spec. It runs entirely on your computer and has **zero dependencies**: there is nothing to `npm install`.

## Start it

**On a Mac:** double-click `start.command`. It opens the vault in your browser.
(The first time, macOS may say it can't verify the developer. If so, right-click the file → Open → Open.)

**From Terminal:**

```bash
cd ~/Surajdhal.com/app
node server.js
```

Then open:

| What | URL |
|---|---|
| Public website | http://localhost:4321/ |
| Private vault + CMS | http://localhost:4321/vault |
| Sitemap / robots | http://localhost:4321/sitemap.xml · http://localhost:4321/robots.txt |
| Public projection (JSON) | http://localhost:4321/api/public/projects |

You need Node.js 18 or newer (`node --version`). If it isn't installed, get the LTS version from https://nodejs.org.

### Demo sign-ins (local only)

| Role | Email | Password | What it shows |
|---|---|---|---|
| Owner | owner@vault.local | owner-demo | Everything |
| Editor | editor@vault.local | editor-demo | Can edit Projects, but an explicit deny hides one record |
| Viewer | viewer@vault.local | viewer-demo | Sees one task and one file, nothing else |

The login screen has one-click buttons for each.

**Reset:** stop the server, delete the `data` folder (or run `npm run reset`), and start again.

## A 10-minute tour

1. **Vault → How it works.** This page shows the architecture diagram, the live projection (the private record next to what the public is allowed to see), and the six main flows.
2. **Projects.** Toggle a project between *Published* and *Private*, then reload http://localhost:4321/projects. Open *Fields & schema* to make a field publishable or private.
3. **Pages → Home.** Edit the hero headline. The draft autosaves and the preview updates on the right. The public site does not change until you press **Publish changes**. Version history lets you roll back.
4. **Pages → "Draft: answer engines…"** Add an Image block and pick the 🔒 private marksheet. The pre-publish checks block it; the server enforces the same check.
5. **Theme & navigation.** Switch the preset or brand color, reorder the nav, then publish the settings.
6. **Visibility agent → Run audit.** The agent crawls your public site and returns real findings: missing meta descriptions, short titles, empty alt text, unverified facts and the unverified canonical domain. Press **Propose change**, then go to *Tasks & approvals*:
   approve → let the agent write the **draft** → validate (it fails, because you haven't published yet) → publish in the CMS → validate again (passes) → measuring.
7. **Search data.** Import a real Search Console *Queries* CSV, or load the clearly labelled sample to try the workflow.
8. **Sharing & people.** Use the permission inspector to see why a person can or cannot access something, add a grant, revoke one, or create an invitation link.
9. **Automations.** Within a few minutes of starting, reminders fire. One demo email fails once (simulated outage) and succeeds on retry without being sent twice.
10. **Backups & export.** Back up, verify (re-hashes every file and checks every reference), restore, or export everything as JSON or CSV.
11. **Security tests.** Runs 22 checks from PRD §15.4 against the live API as an anonymous visitor, as the editor and as the viewer.

## Design and motion

The whole system is built around one idea: **"Suraj" means sun**, and Odisha's Konark Sun Temple is famous for its stone chariot wheels.

- **Public site:** every page opens under a dawn sky (indigo to marigold, with a shimmer of sea at the horizon). A sun wheel, an original line drawing inspired by the Konark wheels, draws itself in stroke by stroke, rises, turns slowly, and turns a little more as you scroll. Headlines arrive word by word. Section titles wipe in, the experience timeline draws its line as you reach it, and skills scroll past in a marquee. Hovering over a project row floats its cover image after your cursor. Buttons lean toward the pointer. At the bottom, your name fills with sunset colour as you arrive. In Chrome, navigating between pages crossfades and the wheel carries over.
- **Vault:** the same dawn on the sign-in screen. On the dashboard, a sun moves along today's sky (it becomes a moon at night). Numbers count up and the sidebar highlight glides between sections. On *How it works*, data packets flow along the arrows. The agent shows a radar sweep while it crawls, security results tick in one by one, and marigold petals burst when you publish.
- **Type:** Bricolage Grotesque for headings, and Atkinson Hyperlegible for body text. Atkinson was designed by the Braille Institute for low-vision readers, which fits the DrushtiSathi and VaaniLekh work.
- **Control:** *Theme & navigation → Motion* sets the public site to Expressive, Subtle (entrances only) or Off. The vault has its own Motion switch at the bottom of the sidebar. Anyone whose device asks for reduced motion always gets the still version.
- **Fonts:** fonts load from Google Fonts. Offline, the site falls back to system fonts.

## How it is built

```
server.js           routes: public site, /preview, /vault, /api/*
lib/store.js        JSON-file database (stand-in for PostgreSQL)
lib/seed.js         first-run sample data (provisional facts, placeholder private values)
lib/auth.js         scrypt passwords, sessions, CSRF, rate limits, signed file links
lib/perms.js        deterministic permission policy (default deny, deny beats allow, …)
lib/records.js      typed fields, relations, rollups, formulas, publication projection
lib/formula.js      safe formula language (parser + evaluator, no eval)
lib/render.js       public site renderer (HTML, theme, motion, JSON-LD, canonical, OG)
lib/wheel.js        the sun-wheel drawing shared by the site, covers and vault
lib/agent.js        Visibility agent: crawl, findings, scoring, proposals, report
lib/jobs.js         scheduler + workers: persisted jobs, idempotency, retries
lib/backup.js       snapshots, content-addressed file blobs, verify, restore, 30-day prune
public/vault/       the vault/CMS single-page app (vanilla JS, CSP-safe)
data/               created on first run: db.json, files/, backups/, outbox.log
```

## What is real and what is simulated

| Real in the prototype | Simulated or out of scope |
|---|---|
| Permission enforcement on every API call | Email delivery (written to `data/outbox.log`) |
| Drafts, publish, unpublish, versions, rollback | Search Console/Bing APIs (CSV import instead) |
| Publication projection and private-value leak checks | Core Web Vitals and field performance data |
| Audits that crawl the local public site over HTTP | LLM drafting (proposals are rule-based) |
| Scheduler, retries, idempotency keys | Separate backup account/provider (same disk here) |
| Backups with hash verification and restore | Multi-factor auth, real email invitations |

## Content notes

- Facts about you on the public pages come from your provisional profile and are marked **Pending confirmation** in *Approved facts*. The agent flags every page that relies on them.
- Personal email and phone in the vault are placeholders. Academic records are sample rows.
- Canonical URLs point to `https://surajdhal.com` and stay flagged as unverified until you tick the box in *Theme & navigation*.

This is surajdhal.com Code for seeing the design and the system working end-to-end. It is not hardened for deployment on the internet.
