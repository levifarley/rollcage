# ADR 0008: Rename-ready brand

- Status: Accepted (D15, D35)
- Date: 2026-12-09

## Context
The name contains a third-party trademark. The brand guidance is checked in Sprint 0, and a rename must stay cheap at any point.

## Decision
brand.json is the only place the name, glyph, colours, state-dir and config file names live. Manifests, skill namespaces, README header, hero SVG text and the statusline wordmark are generated from it. A test fails when the brand string appears anywhere else (allowlist: CHANGELOG, LICENSE). A legacyNames list lets renamed installs find and migrate old state. docs/RENAME.md is the runbook.

## Consequences
Slightly more build machinery; a rename becomes a one-file change plus a release.

Update 2026-12-10: the brand check concluded before any code existed, and the project was renamed to Rollcage
(D69, ADR 0015) by editing the docs directly. The rule above still holds from S0.1 on.

*Amended 2026-12-11 (S0.1, owner):* the scan covers product files only. Allowlisted besides brand.json, LICENSE
and CHANGELOG: the design record (docs/, NOTES.md, CLAUDE.md, kept as history; a rename updates it by find and
replace per the runbook), .gitignore, package-lock.json (npm writes the folder name), the owner's `.claude/`
tooling, the private state folder (taken from `brand.stateDir`), and generated files such as README.md, which a
freshness test compares to a fresh render instead.

