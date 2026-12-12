# Rollcage

**Build it right, whoever you are.**

A plugin for Claude Code · unofficial, not affiliated with Anthropic

> **Coming soon.** Rollcage is designed and in its first build sprint. Nothing is installable yet.
> Follow the build in [docs/PLAN.md](docs/PLAN.md).

## Why

**Good engineering for developers of any skill level.** Rollcage makes you and Claude work together: an approved
plan before code, tests that prove something, honest reports and safe defaults, on any stack.

**A streamlined process** from idea to plan to verified step, with less to remember and less rework.

## Honest limits

- **Guardrails for a cooperating agent, not a security boundary.** Real containment comes from Claude Code's
  sandbox and your OS permissions.
- **It uses more tokens, on purpose.** Rules, hooks and checks spend tokens up front to catch mistakes before
  they cost a rewrite: work gets planned, tested and verified instead of redone. The real overhead, and how much
  rework it saves, is measured during the build and published here.
- **It depends on Claude Code's hook schema.** A minimum supported version is pinned and checked by `doctor`.
- **Managed environments** (admin-controlled settings) need an administrator to install it.
- **First-class stacks:** Node/TypeScript, Python and PHP. Every other language works through a generic adapter.

## Docs, contributing, license

- [Design](docs/DESIGN.md): intent, decisions, architecture, gates, edge cases
- [Plan](docs/PLAN.md): sprints, steps and progress
- [Notes](NOTES.md): tradeoffs, mistakes and lessons, newest first
- [Practices](docs/PRACTICES.md): working practices harvested from building it
- [Architecture decision records](docs/adr/)

Maintained for the owner's own use. Issues with constructive feedback are welcome; pull requests aren't accepted ([CONTRIBUTING](CONTRIBUTING.md)). Fork freely under the [MIT](LICENSE) license.

A plugin for Claude Code · unofficial, not affiliated with Anthropic.
