# Technical Requirements Document (`trd.md`) — Surajdhal.com

> **Document Role:** System architecture, SEO-first language selection rationale, directory structure, Supabase database schemas, Row-Level Security (RLS) policies, and performance specifications for **Surajdhal.com**.  
> **Governed By:** `context.md` (Governance), `prd.md` (Functional Specs), and **`seo.md` (Dedicated SEO/AEO & Visibility Agent Specifications)**.  
> **Agent Execution Rules:** See `agent.md` for how Antigravity interacts with this stack and enforces `seo.md`.

---

## 1. Core Tech Stack & SEO-First Language Rationale

Every language, framework, and rendering strategy in this stack is chosen specifically to guarantee **maximum Search Engine Optimization (SEO), Answer Engine Optimization (AEO), and instant crawler indexability**:

### 1.1 Why These Languages & Frameworks Were Chosen for SEO
* **Next.js (App Router with SSR, SSG & ISR):** Unlike traditional single-page React apps (Vite/CRA) that serve an empty HTML shell and force Googlebot to wait for heavy JavaScript execution, Next.js pre-renders complete, crawlable HTML on the server. Tier 1 and Tier 2 public previews are served instantly via Static Site Generation (SSG) and Incremental Static Regeneration (ISR) for sub-second Time to First Byte (TTFB).
* **Semantic HTML5 + JSX (Server Components by Default):** All primary content, headings (`<h1>`–`<h4>`), articles, and navigation links are rendered as pure zero-bundle-size React Server Components. Interactive motion (`"use client"`) is strictly isolated to leaf-node UI wrappers so text and links are 100% visible in raw page source.
* **TypeScript (Strict Mode):** Provides compile-time validation for route metadata, OpenGraph properties, and JSON-LD Entity Schema objects (defined in `seo.md`); the project’s build and visibility checks are still required to catch missing or incorrect SEO output.
* **Tailwind CSS + CSS Variables:** Compiles to a tiny, static, purged CSS file at build time with **zero runtime JavaScript styling overhead** (unlike CSS-in-JS libraries that hurt Core Web Vitals and INP/LCP scores).
* **Hardware-Accelerated Motion (`framer-motion` + `lenis`):** Favors CSS `transform` and `opacity` properties for rich Apple/21st.dev animations, with layout-thrashing and CLS reduction treated as implementation goals that must be validated in practice.

### 1.2 Backend, Database & Infrastructure
* **Database & Auth:** **Supabase** (PostgreSQL with Row-Level Security strictly enabled).
* **Hosting & Edge Network:** **Vercel** (Global CDN edge caching, automatic `AVIF`/`WebP` image compression, and preview deployments).
* **Analytics:** **PostHog** + Google Search Console integration.
* **SEO & AEO Governance:** All crawling, schema, SERP preview, and `app/lib/agent.js` specifications are governed by **`docs/seo.md`**.

---

## 2. Repository & Directory Structure

```text
surajdhal.com/
├── .21st/                          # 21st.dev component registry & design system sync configs
├── docs/                           # Orchestrated 6-File Markdown Governance Ecosystem
│   ├── context.md                  # Vision, identity, collaboration rules
│   ├── prd.md                      # Functional tier requirements
│   ├── design.md                   # Black/White/Grey/Orange tokens & UI adaptation specs
│   ├── trd.md                      # Technical architecture & database schemas (This file)
│   ├── seo.md                      # Dedicated Technical SEO, Entity Schema, AEO & Crawler specs
│   └── agent.md                    # Antigravity SOPs & MCP execution rules
├── app/
│   ├── page.tsx                    # Current public portfolio homepage
│   ├── sign-in/page.tsx            # Current sign-in experience
│   ├── vault/page.tsx              # Current private vault interface
│   ├── api/claude/route.ts         # Authenticated server-to-server Claude Messages endpoint
│   ├── sitemap.ts                  # Dynamic XML sitemap generator (governed by seo.md)
│   ├── robots.ts                   # Dynamic crawler directives (governed by seo.md)
│   └── lib/
│       ├── agent.js                # Built-in SEO/AEO Visibility Agent (governed by seo.md)
│       └── utils.ts                # Tailwind `cn()` helper & shared formatters
├── components/
│   └── ui/                         # Adapted shadcn & 21st.dev baseline components
└── public/
    └── assets/                     # Suraj's authentic photography, media, & audio files
```

## 3. Claude API Endpoint

`POST /api/claude` forwards validated text messages to Anthropic's Messages API. It is a
server-to-server endpoint, not a browser-facing chat integration. Configure these secrets
in `.env.local` for development or the deployment secret manager; never commit actual values.
Use `.env.example` as the variable-name template:

* `ANTHROPIC_API_KEY`: a newly issued Anthropic API key.
* `CLAUDE_API_ACCESS_TOKEN`: a separate bearer token of at least 32 bytes, used to authorize callers. Generate one with `openssl rand -hex 32`.

Requests must send an `Authorization: Bearer <token>` header, a
`Content-Type: application/json` header, and a JSON body shaped like:

```json
{
  "messages": [
    { "role": "user", "content": "Hello" }
  ]
}
```

The endpoint limits request size and message lengths, fixes the model and output-token
budget server-side, and does not return Anthropic credentials or provider error details.
Rotate any credential that has been pasted into chat, source control, or another shared
location before configuring it.
