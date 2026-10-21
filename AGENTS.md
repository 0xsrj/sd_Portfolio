# Agent Instructions & Guidelines: Surajdhal.com

This document establishes the project conventions, technical architecture, and mandatory rules for all AI assistants working in this repository.

---

## 1. Project Identity & Purpose
- **Domain**: `https://surajdhal.com`
- **Owner**: Suraj Dhal (Developer, Designer, AI Specialist)
- **Concept**: Personal portfolio, technical blog, and private vault/CMS.
- **Visual Motif**: Konark Sun Temple ("Suraj" = Sun) — dawn sky palette (indigo, marigold, sea shimmer), line-drawn sun wheel with interactive motion, Bricolage Grotesque (headings), and Atkinson Hyperlegible (body).

---

## 2. Technical Stack
- **Frontend / Fullstack**: Next.js (App Router) / Node.js
- **Styling**: CSS Tokens / Vanilla CSS / Tailwind (Strictly bound to design tokens)
- **Database & Auth**: Supabase (PostgreSQL with Row-Level Security enabled)
- **Deployment**: Vercel (Production)
- **Tooling & Integrations**:
  - `21st`: Component registry and design system sync (`.21st/`)
  - `MCP Servers`: GitHub, Supabase, Vercel, PostHog, 21st
  - `Visibility Agent`: Built-in SEO/AEO crawler (`app/lib/agent.js`)

---

## 3. Mandatory SEO, AEO & Performance Rules
All public-facing routes and components **MUST** strictly adhere to the master checklist in [SEO.md](file:///Users/surajdhal/Surajdhal.com/SEO.md):

1. **Semantic HTML**:
   - Exactly one `<h1>` per page.
   - Use standard `<a href="...">` tags for links (never unlinked divs or pure click listeners).
2. **Metadata & Headings**:
   - Every page must export unique `title` (50–60 chars) and `description` (150–160 chars).
   - Include Open Graph (`og:*`) and Twitter card tags.
   - Implement JSON-LD structured data (`WebSite`, `Person`, `BreadcrumbList`).
3. **Core Web Vitals Thresholds**:
   - **LCP ≤ 2.5s**: Preload above-the-fold hero images; never lazy-load LCP images.
   - **INP ≤ 200ms**: Keep JavaScript lightweight and event handlers responsive.
   - **CLS ≤ 0.1**: Always declare explicit `width` and `height` attributes on all images and video tags.
4. **Images & Media**:
   - Use modern formats (`AVIF`/`WebP`) with responsive `srcset`.
   - All informative images must have descriptive `alt` text; purely decorative images must use `alt=""`.
5. **Accessibility**:
   - Comply with **WCAG 2.1 AA** (contrast ratio ≥ 4.5:1, keyboard focus rings, touch targets ≥ 44x44px). Refer to [.agents/skills/accessibility-review/SKILL.md](file:///Users/surajdhal/Surajdhal.com/.agents/skills/accessibility-review/SKILL.md).

---

## 4. Privacy & Vault Architecture Rules
- **Projection Boundary**: There is a strict boundary between private vault data and public projections. Never leak private fields, draft notes, or sensitive user values into public APIs or client-side bundles.
- **Database Safety**: Never disable Row-Level Security (RLS) on public schemas. Refer to [.agents/skills/supabase/SKILL.md](file:///Users/surajdhal/Surajdhal.com/.agents/skills/supabase/SKILL.md).

---

## 5. Verification Workflow
After implementing changes:
1. Verify semantic markup, metadata, and responsive layout.
2. Check for absence of layout shifts or console errors.
3. Validate against [SEO.md](file:///Users/surajdhal/Surajdhal.com/SEO.md).
