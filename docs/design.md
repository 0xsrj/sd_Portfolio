# Design System & UI/UX Specifications (`design.md`) — Surajdhal.com

> **Document Role:** Single source of truth for color tokens, spatial ratios, `Poppins` typographic engineering, glass/lighting physics, and re-theming rules for all 11 curated 21st.dev baseline components.  
> **Aesthetic North Star:** Apple Pro Hardware (Obsidian, Titanium, Alabaster, Action Orange) + 21st.dev Tactile Motion Graphics.  
> **Theme Architecture:** One fixed Obsidian Studio theme across every route. The site does not expose a light/dark toggle or an in-page theme preview.

## 0. Design exploration contract

This document governs the design system without freezing one permanent palette.
Components must use semantic roles (`canvas`, `surface`, `text-primary`,
`text-secondary`, `border`, and `orange-action`) rather than raw palette names.

The current approved theme is **Obsidian Studio**. Semantic tokens remain the
source of truth; alternate palettes are not available as user-facing controls.

### Theme workflow

1. Gather the reference prompt, screenshots, photographs, and 21st.dev examples.
2. Create or adjust a named candidate theme by changing semantic token values.
3. Review candidate token changes in code review and verify them against the approved Obsidian Studio palette.
4. Run the theme checks and normal build/audit checks.
5. Record the decision, rejected directions, and rationale in the design review.
6. Change the approved palette only after explicit owner approval.

The 65/25/5/5 ratio and current orange accent are guidance for the approved
Obsidian Studio direction, not permanent constraints on every future candidate.
Accessibility, legibility, responsive behavior, reduced motion, and semantic
HTML remain non-negotiable across all candidates.

---

## 1. Color Architecture: "Obsidian Titanium & Action Orange" (Light & Dark Mix)

### 1.1 The Light & Dark Mix Philosophy
The Light, Dark, and Hybrid descriptions below are internal compositions within
the single approved Obsidian Studio theme, not user-selectable themes or
supported light/dark candidates. Named candidates are documented separately in
the theme workflow and are not exposed as a public toggle or preview.
Rather than a flat binary toggle, **Surajdhal.com** employs an orchestrated **Light & Dark Mix Palette** inspired by Apple Pro hardware packaging, macOS Sonoma translucent materials, and premium editorial layouts.

The design system operates across three harmonized states:
1. **Apple Pro Dark (Default Experience):** Deep Obsidian canvas with Smoked Titanium and Brushed Graphite layered surfaces, illuminated by crisp Titanium White typography and specular reflections.
2. **Editorial Alabaster (Light Experience):** Clean, warm Alabaster canvas with porcelain glass cards, deep onyx typography, and subtle ambient shadows for high-legibility reading views and case studies.
3. **The Hybrid "Mix" Composition (Dual-Tone Integration):**
   * **Light-on-Dark Islands:** Deep Obsidian sections hosting high-luminance frosted Alabaster pills, white stat badges, and interactive tooltips to direct visual attention.
   * **Dark-on-Light Anchors:** Editorial light sections anchored by dark smoked titanium consoles, terminal monitors, interactive 3D folders, or rich media viewports.
   * **Universal Action Orange (`#FF4F00`):** The unwavering visual bridge across both light and dark surfaces, reserved strictly for interactive feedback, focus rings, scroll highlights, and live status beacons.

---

### 1.2 The 65 / 25 / 5 / 5 Spatial Ratio Rule
To maintain an ultra-premium visual hierarchy on every viewport, Antigravity must strictly enforce this balance:

* **65% Dominant Canvas:**
  * *Dark Mode:* Deep Obsidian Carbon (`#09090B`) or Jet Canvas (`#050507`).
  * *Light Mode:* Editorial Alabaster (`#F5F5F7`) or Pure Alabaster (`#FBFBFD`).
  * *Mixed Sections:* Disciplined canvas contrast with generous breathing room.
* **25% Layered Surfaces & Glass:**
  * *Dark Mode:* Smoked Titanium (`#121215`), Brushed Graphite (`#1A1A1F`), and frosted glass (`rgba(20, 20, 24, 0.72)`).
  * *Light Mode:* Pure Porcelain (`#FFFFFF`), Cool Mist (`#E5E5EA`), and frosted glass (`rgba(255, 255, 255, 0.76)`).
  * *Specular Top Edges:* `1px` crisp directional specular highlight across all cards.
