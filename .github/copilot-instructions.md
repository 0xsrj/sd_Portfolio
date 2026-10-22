# Copilot instructions for Surajdhal.com

Use this file together with [`AGENTS.md`](../AGENTS.md). The canonical product,
technical, design, SEO, and workflow documents are in [`docs/`](../docs/).

## Before changing code

1. Read `docs/context.md` for product boundaries and approval rules.
2. Read `docs/prd.md` for intended feature scope.
3. Read `docs/design.md` and `.agents/rules/ai-design-system.md` for visual tokens
   and interaction standards.
4. Read `docs/trd.md` for the current Next.js and integration architecture.
5. Read `docs/seo.md` for crawlability and metadata requirements.
6. Inspect the current route tree and existing implementation before adding routes
   or integrations.

## Implementation rules

- This is a Next.js App Router project. Do not recreate the deleted `app/server.js`
  application or the old `app/data` architecture.
- Keep crawlable copy, headings, and navigation in server-rendered HTML. Isolate
  client-side motion and browser-only APIs in leaf components.
- Reuse the existing CSS variables and Tailwind tokens. Do not introduce generic
  violet/indigo palettes or arbitrary duplicate design tokens.
- Preserve user-authored copy and media. Ask before changing approved visual or
  content decisions.
- Never expose secrets. Use `.env.example` only for variable names and keep real
  values in `.env.local` or the deployment secret manager.
- A documented MCP is not automatically connected. Confirm the active MCP server
  and its permissions before using it. Do not add Vercel, PostHog, Supabase, GitHub,
  or 21st integrations merely because they are named in Markdown.
- Surface failures explicitly. Do not turn failed network calls, missing
  configuration, or failed audits into success-shaped fallbacks.

## Validation

Run the smallest relevant check, normally:

```bash
npm run doctor
npm run typecheck
npm run lint
npm run build
```

The route-by-route visibility audit is `npm run audit`; it requires a running
local site and reports a non-zero exit status when a required check fails.
Report unavailable MCPs and missing optional environment variables separately
from code failures. The vault remains a visual prototype until server-side
authentication exists.
