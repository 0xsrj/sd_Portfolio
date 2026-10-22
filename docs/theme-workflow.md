# Theme exploration workflow

Surajdhal.com is allowed to explore its visual direction. The goal is to make
experimentation safe, not to force every future page to use the first palette
that was chosen.

## Stable rules

These rules apply to every theme:

- Components use semantic Tailwind roles and CSS variables.
- Core copy, headings, links, and navigation remain server-rendered.
- Text must remain readable and meet WCAG 2.1 AA contrast expectations.
- Interactive controls need idle, hover, active, focus-visible, and disabled/loading
  states.
- Themes must support responsive layouts and reduced motion.
- A preview candidate must not change production metadata, routes, sitemap, or
  access control.

## Replaceable decisions

These decisions belong to a named theme candidate:

- Canvas and surface colors.
- Accent hue and intensity.
- Border and glow treatment.
- Light/dark balance.
- Typography pairing, if it remains legible and performant.
- Image treatment and visual texture.

## Candidate lifecycle

| Stage | Meaning |
| :--- | :--- |
| `candidate` | An experiment inspired by supplied references; not production-approved |
| `review` | Compared in the private preview switcher and checked technically |
| `approved` | Explicitly selected by Suraj as the production default |
| `retired` | Kept only as historical context or removed if no longer useful |

The development-only switcher always starts at the approved theme. It does not
persist a candidate choice and is not rendered in production.

## Reference intake

When a visual reference is supplied, record:

- What is being borrowed: layout, material, rhythm, color, typography, or motion.
- What must remain original to Surajdhal.com.
- Which semantic tokens are expected to change.
- Which parts are intentionally rejected.
- Whether the result is a candidate or an approved direction.