* **5% Pure Crisp Typography & Inversion Contrast:**
  * *Dark Mode:* Titanium White (`#F4F4F6`) headings with Anodized Silver (`#A1A1AA`) body.
  * *Light Mode:* Deep Onyx (`#09090B`) headings with Graphite Slate (`#52525B`) body.
  * *Mix Elements:* Reverse-color micro-badges (e.g. pure white badges with dark text in dark mode).
* **5% Ultra Action Orange (`#FF4F00`):**
  * High-voltage focal point: CTA buttons, active tabs, status pulses, link highlights, and folder tabs.
  * **Strict Constraint:** Never flood entire section backgrounds with orange. Always keep orange restrained to interactive signals and ember glows.

---

## 2. Comprehensive Design Tokens & CSS Variables

### 2.1 CSS Variables Specification (`app/globals.css`)

```css
:root {
  /* =========================================================================
     1. LIGHT EDITORIAL PALETTE (Alabaster & Pure Porcelain)
     ========================================================================= */
  --bg-canvas: #F5F5F7;               /* Apple Alabaster Canvas */
  --bg-canvas-subtle: #FBFBFD;        /* Crisp Editorial Highlight */
  --bg-surface: #FFFFFF;              /* Pure White Card Surface */
  --bg-surface-elevated: #E5E5EA;     /* Cool Mist Elevated Surface */
  --bg-surface-sunken: #EDEDF0;       /* Recessed Well / Inset Input */
  --bg-glass: rgba(255, 255, 255, 0.78); /* Frosted Glass Filter */
  --bg-glass-heavy: rgba(255, 255, 255, 0.90);

  /* Typography Tokens */
  --text-primary: #09090B;            /* Deep Onyx Black */
  --text-secondary: #52525B;          /* Anodized Slate */
  --text-muted: #71717A;              /* Machined Zinc */
  --text-inverse: #F4F4F6;            /* Inverted Titanium White */

  /* Borders & Specular Physics */
  --border-subtle: rgba(9, 9, 11, 0.08);
  --border-hover: rgba(9, 9, 11, 0.16);
  --border-specular: rgba(255, 255, 255, 0.95); /* Bright top specular highlight */
  --border-mix-contrast: rgba(9, 9, 11, 0.12);

  /* Signature Action Orange Accents */
  --accent-orange: #FF4F00;           /* Ultra Action Orange */
  --accent-orange-hover: #E04400;     /* Deep Flame Orange */
  --accent-orange-soft: #FF7733;      /* Tangerine Soft Accent */
  --accent-ember-glow: rgba(255, 79, 0, 0.14);
  --accent-ember-subtle: rgba(255, 79, 0, 0.06);

  /* Mixed Mode Element Overrides (Dark Anchor inside Light) */
  --mix-anchor-bg: #121215;
  --mix-anchor-border: rgba(255, 255, 255, 0.12);
  --mix-anchor-text: #F4F4F6;
  --mix-anchor-muted: #A1A1AA;
}

.dark, [data-theme="dark"], html {
  /* =========================================================================
     2. DARK PRO PALETTE (Obsidian Carbon & Smoked Titanium)
     ========================================================================= */
  --bg-canvas: #09090B;               /* Deep Obsidian Canvas */
  --bg-canvas-subtle: #050507;        /* Jet Well */
  --bg-surface: #121215;              /* Smoked Titanium Card Surface */
  --bg-surface-elevated: #1A1A1F;     /* Brushed Graphite Raised Island */
  --bg-surface-sunken: #0E0E11;       /* Recessed Socket */
  --bg-glass: rgba(20, 20, 24, 0.72); /* Smoked Frosted Glass Filter */
  --bg-glass-heavy: rgba(18, 18, 22, 0.88);

  /* Typography Tokens */
  --text-primary: #F4F4F6;            /* Pure Titanium White */
  --text-secondary: #A1A1AA;          /* Anodized Silver Grey */
  --text-muted: #52525B;              /* Machined Zinc Dark */
  --text-inverse: #09090B;            /* Inverted Deep Onyx */

  /* Borders & Specular Physics */
  --border-subtle: rgba(255, 255, 255, 0.08);
  --border-hover: rgba(255, 255, 255, 0.18);
  --border-specular: rgba(255, 255, 255, 0.18); /* Specular top rim lighting */
  --border-mix-contrast: rgba(255, 255, 255, 0.14);

  /* Signature Action Orange Accents */
  --accent-orange: #FF4F00;           /* Ultra Action Orange */
  --accent-orange-hover: #FF661A;     /* Bright Fire Orange */
  --accent-orange-soft: #FF7733;      /* Ember Tangerine */
  --accent-ember-glow: rgba(255, 79, 0, 0.22);
  --accent-ember-subtle: rgba(255, 79, 0, 0.08);

  /* Mixed Mode Element Overrides (Light Island inside Dark) */
  --mix-anchor-bg: #FFFFFF;
  --mix-anchor-border: rgba(9, 9, 11, 0.10);
  --mix-anchor-text: #09090B;
  --mix-anchor-muted: #52525B;
}
```

