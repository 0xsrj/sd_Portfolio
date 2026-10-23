# Project Context & Governance (`context.md`)

> **Document Role:** Foundational project identity, vision, creator profile, collaboration rules, decision boundaries, quality principles, and documentation governance for **Surajdhal.com**.  
> **Scope Boundary:** This file governs *how* we work and *what* the project stands for. Detailed functional specs (`prd.md`), UI/UX tokens and component specs (`design.md`), and technical architecture (`trd.md`) live in their respective orchestrated Markdown files.

---

## 1. Project Identity & Creator Profile

### 1.1 Project Identity
* **[CONFIRMED] Project Name:** `Surajdhal.com`
* **[CONFIRMED] Concept Name:** Multi-Layer Web Interface
* **[CONFIRMED] Core Aesthetic Philosophy:** An ultra-premium web experience defined by intentional scrolling, fluid motion graphics, tactile 3D/glass interactions, and a disciplined color ratio inspired by Apple and 21st.dev (Black, White, Grey, and Orange in an aesthetic, high-contrast balance).

### 1.2 About the Creator (Suraj Dhal)
* **[CONFIRMED] Background:** Interested in business, technology, digital growth, practical problem-solving, and turning ideas into useful work.
* **[CONFIRMED] Professional Experience:** Worked as a Digital Marketer across two companies, certified from a Digital Marketing Institute in Bengaluru, and completed freelance portfolio website projects for two academicians.
* **[CONFIRMED] Relationship with Technology:** Self-taught explorer (via YouTube, workshops, and community peers) rather than a traditional coder. Skilled in LLM prompting, AI-assisted building, and modern web ecosystems (connecting Supabase MCP, Vercel, and GitHub to Antigravity).

---

## 2. Vision, Purpose & High-Level Concept

### 2.1 Why This Exists
* **[CONFIRMED] Dual Purpose:** Built for personal creative expression and professional credibility. It serves both as a high-trust destination for recruiters, collaborators, and social traffic (Instagram, WhatsApp, LinkedIn) and as a personal workspace/repository for ideas.
* **[CONFIRMED] Long-Term Vision:** Evolve the platform into an increasingly powerful digital footprint hub by integrating personal trackers and expanding organic search presence over time.

### 2.2 The Three-Tier Architecture (High-Level Concept)
*(Detailed functional requirements live in `prd.md`.)*
1. **[CONFIRMED] Tier 1 — Public Portfolio Site (Open Access):** Home, About, Experience (Jobs & Education), Projects, Contact, and a personal Photo Booth.
2. **[CONFIRMED] Tier 2 — Community Space & Knowledge Graph (SEO-First Hybrid Access):** Publicly crawlable and viewable Guestbook and curated Knowledge Graph (Selective Movies, Selective Books, Case Studies, and Mental Models) for maximum SEO ranking, with Sign-In required to write in the Guestbook, unlock full interactive media/notes, or bookmark items.
3. **[CONFIRMED] Tier 3 — Private Vault (Owner/Admin Access Only):** Personal command center with a Google Search Console-style analytics dashboard, custom copy-paste CMS, and an advanced SEO/SERP preview suite.

---

## 3. Creative Direction & Baseline Component Map

### 3.1 The "Zero AI Slop" Content & Asset Rule
* **[CONFIRMED] Strict Production Policy:** **No AI-generated text, no AI-generated images, and no generic boilerplate templates in any finished page.** Suraj will write, structure, and supply 100% of final copy and personal media files.
* **[CONFIRMED] Temporary Preview Asset Exception:** Unsplash or 21st.dev demo images are permitted *only* during initial component building so Suraj can see how animations, physics, and layouts behave in the live preview.
* **[CONFIRMED] Mandatory Asset Replacement Gate:** Every temporary demo image or text snippet must be tracked on a strict checklist and replaced 100% with Suraj's real assets before any page or feature can be marked *"Done."*

