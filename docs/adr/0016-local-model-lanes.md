# ADR 0016: Local-model lanes run inside Claude Code

- Status: Accepted (D70, D71)
- Date: 2026-12-10
- Refines: D7 (Pro-plan defaults), D2 (human integrates), ADR 0004 (hooks never run project code)

## Context
Repetitive, well-specified work and self-test runs can be done overnight by a local model for no billed tokens.
Rollcage enforces through Claude Code hooks, so a model driven by any other harness would bypass every gate. The
owner wants this in v0.1 rather than designed now and built later (P16), and overnight runs must not compete with
the machine's other nightly jobs for time, resources or Claude usage.

## Decision
A lane is always a Claude Code session (`claude -p` in its own worktree). Only its model endpoint changes:
`lanes.backends` has `claude` (default) and `local` (an Anthropic-compatible endpoint). Only steps marked
`Kind: routine` may use `local`; results wait for the human `/rollcage:integrate`. The overnight queue runs only on
local backends, inside `overnight.window`, and defers then skips while a listed lock file or process is present or
on battery; it checks these, it never runs a command. The user installs the schedule; Rollcage never installs
system jobs. Skills, rules and gate messages are written to work for small models.

## Consequences
One enforcement path for every backend, at the cost of needing Claude Code to accept a local endpoint: spike S0.8
verifies hooks fire unchanged and measures a small model on one routine step. If it fails, local lanes stay off and
the design is revisited before S1. v0.1 grows by about one sprint (runner, queue, ledger by backend).
