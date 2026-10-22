# Approval matrix

This matrix keeps routine engineering moving while reserving owner approval for
changes that affect public identity, privacy, cost, or irreversible behavior.

| Change | Agent may do automatically? | Approval required? |
| :--- | :---: | :---: |
| TypeScript, build, or internal refactor with unchanged behavior | Yes | No |
| Fix a broken validation check or misleading security claim | Yes, minimally | Report immediately |
| Change public copy, metrics, photography, or brand claims | No | Yes |
| Change the approved theme or promote a design candidate | No | Yes |
| Add or remove a public route | No | Yes |
| Change canonical URLs, indexing, or structured-data identity | No | Yes |
| Add analytics, tracking, or a third-party provider | No | Yes |
| Add an MCP server or grant it write access | No | Yes |
| Add database tables, migrations, or RLS policies | No | Yes |
| Replace prototype authentication with production authentication | No | Yes |
| Deploy to production or change deployment settings | No | Yes |

When a request crosses two rows, use the stricter rule. Security fixes should
not be delayed, but they must be described clearly and validated before being
considered complete.
