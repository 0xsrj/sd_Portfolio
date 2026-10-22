# Rule: AI UI Design System & Taste Guidelines

> **Derived From:** `awesome-ai-tools-for-ui`, `awesome-claude-design`, and `getdesign.md`  
> **Applicability:** All UI components, styling, layout generation, and animations in `Surajdhal.com`.

---

## 1. The Design-Code-Prompt Contract
* Every interface change must trace back to semantic tokens defined in
  `docs/design.md`. Theme candidate values belong in `app/globals.css`, not in
  component-specific styles.
* Avoid ad-hoc values: replace raw hex codes (`#123456`) with CSS custom properties or Tailwind tokens (`bg-surface`, `text-text-primary`, `text-orange-action`).
* Treat the 65 / 25 / 5 / 5 balance as the approved Obsidian Studio direction,
  not as a permanent requirement for experimental themes.

## 2. Zero-AI-Slop Visual Checklist
Before marking any UI task complete, verify that the implementation does NOT exhibit:
* [ ] **Generic SaaS aesthetic:** Default Tailwind violet/indigo/sky button gradients.
* [ ] **Detached cutouts:** Portraits floating in mid-air over lines.
* [ ] **Sluggish animations:** Easing curves longer than 600ms or linear interpolations.
* [ ] **Low-contrast text:** Inaccessible grey-on-dark or grey-on-light text failing WCAG AA (4.5:1 ratio).
* [ ] **Unstyled states:** Missing `:focus-visible`, `:hover`, or `:active` squish feedback.

Before promoting a theme, verify semantic token coverage, WCAG contrast,
responsive layouts, `prefers-reduced-motion`, and the production build.

## 3. Micro-Interaction Standards
* **Spring physics:** Use Framer Motion spring presets:
  `{ damping: 26, stiffness: 170, mass: 0.25 }`
* **Tactile Press:** Active state must slightly compress (`scale: 0.97`–`0.98`) to signal user touch.
* **Rolling Labels:** High-tier interactive buttons should use double-layer roll typography on hover.
* **Lighting Physics:** Specular top edge (`1px bg-gradient-to-r from-transparent via-white/20 to-transparent`) on dark glass cards.
