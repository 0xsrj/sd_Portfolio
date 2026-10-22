# Taste & Anti-Slop Guidelines for AI Agents

> **Sources:** `Taste Skill`, `Unslop Skill`, `Refactoring UI`, `Impeccable`

---

## 1. The Hallmarks of "AI Slop" in Frontend Engineering

AI code generators typically produce a signature set of repetitive, unrefined visual patterns:

1. **The Indigo SaaS Gradient:** Flooding heros and cards with `from-indigo-600 to-purple-600` or generic blue/violet overlays.
2. **Missing Hierarchy:** Giving equal visual weight to titles, captions, and links.
3. **Detached Cutout Images:** Leaving a flat-cut portrait floating 40px–80px above a border line.
4. **Low Contrast Copy:** Using faint grey text (`#888` on `#fff` or `#444` on `#111`) that causes eye strain and fails WCAG AA standards.
5. **Linear Clunky Animations:** Using `transition: all 0.3s ease` or linear motion instead of calibrated physical springs.

---

## 2. Taste Engineering Heuristics

To elevate code from "generic AI output" to "award-winning digital product":

### A. Restrained Accent Palette
* Pick **one vibrant signature accent** (e.g. Electric Orange `#FF782A`) and treat it like gold.
* It should account for no more than **5% of total screen real estate**.
* If everything is colorful, nothing is highlighted.

### B. Crisp Specular Top Borders
* In dark UI, cards should not have thick borders all around.
* Instead, apply a subtle border (`border-subtle`) with a crisp **1px top gradient highlight** (`bg-gradient-to-r from-transparent via-white/20 to-transparent`) to simulate light hitting the beveled glass edge.

### C. Physical Grounding of Hero Cutouts
* When using transparent PNG cutouts of people or hardware:
  * Anchor the bottom edge with `translate-y-[1px]`.
  * Never place text blocks or padding between the bottom of the cutout and the section divider.
  * Use a subtle masked drop shadow behind the subject to project realism.

### D. Swiss Grotesque Typographic Discipline
* Use tight negative tracking (`-0.03em` to `-0.05em`) on giant display typography.
* Pair display typography with monospaced data tags (`font-mono`) and rolling counters to communicate precision and technical rigor.
