# ADR 0020: Write lanes are separate Claude Code sessions

- Status: Accepted (D147)
- Date: 2026-12-11
- Amends: D132 (background subagents) for parallel write lanes; extends ADR 0016

## Context
Spike S0.6 found that Claude Code's subagent worktree isolation creates the worktree and then refuses to run the
agent in the sandbox, leaving a locked worktree. ADR 0016 already runs local-model lanes as `claude -p` sessions.
The capability map lists background sessions (`claude --bg`, `claude agents --json`) as a lane option.

## Decision
- Every parallel write lane is its own Claude Code session in its own worktree, whatever the backend.
- Git stays human-only: Rollcage prints the `git worktree add` commands; the human runs them.
- Rollcage copies the project's local settings and local config into each worktree before starting the lane, so the
  sandbox, plan mode and every gate apply there.
- One step at a time stays a background subagent in place (D132); read-only helpers stay subagents.
- A lane that can't start (no worktree, no copied settings, no background sessions) falls back to running the
  steps one after another, and says so.

## Consequences
Lanes work in the sandbox and report usage per lane. The human runs one command per lane, and lane sessions are one
more thing to watch and clean up (layer 5 failures). `/rollcage:remove` must also undo the copied files.
Unverified until the owner's S0.6 live run: hooks and sandbox in a `--bg` session in a worktree.
