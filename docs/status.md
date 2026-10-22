# Current implementation status

This file describes what exists now, separately from the product vision in
`docs/prd.md`.

## Routes

The machine-readable route contract is [`route-manifest.json`](./route-manifest.json).
The current route tree contains the homepage, sign-in prototype, vault prototype,
robots, sitemap, and Claude proxy.

## Vault

The vault is a **visual prototype**. Its demo passkey and browser-only session
state do not provide authentication or privacy. Do not enter real secrets or
private data into it. Supabase Auth, server sessions, RLS, and protected APIs are
required before it can be called private or production-secure.

## Metrics

Numbers shown in the vault are illustrative demo values unless a future data
source, timestamp, and verification status are displayed beside them. They must
not be described as live telemetry, encrypted sessions, or verified rankings.

## Integrations

MCP servers, Supabase, Vercel, PostHog, and GitHub access remain unconfigured
until their connection, permissions, and read-only verification are documented
in `docs/integrations.md`.
