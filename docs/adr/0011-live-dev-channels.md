# ADR 0011: Live dev loop through human-promoted channels

- Status: Accepted (D39); details pending spike S0.3b
- Date: 2026-12-09

## Context
ClaudeMod is dogfooded (D29) in two windows: one developing ClaudeMod, one building another project with ClaudeMod enforcing. Changes should reach the second window in near real time. But ClaudeMod is the guardrail on that window's Claude: if the developing Claude could make its changes live directly, it could change another Claude's guardrails unreviewed.

## Decision
Builds go live only through a one-step human promote (`/claudemod:promote dev`, human-only per D19) into channel folders Claude can't write (`~/.claude/claudemod/channels/<channel>/<build-id>/` with a manifest and checksums), with an atomic `current` pointer. Channels: `release` (installed plugin), `stable` (last-known-good), `dev` (newest promoted). Each project picks one in `.claudemod/config.local.json`. The plugin's hook entry is a tiny stable launcher that resolves the channel, verifies the checksum and runs that engine, falling back to `stable`, then `release`. The ClaudeMod repo itself runs `stable`, so a broken dev build can't lock out its own fix. `rollback` flips the pointer back.

## Consequences
Engine changes apply at the next hook or statusline refresh, with no restart; rules after `/clear`; skills, agents and output style after a plugin reload or new session. Launcher integrity becomes a security boundary: it must only read human-promoted, checksum-verified folders, and must be tested (resolution, checksum failure, fallback, rollback). State files need schema versions because builds of different ages read them. Spike S0.3b must confirm plugin reload behaviour, launcher timing, and whether `--plugin-dir` hooks run under allowManagedHooksOnly (a possible simpler alternative).
