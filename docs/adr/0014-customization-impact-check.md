# ADR 0014: Standards-impact check on customization

- Status: Accepted (D57)
- Date: 2026-12-10
- Refines: ADR 0012 (severity floors), §8.3 (self-modding), D45 (`/claudemod:customize`)

## Context
`/claudemod:customize` lets a user (or Claude, on their behalf) change ClaudeMod's config and extensions, and a
human `/claudemod:promote` makes the change live. Promote shows a diff, but a diff of JSON or extension code doesn't
say "this turns off red-first for half the repo". A user could weaken ClaudeMod's core standards without noticing,
and a Claude-written customization could do it on purpose. The owner asked that any customization that breaks a
core standard gets the user's explicit approval.

## Decision
At stage and at promote, every change is compared with the core standards: gate severities, exemptions, file
classes, enforcement config keys, extensions that change gate decisions, and removed core rules.
- Weakening a **floor** (ADR 0012) is refused, with the reason.
- Any other weakening is listed in plain words and must be **accepted one by one, by name, with a reason**
  (`/claudemod:promote --accept <gate> "reason"` or the question dialog). The plain promote doesn't cover it.
- `--accept-all "reason"` exists for many changes with one umbrella reason; it isn't recommended and says so.
- Accepted weakenings are logged and listed in `/claudemod:status` and every sprint report until reverted.
- Changes that only strengthen standards promote as before.

## Consequences
Every config key and extension contribution needs an "enforcement direction" (weakens / strengthens / neutral),
which belongs in config schema v1. Extensions are opaque executables, so for them the check is declarative: an
extension that declares it can change gate decisions is always treated as weakening. Tests: a fixture per gate
that weakens it, floor refusal, per-name accept, bulk accept, and mixed changes.
