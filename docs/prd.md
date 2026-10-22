# Product Requirements Document (`prd.md`) — Surajdhal.com

> **Document Role:** Functional specifications, user journeys, tier permissions, and feature requirements for **Surajdhal.com**.  
> **Governed By:** `context.md` (Zero AI Slop in Production, Temporary Preview Asset Checklist, Apple/21st.dev Black-White-Grey-Orange Aesthetic, Mobile Parity, and SEO Excellence).

---

## 1. Product Overview & Objectives

**Surajdhal.com** is a three-tier, multi-layer personal web platform for **Suraj Dhal**. It bridges an ultra-premium public portfolio (Tier 1), an SEO-first interactive community & curated learning hub (Tier 2), and a private SEO/CMS command center (Tier 3).

## Implementation status

This document describes the intended product, not only the current implementation.
Use the status labels below to avoid treating planned features as available:

| Status | Meaning |
| :--- | :--- |
| `implemented` | Present in the current route tree and verified by the build/runtime checks |
| `partial` | A visual section or prototype exists, but the complete product behavior is missing |
| `planned` | Product intent is documented but no implementation exists yet |
| `blocked` | Cannot safely implement until a prerequisite, decision, or integration exists |
| `deprecated` | No longer part of the approved product direction |

Current high-level status:

| Area | Status | Evidence / limitation |
| :--- | :--- | :--- |
| Tier 1 homepage | `partial` | Implemented as the current `/` page with anchored sections |
| Sign-in | `partial` | Visual flow exists; no verified provider/session integration |
| Tier 2 community and knowledge graph | `planned` | No current routes or content data model |
| Tier 3 vault | `partial` | Visual prototype only; not server-authenticated or production-secure |
| Supabase persistence/RLS | `planned` | Dependency/documentation exist, but no configured project or migrations are verified |
| SEO visibility audit | `implemented` | Route-by-route local audit exists in `app/lib/agent.js` |

### Core Objectives
1. **Credibility & Conversion:** Turn visitors from Instagram, WhatsApp, LinkedIn, and recruiter outreach into high-trust collaborators or employers.
2. **Curated Knowledge Sharing:** Showcase Suraj's thinking across business, marketing, books, cinema, and mental models in tactile, non-generic formats.
3. **Search Engine Dominance:** Achieve top organic rankings via built-in technical SEO, crawlable Tier 1 & Tier 2 architecture, SERP snippet previews, and fast mobile performance.
4. **Frictionless Self-Management:** Empower a non-coder creator to publish content, drop in component code, and control metadata from a private dashboard.

---

## 2. User Roles & Access Matrix (SEO-First Hybrid Model)

| Role | Access Scope | Authentication Method |
| :--- | :--- | :--- |
| **Public Visitor & Search Crawlers (Googlebot)** | Full Tier 1 access + Public read/preview access to Tier 2 Guestbook and Knowledge Graph pages for maximum SEO indexing | None required |
| **Authenticated Community Member** | Tier 1 + Full Tier 2 interactive access (Write in Guestbook, unlock full interactive media/audio/notes, and bookmark items) | Supabase Auth (Social OAuth / Magic Link — styled with `@edwinvakayil/favicon-badge`) |
| **Owner / Admin (Suraj)** | Full Tier 1, Tier 2, and Tier 3 (Private Vault Dashboard, CMS, & SEO Engine) | Role-restricted Admin Auth via Supabase |

---

## 3. Tier 1 — Public Portfolio Site (Functional Requirements)

### 3.1 Global Navigation & Scroll Experience
* **Smooth Scrolling:** Global Lenis smooth scroll (`text-scroll-animation.tsx` baseline) with zero scroll-hijacking jank on mobile viewports.
* **Interactive Folder Navigation:** Utilize `glass-folder-cards.tsx` as tactile category hubs (hover to lean, click to fan out items, keyboard accessible).

### 3.2 Home & Hero Section
* **Hero Statement & Scroll Typography:** High-contrast Black/White/Grey/Orange hero introduction using character/scroll animations (`Skiper31` baseline upgraded).
* **Profile Overview:** A concise introduction to Suraj's interests and working approach, using the Black, White, Grey, and Orange palette.

### 3.3 About, Experience & Education
* **Bio & Interactive Inline Links:** Personal narrative written by Suraj, enhanced with hover preview cards (`link-preview.tsx`) for referenced companies and projects.
* **Experience & Education Stepper/Timeline:** Chronological or stepper-driven breakdown (`@chamaac/components/how-it-works` baseline) covering professional experience, training, and portfolio projects.
* **Tools & Skills Marquee:** Smooth infinite marquee (`@grootstudio/components/logo-marquee`) showcasing AI workflows, marketing tools, search strategy, and low-code integrations.

### 3.4 Projects Showcase
* **Curated Project Cards/Folders:** Deep-dive folders (`glass-folder-cards.tsx`) highlighting selected marketing and web projects using Suraj's screenshots and materials.