---

### 2.2 Tailwind Token Mappings (`tailwind.config.ts`)

```typescript
// tailwind.config.ts color extension map
colors: {
  canvas: {
    DEFAULT: 'var(--bg-canvas)',
    subtle: 'var(--bg-canvas-subtle)',
  },
  surface: {
    DEFAULT: 'var(--bg-surface)',
    elevated: 'var(--bg-surface-elevated)',
    sunken: 'var(--bg-surface-sunken)',
  },
  glass: {
    DEFAULT: 'var(--bg-glass)',
    heavy: 'var(--bg-glass-heavy)',
  },
  text: {
    primary: 'var(--text-primary)',
    secondary: 'var(--text-secondary)',
    muted: 'var(--text-muted)',
    inverse: 'var(--text-inverse)',
  },
  orange: {
    action: 'var(--accent-orange)',
    hover: 'var(--accent-orange-hover)',
    soft: 'var(--accent-orange-soft)',
    ember: 'var(--accent-ember-glow)',
  },
  border: {
    subtle: 'var(--border-subtle)',
    hover: 'var(--border-hover)',
    specular: 'var(--border-specular)',
  },
  mix: {
    bg: 'var(--mix-anchor-bg)',
    border: 'var(--mix-anchor-border)',
    text: 'var(--mix-anchor-text)',
    muted: 'var(--mix-anchor-muted)',
  },
}
```

---

## 3. Typographic Engineering (`Poppins`)

Surajdhal.com uses **`Poppins`** (via `next/font/google`) as its singular, authoritative typographic family.

### 3.1 Typographic Scale & Optical Balance

| Element | Size / Line-Height | Weight | Letter-Spacing | Color Token | Application |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Display `<h1>`** | `clamp(2.75rem, 6vw, 4.5rem)` / `1.08` | `700` Bold | `-0.035em` | `text-primary` | Top hero introduction & name |
| **Section Header `<h2>`** | `clamp(1.85rem, 4vw, 2.75rem)` / `1.15` | `600` SemiBold | `-0.025em` | `text-primary` | Main section milestones |
| **Card / Subsection `<h3>`** | `1.25rem`–`1.5rem` / `1.25` | `600` SemiBold | `-0.02em` | `text-primary` | Bento cards, project titles |
| **Feature Lead Body** | `1.125rem` / `1.6` | `400` Regular | `-0.01em` | `text-secondary` | Section lead introductions |
| **Standard Body Text** | `0.9375rem`–`1.0rem` / `1.65` | `400` Regular | `normal` | `text-secondary` | Articles, bio, descriptions |
| **Metadata & Subtext** | `0.8125rem` / `1.5` | `500` Medium | `+0.01em` | `text-muted` | Timestamps, tags, metrics |
| **Micro-Badges & Code** | `0.6875rem`–`0.75rem` / `1.4` | `600` SemiBold | `+0.05em` | `text-primary` / `orange-action` | Status pills, schema indicators |

### 3.2 Highlight & Action Rules
* Key action words in headings or body text may be highlighted using:
  `<span className="text-orange-action font-semibold">Word</span>`
* Never use more than 1–2 highlighted words per paragraph to prevent visual fatigue.
* All links must feature a smooth transition between `text-text-secondary` and `text-orange-action`.

---

## 4. Glassmorphism & Specular Lighting Physics

### 4.1 Lighting Vector
All cards and interactive surfaces assume a **top-down directional light source** (at an angle of approximately 90° overhead). This creates:
1. **Specular Top Highlight:** A 1px inner top border simulating light catching the bevel of physical anodized metal or cut glass:
   ```css
   box-shadow: inset 0 1px 0 0 var(--border-specular);
   ```
2. **Diffuse Shadow:** Soft, multi-layered drop shadow expanding downwards:
   * *Dark Mode:* `0 8px 32px 0 rgba(0, 0, 0, 0.45), 0 1px 2px 0 rgba(0, 0, 0, 0.2)`
   * *Light Mode:* `0 8px 32px 0 rgba(0, 0, 0, 0.06), 0 1px 3px 0 rgba(0, 0, 0, 0.04)`
