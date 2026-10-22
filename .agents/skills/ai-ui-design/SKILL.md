---
name: ai-ui-design
description: Master AI UI/UX design intelligence skill derived from awesome-ai-tools-for-ui, awesome-claude-design, and getdesign.md. Teaches AI agents to craft award-winning, anti-slop, token-driven, and micro-interactive interfaces with spring physics, DESIGN.md specs, and Swiss/editorial typography.
---

# AI UI & Design Intelligence Skill (`ai-ui-design`)

This skill integrates the curated wisdom of **`awesome-ai-tools-for-ui`**, **`awesome-claude-design`**, and **`getdesign.md`** into an actionable pair-programming workflow for **Antigravity**.

---

## 1. When to Activate This Skill

Activate whenever the user asks to:
* Build, redesign, or polish a UI component, page, or layout.
* Make the interface look more "premium", "modern", or "high-taste".
* Prevent generic AI-looking designs ("Stop AI slop").
* Implement micro-interactions, spring animations, or dynamic lighting.
* Establish or extend the project's `DESIGN.md` specification.

---

## 2. Core Execution Workflow

Follow these five steps sequentially:

### Step 1: Read the Project's `DESIGN.md`
1. Read `/DESIGN.md` and `docs/design.md` to identify the project's active palette, typography, and aesthetic archetype.
2. If building for **Surajdhal.com**, adhere to:
   * **Canvas:** Obsidian (`#0A0C0F`) or Warm Paper (`#F4F0E8`).
   * **Surfaces:** Smoked Graphite (`#171A20`) with 1px specular highlight.
   * **Accent:** Electric Action Orange (`#FF782A`) for interactive focal points only.
   * **Ratio:** 65% Canvas / 25% Surfaces / 5% Typography / 5% Orange.

### Step 2: Enforce the Anti-Slop Heuristic (Taste Skill)
Ensure your implementation does not use:
* Default Tailwind violet/indigo SaaS gradients (`#6366F1`, `#8B5CF6`).
* Low-contrast unreadable text (must pass WCAG 2.1 AA 4.5:1).
* Unanchored floating images (cutouts must sit flush on baseline borders with `translate-y-[1px]`).
* Stiff linear CSS transitions (always use spring physics or ease-out curves).

### Step 3: Swiss Typography & Spatial Rhythm
* **Headings:** Use tight negative tracking (`tracking-tight` to `tracking-tighter`, `-0.03em` to `-0.05em`) with tight line-heights (`leading-none` or `leading-tight`).
* **Metrics:** Use `font-mono` paired with rolling counters for authentic quantitative impact.
* **Body Text:** Use comfortable line-heights (`leading-relaxed`, `1.65`) and optical margin alignment.

### Step 4: Tactile Micro-Interactions (Emil Kowalski Physics)
* **Spring Config:**
  ```typescript
  const springConfig = { damping: 26, stiffness: 170, mass: 0.25 };
  ```
* **5-State Completeness:**
  1. **Idle:** Rested elevation and token colors.
  2. **Hover:** Subtle elevation, specular border brighten, or rolling twin labels.
  3. **Active:** Physical squish (`scale: 0.97` to `0.98`, duration: `0.12s`).
  4. **Focus-Visible:** Accessible high-contrast focus rings (`ring-2 ring-orange-action outline-none`).
  5. **Disabled:** Visual mutedness without layout shift.
* **Double-Layer Rolling Labels:**
  For primary action buttons, wrap label in an `overflow-hidden h-[1.3em]` container where the active text translates `-100%` on hover and a duplicate rolls up from `+100%`.

### Step 5: Responsive & Performance Stress Testing
* **Layout Thrashing Prevention:** In scroll and mouse trackers, batch reads (`getBoundingClientRect`) before style writes. Throttle with requestAnimationFrame or smooth dampening springs.
* **Mobile Breakpoints:** Verify rendering on phone (<640px), tablet (640px–1024px), and desktop (>1024px). Ensure no text blocks push grounded images away from their baselines.

---

## 3. Sub-References

For deeper implementation details, consult:
* **[Taste & Anti-Slop Guidelines](references/taste-and-anti-slop.md)**
* **[Micro-Interactions & Spring Physics](references/micro-interactions.md)**
* **[DESIGN.md Specification Template](references/design-md-template.md)**
