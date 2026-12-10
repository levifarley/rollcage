# ADR 0009: Support managed environments that allow only managed hooks

- Status: Accepted (D4)
- Date: 2026-12-09

## Context
With allowManagedHooksOnly set, Claude Code ignores user, project and plugin hooks and limits statusLine to managed settings. Per the docs, plugins force-enabled in managed enabledPlugins are exempt.

## Decision
Document a managed install: the administrator force-enables ClaudeMod in managed enabledPlugins and sets a managed statusLine. Sprint 0 proves this with a hello-world plugin before anything depends on it.

## Consequences
Locked-down and team setups can use ClaudeMod without loosening their hook policy. Doctor must detect and explain the case where hooks are silently ignored.