3. **Frosted Backing Blur:**
   * Standard glass panels: `backdrop-filter: blur(16px)`
   * Heavy overlay modals / navigation: `backdrop-filter: blur(24px)`

---

## 5. Re-Theming Rules for All 11 Curated 21st.dev Components

Antigravity must adapt each 21st.dev baseline component strictly using these light, dark, and mix specifications:

| # | Feature / Component | Baseline Component Reference | Dark Theme Adaptation | Light Theme Adaptation | Mixed Mode Adaptation |
| :- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Navigation / File System** | `glass-folder-cards.tsx` | Obsidian glass backplane, smoked tabs, Action Orange active tab indicator | Alabaster frosted glass, porcelain tabs, warm flame orange active tab | Dark smoked glass folder container embedded within light editorial sections |
| **2** | **Hero Impact Metrics** | `about-bento.tsx` | Smoked Titanium `#121215` cards with 1px top specular highlight, white metrics | Crisp White `#FFFFFF` cards with subtle shadow, deep onyx metrics | White inverted stat pills floating over obsidian background |
| **3** | **Scroll Storytelling** | `text-scroll-animation.tsx` | Character-by-character reveal from `text-muted` (`#52525B`) to `text-primary` (`#F4F4F6`) | Reveal from `#71717A` to `#09090B` with orange focal words | Dual-tone gradient backplane during scroll transitions |
| **4** | **Inline Link Hover** | `link-preview.tsx` | Smoked popover with orange accent underline and high-res preview thumbnail | Pure porcelain popover with subtle border and crisp metadata | High-contrast dark popover hovering above light text |
| **5** | **Tools & Skills Marquee** | `@grootstudio/logo-marquee` | Translucent monochrome logos in `#A1A1AA`, orange glow on hover | Monochrome logos in `#52525B`, orange glow on hover | Dual-track contrast marquee with inverted badge tags |
| **6** | **Case Studies Gallery** | `@shadcnblockscom/gallery4` | 3-column obsidian grid with 1px specular border, orange category pills | 3-column alabaster grid with soft shadow, deep onyx typography | Dark preview cards with light metadata drawers |
| **7** | **Case Studies Carousel** | `@shadcnspace/carousel-08` | Smooth swipe carousel with smoked titanium card borders and orange pagination dots | Pure white cards with cool mist borders and orange pagination dots | Inset dark console viewports within light page flows |
| **8** | **Workflow / Stepper** | `@chamaac/how-it-works` | Vertical timeline with glowing orange nodes (`#FF4F00`) and brushed graphite cards | White cards with vibrant orange connected path line | Alternating light and dark milestone steps |
| **9** | **Micro-Badges & Tags** | `@edwinvakayil/favicon-badge` | Anodized graphite pill with 1px specular top highlight and active green/orange status dot | Porcelain pill with subtle grey border and active status dot | Pure white inverted badges resting on dark card surfaces |
| **10**| **Selective Books** | Interactive 3D Book | 3D hinged book spine with metallic gold/orange edge foil and dark page textures | Realistic ivory paper pages and clean cloth cover rendering | Dark book sitting on light wooden / marble pedestal |
| **11**| **Tier 3 Vault Dashboard** | Expandable Bento Grid | Obsidian command center, GSC-style orange/cyan sparkline charts, frosted console tiles | High-contrast editorial analyst view with white data tiles | Dark terminal monitors embedded in light analytics cards |

---

## 6. Accessibility & Contrast Verification (WCAG 2.1 AA/AAA)

1. **Text Contrast Ratios:**
   * All primary headings and body copy must achieve at least **7:1** against their background (AAA rating).
   * Secondary text (`text-secondary`) must achieve at least **4.5:1** (AA rating).
   * Muted text (`text-muted`) is reserved for decorative timestamps, breadcrumbs, and disabled states.
2. **Action Orange Contrast:**
   * When `#FF4F00` is used for text, it must only be placed on `#09090B`, `#121215`, or `#FFFFFF` to ensure high visibility.
   * Buttons using `#FF4F00` must use a darker orange background or dark text
     to meet the 4.5:1 AA target for normal-size labels. White text is allowed
     only when the label meets the required large-text contrast exception.
3. **Motion Safety:**
   * All animations must respect `prefers-reduced-motion: reduce` by degrading gracefully to instant opacity transitions.

---

## 7. Change Governance
Any adjustments to semantic roles, ratios, or typographic variables must:
1. Be updated in this file (`docs/design.md`).
2. Be mirrored into `app/globals.css` and `tailwind.config.ts`.
3. Be validated in the live side-by-side preview before marking complete.
