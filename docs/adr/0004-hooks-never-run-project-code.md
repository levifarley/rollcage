# ADR 0004: Hooks never run project code

- Status: Accepted
- Date: 2026-12-09

## Context
Hooks execute outside Claude Code's sandbox with the user's full permissions. Running tests, builds or revert checks from a hook would let project code (or a malicious repo) escape the sandbox.

## Decision
Hooks only read hook input, ClaudeMod state and the project's files, and decide. Every test, build or revert-check run goes through Claude's sandboxed Bash tool or the test-runner subagent; hooks observe the results.

## Consequences
Gates that need fresh results (red-first, discrimination) ask Claude to run a command and wait for the observed result. Hooks stay fast (< 80 ms p95).
