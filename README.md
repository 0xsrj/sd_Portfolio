# Suraj Dhal — Personal Website

![License: MIT](https://img.shields.io/badge/license-MIT-orange.svg)
![Next.js](https://img.shields.io/badge/Next.js-15-black.svg)
![React](https://img.shields.io/badge/React-19-black.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5-black.svg)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-black.svg)

This repository contains the current Next.js App Router implementation of
Surajdhal.com: a public portfolio, a sign-in flow, a vault prototype, and
supporting SEO/runtime utilities.

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Framer Motion ·
GSAP · Lenis · Supabase (optional) · SEO-first, server-rendered semantic HTML with
JSON-LD, `llms.txt` and IndexNow support.

## Quick start

For deterministic local validation, run:

```bash
npm run doctor
npm run typecheck
npm run lint
```

`npm run audit` checks every route in [`docs/route-manifest.json`](docs/route-manifest.json)
and requires a running site. The vault is currently a visual prototype, not a
private or production-secure area; see [`docs/status.md`](docs/status.md).

```bash
npm install
npm run dev
```

The development site is available at `http://localhost:3000`.

## Current routes

| Route | Purpose |
| :--- | :--- |
| `/` | Public portfolio homepage |
| `/sign-in` | Sign-in experience |
| `/vault` | Vault prototype interface |
| `/robots.txt` | Crawler directives |
| `/sitemap.xml` | Current public sitemap |
| `/api/claude` | Authenticated server-to-server Claude proxy |

## Project structure

- `app/` — Next.js routes, metadata, sitemap, robots, and server utilities.
- `components/` — Reusable UI and feature components.
- `public/` — Images and brand assets served by the website.
- `docs/` — Product, design, technical, SEO, agent, and integration documentation.
- `.agents/skills/` — Reusable agent skills and their references.
- `.github/copilot-instructions.md` — VS Code/Copilot project guidance.

## Environment variables

Copy `.env.example` to `.env.local` for local development. Never commit real
API keys or access tokens. The Claude proxy requires both
`ANTHROPIC_API_KEY` and `CLAUDE_API_ACCESS_TOKEN`.

Supabase-backed features additionally require the public Supabase variables used
by the relevant route. Missing optional variables should be treated as an
unconfigured integration, not as proof that the integration is working.

## Validation

```bash
npm run build
node app/lib/agent.js
```

The visibility audit expects a running site. Set `AUDIT_URL` when the site is
not running on `http://localhost:3000/`.

## Agent and MCP documentation

`docs/agent.md` describes the workflow and names the integrations that may be
used by an agent. A name in that document does not mean an MCP server is
configured in this repository. The current connection status must be checked in
the editor or deployment environment before relying on it.
See [`docs/integrations.md`](docs/integrations.md) for the current inventory.

## License

The source code is released under the [MIT License](LICENSE) © 2026 Suraj Dhal.

The MIT License covers the code only. Personal content in this repository — photos,
the 360° portrait sprite, written copy, logos and other brand assets — remains the
property of Suraj Dhal and is not licensed for reuse.
