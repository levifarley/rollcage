# ADR 0002: Markdown-first with one bundled engine

- Status: Accepted (D1, D18)
- Date: 2026-12-09
- Amended by: D139 (2026-12-11, ADR 0019): an optional mod entry in the same bundle adds display only; hooks keep every check

## Context
The owner wants Rollcage to be markdown files where possible, with no external resources. But markdown can only advise: blocking an action requires a hook, and Claude Code hooks and the statusline must be commands.

## Decision
Everything that can be markdown is markdown (rules, skills, agents, output style, templates). The only code is one TypeScript engine, bundled into a single committed, zero-dependency JS file run by Node 20 or newer, for both hooks and the statusline. No npm package, MCP server, CLI, network access or external service. Without Node, Rollcage runs in advisory mode and says so.

## Consequences
Works on Linux, macOS and Windows from one codebase with real tests. Requires Node for enforcement. CI must fail when dist/ is stale versus src/.
