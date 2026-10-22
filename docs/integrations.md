# Integration and MCP inventory

This is an inventory of integrations named by the project documentation. A
mention in an instruction file is not the same as an active MCP connection.
Connection status depends on the current VS Code session, credentials, and
deployment environment.

| Integration | Evidence in this repository | Current status |
| :--- | :--- | :--- |
| 21st.dev | `.21st/` and 21st-related skills/components | Not configured as a repository MCP; skills and component references are present |
| Supabase | `@supabase/supabase-js` dependency and architecture documentation | No local public Supabase variables are configured; no active application query is currently verified |
| GitHub | GitHub links in content and documentation | No Git remote is configured in this checkout; repository access must be verified in the active MCP/session |
| Vercel | Deployment claims in `docs/trd.md` and `docs/agent.md` | No Vercel project or MCP configuration is present in this repository |
| PostHog | Documentation mention only | No PostHog dependency, configuration, or event call is present |
| Claude API | `app/api/claude/route.ts` and `.env.example` | Local server route exists; live provider access is unavailable until both server secrets are configured |

## Local configuration findings

- There is no `.mcp.json`, `.vscode/mcp.json`, or equivalent project MCP
  configuration file.
- The checkout has no configured Git remote, so a GitHub MCP repository check
  cannot be tied to this local project yet.
- Do not paste API keys into Markdown, source files, or chat. Configure them in
  `.env.local` or the deployment secret manager.

## Safe verification order

1. Confirm the MCP server is visible in the current VS Code session.
2. Confirm the server has access to the intended account/project.
3. Verify the relevant environment variables are present without printing their
   values.
4. Run a read-only request before attempting writes, deployments, schema changes,
   or telemetry configuration.
