# ADR 0005: Never depend on Claude running git

- Status: Accepted (D2, D26)
- Date: 2026-12-09

## Context
Some users (and some managed environments) forbid the agent from running git. Some projects are not git repositories at all.

## Decision
A git setting: human-only, read-only or agent. ClaudeMod keeps its own pre-edit snapshots for diffs and revert checks, reads branch/lane names from files, and in human-only mode prints ready-to-paste commit and merge commands. With git: agent, Claude commits after the human approves a step, and never pushes.

## Consequences
Works in non-git and git-denied projects. Parallel lanes in human-only mode need the human to run the integrate commands.
