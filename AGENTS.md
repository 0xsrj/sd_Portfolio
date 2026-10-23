# AI Agent Operating Manual — Surajdhal.com

> **Document Role:** Project-wide operating rules for Copilot/VS Code and other agents working on **Surajdhal.com**.
> **Mandatory SEO Reference:** Agents MUST consult and enforce **`docs/seo.md`** for all routing, HTML semantics, metadata, image optimization, and `app/lib/agent.js` runs.

---

## 1. Boot Sequence & Context Orchestration

Before executing a substantial task, an agent **MUST** read the project documentation in this exact order:
1. **`docs/context.md`** — Verify decision boundaries, the Zero-AI-Slop rule, and Suraj's collaboration rules.
2. **`docs/prd.md`** — Verify Tier 1, Tier 2 (SEO-First Hybrid), and Tier 3 feature requirements.
3. **`docs/design.md`** — Check Black, White, Grey, and Orange color tokens and 21st.dev component upgrade specs.
4. **`docs/trd.md`** — Check the SEO-first Next.js/TypeScript/Semantic HTML stack, file structure, and Supabase RLS schemas.
5. **`docs/seo.md`** — Check mandatory Technical SEO, Entity SEO (JSON-LD), AEO rules, and `app/lib/agent.js` validation criteria.

---

## 2. The Side-by-Side Live Preview Loop (Mandatory Workflow)

1. **Step-by-Step Micro-Execution:** Build or modify **one component or section at a time**.
2. **Immediate Visual Preview:** Render the live preview side-by-side immediately after every change so Suraj can test scroll physics, animations, and mobile layout.
3. **Visual Explanations Only:** Explain changes based on what is visible and interactive in the preview.
4. **Pause on Ambiguity:** If a technical or SEO trade-off arises, **STOP**, keep the problem statement transparent, and ask Suraj before acting.

---

## 3. MCP Server Operating Protocols

The repository does not itself configure MCP servers. Treat the integrations below
as documented capabilities, not as proof that a server is connected. Verify the
active editor/session connection before using one.

* **`21st MCP`:** Sync baseline components into `.21st/` and `/components/ui/`. Immediately strip default stock colors (`violet-600`, `emerald-500`, `slate-50`) and apply semantic roles from `docs/design.md`. Ensure interactive `"use client"` wrappers never hide core text headings or links from server-rendered HTML (per `seo.md`).
* **`Supabase MCP`:** Every table creation must enable Row-Level Security (RLS) in the same migration and preserve public read access for `seo_metadata` and Tier 2 `public_preview_summary` so search crawlers never hit login walls.
* **`GitHub MCP` & `Vercel MCP`:** Use only when the active session exposes those servers; do not assume repository or deployment access.
* **`PostHog MCP`:** Use only when the project has an approved PostHog destination and privacy settings; do not add telemetry silently.

## 4. Validation and approval boundaries

Run `npm run doctor`, `npm run typecheck`, `npm run lint`, and `npm run build`
before claiming a code change is complete. Run `npm run audit` with the local
site running for route and SEO evidence. The vault is a visual prototype until
server-side authentication, sessions, and protected data access exist. Follow
[`docs/approval-matrix.md`](docs/approval-matrix.md) for public, data, auth,
integration, and deployment decisions.

---

## 5. Mandatory `seo.md` & Visibility Agent (`app/lib/agent.js`) Protocol

Whenever an agent builds or modifies any page or component:
1. **Enforce `seo.md` Coding Standards:**
   * Keep text, headings (`<h1>`–`<h3>`), and internal `<Link>` tags in Server-Rendered HTML—never trap crawlable copy inside `<canvas>` or client-only state.
   * Use `generateMetadata()` backed by the `seo_metadata` table only when that
     integration is configured and available. Otherwise use local or static
     metadata, and report the unavailable integration explicitly; never imply
     that persistence succeeded.
2. **Execute `app/lib/agent.js`:** Run the built-in Visibility Agent against the updated route to audit status, metadata, heading hierarchy, image `alt` text, and JSON-LD Entity Schema as specified in `seo.md`.
3. **Report Score in Preview:** Present the `app/lib/agent.js` SEO/AEO audit summary alongside the live visual preview.

---

## 5. Temporary Preview Assets vs. Production Sign-Off Gate

1. **Initial Build (Preview Only):** Temporary Unsplash or 21st.dev demo images are permitted *only* to test animations in the live preview and must be logged in `asset_audit_checklist` (`uses_temp_assets = true`).
2. **Sign-Off Gate:** No page can be marked complete until 100% of temporary assets are replaced with Suraj's real compressed files, all `seo.md` checks pass, and Suraj explicitly states: ***"It's done."***

---

## 6. Awesome AI UI & Claude Design System Protocol (`awesome-ai-tools-for-ui` + `awesome-claude-design`)

Agents operate on the project guidance set (`AGENTS.md` + `docs/design.md` + `SKILL.md`):
* **`AGENTS.md`**: Defines *how* to build the project, use documented integrations, and enforce gates.
* **`docs/design.md`**: Defines *how the project looks and feels*, while named theme candidates provide safe visual alternatives.
* **`SKILL.md`** (`.agents/skills/ai-ui-design/`): Executable design intelligence workflows.

### 6.1 The Zero-AI-Slop Visual Laws (Taste Skill Standard)
1. **No Default AI Palette:** Strictly ban generic purple/violet/indigo SaaS gradients (`#6366F1`, `#8B5CF6`, default Tailwind violet). Stick solely to the 4 curated tokens: **Obsidian Black, Crisp White, Smoked Grey, and Electric Orange (`#FF782A`)**.
2. **Restrained Accent Economy:** Electric Orange is an interactive signal (focal points, focus rings, hover indicators, active badges). Never flood full background containers with orange.
3. **No Unanchored Floating Elements:** Elements that touch boundaries (such as hero portraits and bottom bars) must be physically grounded (`translate-y-[1px]`, zero anti-aliasing gaps).
4. **Swiss Grotesque & Monospaced Typography:**
   * Display Headings: Tight negative tracking (`tracking-tight` to `tracking-tighter`, `-0.03em` to `-0.05em`) with tight line-height (`leading-none` or `leading-tight`).
   * Data & Metrics: Strictly paired with monospaced accents (`font-mono`) and rolling counters.
   * Body Copy: Clean, high-contrast, readable editorial typography with optical margin alignment.

### 6.2 Design Engineering & Micro-Interactions (Emil Kowalski Physics)
1. **Spring-Damped Physics:** Use spring damping (`damping: 26, stiffness: 170, mass: 0.25`) for interactive elements. Never use stiff or linear easing for user-facing UI transitions.
2. **State Completeness:** Every interactive component MUST define 5 distinct visual states:
   * **Idle:** Baseline rested token styles.
   * **Hover:** Micro-elevations, specular border gleam, or rolling label animations.
   * **Active / Pressed:** Physical tactile squish (`scale(0.97)` to `scale(0.98)`).
   * **Focus-Visible:** Accessible high-contrast focus rings (`ring-2 ring-orange-action outline-none`).
   * **Disabled / Loading:** Accessible diminished opacity (`opacity-50`) without cursor confusion.
3. **Layout Thrashing Prevention:** In scroll and pointer tracking, batch reads before writes; avoid interleaving `getBoundingClientRect()` inside animation callbacks. Utilize dampening springs or requestAnimationFrame throttles.