### 3.5 Personal Photo Booth
* **Interactive Photo Booth:** Dedicated visual gallery showcasing Suraj's personal photography and life moments.
* **Asset Replacement Rule:** May use temporary Unsplash demo images during initial animation testing, but requires 100% replacement with Suraj's local image files (with Next.js WebP/AVIF compression) before completion.

### 3.6 Contact & Footer
* **Direct Outreach:** Clean contact trigger + social redirection links (LinkedIn, Instagram, WhatsApp, GitHub).
* **Badge-Enhanced Footer:** Built around the `@edwinvakayil/components/favicon-badge` baseline for clean, tactile social and status pills.

---

## 4. Tier 2 — Community Space & Knowledge Graph (Functional Requirements)

### 4.1 Authentication & Progressive Unlock Flow
* **Sign-In / Sign-Up UI:** Frictionless modal or page using `@edwinvakayil/components/favicon-badge` styling for provider buttons (Google, GitHub, LinkedIn, Email).
* **SEO-First Hybrid Gate:**
  * **Public State:** Visitors and search engines can read the Guestbook feed, browse Knowledge Graph directories, and read rich crawlable previews/summaries of Movies, Books, Case Studies, and Mental Models.
  * **Authenticated State:** Signing in unlocks posting in the Guestbook, full interactive 3D book page-turning/audio playback, deep-dive notes, and bookmarking.

### 4.2 Public Guestbook
* **Read & Write Reflections:** Publicly readable feed where authenticated visitors can post signed notes about Suraj and their web experience.
* **Moderation Control:** Suraj can approve, pin, or delete Guestbook entries directly from Tier 3 (Private Vault).

### 4.3 The Knowledge Graph (4 Core Content Pillars)
1. **Selective Movies (e.g., *3 Idiots*):**
   * **Format:** Instagram Reel-style vertical video/visual player paired with structured text takeaways on human behavior, creativity, and life lessons.
2. **Selective Books (e.g., *Atomic Habits*):**
   * **Format:** Interactive 3D Book mockup (matte cover tilts on hover, opens on click, weighted hinged page turns with gutter shadow, full keyboard navigation) containing **Visual + Text + Audio** learning notes.
3. **Case Studies (e.g., *How Coffee Became Part of Japanese Culture*):**
   * **Discovery UI:** Browsable via both the Featured Case Studies Carousel (`@shadcnspace/components/carousel-08`) and Paginated Gallery (`@shadcnblockscom/components/gallery4`).
   * **Article Format:** Narrative text + visual media + interactive chronological timeline/stepper (`@chamaac/components/how-it-works`).
4. **Mental Models (e.g., *Catch-22 Logic*, *Solomon's Paradox*):**
   * **Format:** Structured conceptual breakdowns with interactive visual diagrams and step-by-step logic flows (`@chamaac/components/how-it-works` stepper baseline).

---

## 5. Tier 3 — Private Vault (Admin Command Center)

### 5.1 Expandable Bento Dashboard
* **Layout Baseline:** Built on the Framer Motion Expandable Bento Grid (clicking a tile moves it to the primary focus slot while sibling tiles glide around it).
* **Search & Performance Telemetry:** Google Search Console-inspired panels showing top queries, page clicks, impressions, and site health.
* **Future-Ready Tracker Slot:** Dedicated integration hook to connect Suraj's personal habit/activity trackers in future iterations.

### 5.2 Custom Copy-Paste CMS & Asset Checklist Tracker
* **Structured Content Publisher:** Forms and Markdown/code editors allowing Suraj to publish new Movies, Books, Case Studies, Mental Models, and Photo Booth items without touching raw code.
* **Component/Code Paste Slot:** Ability to paste custom UI snippets or structured content blocks directly into drafts with side-by-side live preview verification.
* **Pre-Publish Asset Audit Checklist:** Built-in status indicator showing whether a page still contains temporary Unsplash/21st.dev preview images or placeholder text, blocking final "Done" status until replaced with Suraj's real assets.

### 5.3 Advanced SEO & SERP Preview Engine
* **Per-Page SEO Controls:** Edit Meta Title, Meta Description, Canonical URL, OpenGraph image, and Entity/JSON-LD Schema for every Tier 1 and Tier 2 route.
* **Live Google SERP Simulator:** Real-time desktop and mobile Google Search snippet preview showing pixel-width truncation, favicon badge, breadcrumbs, and headline appearance before publishing.

---

## 6. Non-Functional & Quality Requirements

1. **Mobile Performance Parity:** 60fps animations on mobile viewports; automatic fallback for `prefers-reduced-motion`; touch-friendly gestures for the 3D Book, Glass Folders, Marquee, and Carousels.
2. **Core Web Vitals & Technical SEO:** Lighthouse Performance, Accessibility, Best Practices, and SEO scores targeting **95–100**; automated image compression (`next/image`); dynamic `sitemap.xml` and `robots.txt`.
3. **Strict "Done" Verification:** No page or milestone is marked complete until (a) all functional requirements work in the side-by-side preview, (b) 100% of temporary preview images/copy are swapped for Suraj's authentic files, and (c) Suraj explicitly declares *"It's done."*