### 3.2 Curated 21st.dev Baseline Component Registry
*(Note: Antigravity must treat these as structural baselines to improve upon and adapt strictly to the Black, White, Grey, and Orange aesthetic.)*

| Feature / Section | 21st.dev Baseline Component Reference | Target Role in Surajdhal.com |
| :--- | :--- | :--- |
| **Navigation / File System UI** | `glass-folder-cards.tsx` (Frosted 3D Glass Folder) | Interactive category/project folders & menu system |
| **Hero / Overview** | `about-bento.tsx` baseline | Hero / About overview and key themes |
| **Scroll Storytelling** | `text-scroll-animation.tsx` (`Skiper31` + Lenis) | Smooth character & icon scroll transitions |
| **Inline External/Internal Links** | `link-preview.tsx` (Radix Hover Card + Microlink) | Text underline link previews across bio & articles |
| **Tools & Skills Showcase** | `@grootstudio/components/logo-marquee` (Scroll Area / Marquee) | Tools, tech stack, and marketing skills animation |
| **Case Studies Grid & Pagination** | `@shadcnblockscom/components/gallery4` | Paginated Case Study gallery exploration |
| **Case Studies Highlight** | `@shadcnspace/components/carousel-08` | Interactive Case Studies carousel |
| **Process / Timeline Stepper** | `@chamaac/components/how-it-works` | Stepper animation for workflows, timelines, or mental models |
| **Footer / Auth / Micro-Badges** | `@edwinvakayil/components/favicon-badge` | Icon/badge template for Footer, Sign-up page, and tags |
| **Selective Books** | Interactive 3D Book (React + Tailwind + Framer Motion) | 3D hinged book mockup for book notes & audio/visuals |
| **Tier 3 Vault Dashboard** | Expandable Bento Grid Layout (Framer Motion + CSS Grid) | Private Vault analytics & CMS control tiles |

---

## 4. Collaboration Rules & Decision Boundaries

### 4.1 Workflow & Communication Style
* **[CONFIRMED] Side-by-Side Live Preview:** Step-by-step execution where every code or UI change is immediately shown in the live preview for real-time inspection and iteration.
* **[CONFIRMED] Escalation Protocol:** If a technical conflict, ambiguity, or design trade-off arises, Antigravity must pause, keep the problem statement transparent, and ask Suraj before acting.

### 4.2 Decision Boundaries
| Domain | Owner | Governance Rule |
| :--- | :--- | :--- |
| **Code, Architecture & Tech Stack** | **Antigravity (Implementation & Preparation)** | Full power over TypeScript, Next.js App Router, Tailwind CSS, shadcn/ui (`/components/ui`), Framer Motion, Lenis, Supabase MCP, and technical SEO plumbing. Owner approval is required for deployment, deployment-setting changes, and production changes. |
| **Visual Design & UX Feel** | **Suraj Dhal (Approval Required)** | Layout upgrades, color ratios (Black/White/Grey/Orange), motion feel, and component customizations require explicit preview sign-off. |
| **Copywriting & Media Assets** | **Suraj Dhal (Approval Required)** | Suraj owns 100% of final text and photography. Temporary demo assets are strictly limited to preview testing and must be replaced before completion. |

---

## 5. Quality Principles & Documentation Governance

* **[CONFIRMED] Mobile-First Parity:** Every 3D interaction, marquee, carousel, and scroll animation must run at peak performance on mobile phones with proper touch and `prefers-reduced-motion` support.
* **[CONFIRMED] Technical & Entity SEO Excellence:** Fast page load times, image compression, semantic HTML, schema markup, and full SERP snippet control.
* **[CONFIRMED] Definition of Done:** A task is only complete when requirements are met with 100% accuracy, all temporary preview assets are swapped for Suraj's real content, **and** Suraj explicitly confirms: *"It's done."*
* **[CONFIRMED] Orchestrated Markdown Structure:** `context.md`, `prd.md`, `design.md`, and `trd.md` operate as a unified source of truth.
