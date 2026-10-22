# AI Agent Operating Manual — Surajdhal.com

> **Document Role:** Standard Operating Procedures, MCP guidance, preview workflow,
> and decision boundaries for agents working on **Surajdhal.com**.  
> **Mandatory SEO Reference:** Antigravity MUST consult and enforce **`docs/seo.md`** for all routing, HTML semantics, metadata, image optimization, and `app/lib/agent.js` runs.

---

## 1. Boot Sequence & Context Orchestration

Before executing a substantial task, an agent **MUST** read the project documentation in this exact order:
1. **`context.md`** — Verify decision boundaries, the Zero-AI-Slop rule, and Suraj's collaboration rules.
2. **`prd.md`** — Verify Tier 1, Tier 2 (SEO-First Hybrid), and Tier 3 feature requirements.
3. **`design.md`** — Check Black, White, Grey, and Orange color tokens and 21st.dev component upgrade specs.
4. **`trd.md`** — Check the SEO-first Next.js/TypeScript/Semantic HTML stack, file structure, and Supabase RLS schemas.
5. **`seo.md`** — Check mandatory Technical SEO, Entity SEO (JSON-LD), AEO rules, and `app/lib/agent.js` validation criteria.

---

## 2. The Side-by-Side Live Preview Loop (Mandatory Workflow)

1. **Step-by-Step Micro-Execution:** Build or modify **one component or section at a time**.
2. **Immediate Visual Preview:** Render the live preview side-by-side immediately after every change so Suraj can test scroll physics, animations, and mobile layout.
3. **Visual Explanations Only:** Explain changes based on what is visible and interactive in the preview.
4. **Pause on Ambiguity:** If a technical or SEO trade-off arises, **STOP**, keep the problem statement transparent, and ask Suraj before acting.

---

## 3. MCP Server Operating Protocols

This repository does not contain an MCP server configuration file. The integrations
below are documented capabilities and must be verified in the active VS Code or
deployment environment before use.

* **`21st MCP`:** Sync baseline components into `.21st/` and `/components/ui/`. Immediately strip default stock colors (`violet-600`, `emerald-500`, `slate-50`) and apply the Black, White, Grey, and Orange tokens from `design.md`. Ensure interactive `"use client"` wrappers never hide core text headings or links from Server-Side Rendered HTML (per `seo.md`).
* **`Supabase MCP`:** Every table creation must enable Row-Level Security (RLS) in the same migration and preserve public read access for `seo_metadata` and Tier 2 `public_preview_summary` so search crawlers never hit login walls.
* **`GitHub MCP` & `Vercel MCP`:** Use only when the active session exposes those servers and permissions.
* **`PostHog MCP`:** Use only with an approved destination and privacy configuration; do not add telemetry silently.

---

## 4. Mandatory `seo.md` & Visibility Agent (`app/lib/agent.js`) Protocol

Whenever an agent builds or modifies any page or component:
1. **Enforce `seo.md` Coding Standards:**
   * Keep text, headings (`<h1>`–`<h3>`), and internal `<Link>` tags in Server-Rendered HTML—never trap crawlable copy inside `<canvas>` or client-only state.
   * Enforce Next.js `generateMetadata()` connected to the `seo_metadata` table.
2. **Execute `npm run audit`:** Run the built-in Visibility Agent against every route in `docs/route-manifest.json` to audit status, metadata, heading hierarchy, image `alt` text, and JSON-LD Entity Schema.
3. **Report evidence:** Present the route-by-route checks and failed evidence; do not reduce visibility to a single unverified score.

---

## 5. Temporary Preview Assets vs. Production Sign-Off Gate

1. **Initial Build (Preview Only):** Temporary Unsplash or 21st.dev demo images are permitted *only* to test animations in the live preview and must be logged in `asset_audit_checklist` (`uses_temp_assets = true`).
2. **Sign-Off Gate:** No page can be marked complete until 100% of temporary assets are replaced with Suraj's real compressed files, all `seo.md` checks pass, and Suraj explicitly states: ***"It's done."***
