# DESIGN.md Standard Specification Template (`getdesign.md`)

Use this template when generating or updating a project's root `DESIGN.md` file according to the **Claude Design System Specification Standard** (`awesome-claude-design` / `getdesign.md`).

---

```markdown
# [Project Name] Design System Specification (`DESIGN.md`)

> **Role & Authority:** This document is the single source of truth for all visual, ergonomic, and motion decisions across the application. Any AI agent, designer, or engineer touching UI code MUST adhere to the tokens, rules, and aesthetic rationale defined here.

---

## 1. Aesthetic Rationale & Philosophy

* **Archetype:** [e.g. High-End Editorial Minimalist / Industrial Cyber-Chic / Swiss Neumorphic Studio]
* **Brand Feeling:** [e.g. Tactile, disciplined, restrained, authoritative, razor-sharp precision]
* **Core Rationale:** 
  * Why this look? [State why this visual aesthetic matches the user's domain and target audience]
  * Visual Tone: Restraint over decoration. Functionality dictates density. Contrast creates hierarchy.

---

## 2. Spatial & Color Ratio (The Balance Law)

Enforce a strict spatial distribution to prevent visual competition:
* **[65]% Primary Canvas:** Restful negative space allowing content breathing room.
* **[25]% Structured Surfaces:** Distinct foreground layers, cards, panels, and borders.
* **[5]% Typography & Icons:** High-contrast, optical clarity.
* **[5]% Accent / Action Color:** Surgical, reserved exclusively for interactive focal points and status indicators.

---

## 3. Color Token System

| Token Name | Hex / Value | Semantic Role |
| :--- | :--- | :--- |
| `canvas-base` | `#...` | Deepest background layer |
| `canvas-subtle` | `#...` | Secondary background or alternating section fill |
| `surface-raised` | `#...` | Card surfaces, modals, elevated containers |
| `surface-sunken` | `#...` | Input fields, code blocks, inset wells |
| `border-subtle` | `#...` | Base structural borders (10-15% contrast) |
| `border-highlight`| `#...` | 1px top specular rim / active hover border |
| `fg-primary` | `#...` | Maximum contrast heading text (WCAG AAA) |
| `fg-secondary` | `#...` | Readable secondary copy, metadata, body text |
| `fg-muted` | `#...` | Captions, non-interactive indicators, timestamps |
| `accent-primary` | `#...` | Primary interactive color (buttons, active pills) |
| `accent-glow` | `rgba(...)` | Subtle radial drop / shadow aura |

---

## 4. Typography Hierarchy & Micro-Spacing

* **Primary Heading Font:** [e.g., Mona Sans / Inter Display / Neue Haas Grotesk]
* **Body Text Font:** [e.g., Inter / Outfit / System Sans]
* **Technical & Metrics Font:** [e.g., Chivo Mono / JetBrains Mono]

### Type Scale
| Level | Font Size | Tracking | Leading | Weight | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Display` | 3.5rem - 5.5rem | `-0.05em` | `0.95` | 800 - 900 | Hero titles |
| `H1` | 2.5rem - 3.25rem | `-0.04em` | `1.05` | 700 - 800 | Section titles |
| `H2` | 1.75rem - 2.25rem | `-0.03em` | `1.15` | 600 - 700 | Subsection headers |
| `H3` | 1.25rem - 1.5rem | `-0.02em` | `1.25` | 600 | Card titles |
| `Body Large` | 1.125rem | `-0.01em` | `1.65` | 400 - 500 | Lead paragraphs |
| `Body Base` | 0.9375rem | `normal` | `1.6` | 400 | Standard body copy |
| `Caption/Mono`| 0.75rem - 0.8125rem | `+0.05em` | `1.4` | 500 - 600 | Badges, timestamps, counters |

---

## 5. Depth, Lighting & Layering

* **Specular Highlights:** All elevated cards must feature a top-border highlight (`border-t border-white/10` or `inset 0 1px 0 rgba(255,255,255,0.08)`) simulating an overhead studio key light.
* **Ambient Shadows:** Replace harsh single shadows with two-tier soft blurs:
  * Tier 1 (Tight contact): `0 2px 4px rgba(0, 0, 0, 0.4)`
  * Tier 2 (Ambient dispersion): `0 20px 48px -12px rgba(0, 0, 0, 0.6)`
* **Physical Grounding Rule:** Any cutout portrait or character image MUST touch or clip beneath the baseline container border with zero floating whitespace gaps.

---

## 6. Motion & Spring Physics Architecture

* **Spring Motion Parameters:**
  * Interactive Damping: `damping: 26, stiffness: 170, mass: 0.25` (snappy, overshoot-free)
  * Heavy Sheet / Modal: `damping: 32, stiffness: 220, mass: 0.8`
* **Interaction Laws:**
  1. No animation duration longer than `300ms` for navigational feedback.
  2. Every button press must produce tactile compression (`active:scale-[0.97]`).
  3. All hover translations must return smoothly on pointer out.

---

## 7. Interactive State Completeness (The 5 States)

Every interactive element MUST explicitly define:
1. **Idle:** Baseline token styles.
2. **Hover:** Elevation bump, border highlight shift, or text rolling animation.
3. **Active/Pressed:** Physical squish (`scale: 0.97`), micro-shadow inset.
4. **Focus-Visible:** High-contrast ring (`ring-2 ring-accent ring-offset-2`).
5. **Disabled:** Contrast reduction without layout shift (`opacity-40 cursor-not-allowed pointer-events-none`).

---

## 8. Anti-Slop Banned Patterns (Zero Tolerance)

1. **NO Default SaaS Indigo/Violet Gradients:** Never use `from-indigo-500 to-purple-600`.
2. **NO Linear Transitions:** Never use `transition-all duration-500 ease-linear` for UI interactions.
3. **NO Decorative Floating Blobs:** Never place aimless colored blurred circles without contextual interaction.
4. **NO Low-Contrast Text:** Never render text below WCAG 2.1 AA (4.5:1 for body, 3:1 for large display).
5. **NO Unanchored Cutouts:** Never allow full-body or cutout hero portrait images to float with open space below their feet or waist.

---

## 9. Component Specifications

### Buttons
* **Primary:** High-contrast background, kinetic rolling dual-layer typography on hover, tactile press.
* **Secondary:** Outlined surface, subtle specular highlight, scale-down on active.
* **Ghost:** Flat idle, soft backdrop wash on hover.

### Cards
* Border-radius: `rounded-2xl` or `rounded-xl`.
* Border: 1px subtle with top specular highlight.
* Inset padding: Responsive `p-6 md:p-8`.

---

## 10. Responsive Breakpoints

* **Mobile (`< 640px`):** Single column, touch targets minimum 44x44px, bottom-anchored actions.
* **Tablet (`640px - 1024px`):** 2-column grids, collapsed secondary sidebars.
* **Desktop (`> 1024px`):** Full multi-column hierarchy, kinetic spring mouse followers enabled.
```
