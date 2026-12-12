# ADR 0019: Mods sit on top of command hooks

- Status: Accepted (D139)
- Date: 2026-12-11
- Amends: ADR 0002 (markdown-first, one bundled engine)

## Context
The S0.0 capability map (`docs/CAPABILITIES.md`, Plugin parts: mods) found that Claude Code v2.1.287+ can load
plugin JavaScript in-process (a "mod"). A mod can draw panes, a band above the prompt, status lines and toasts,
answer tool calls and prompts, and register commands that run with no model turn. That would avoid the ~70 ms Node
start per hook that misses the p95 80 ms target in S0.7, and would give `/later` a clean path (D115).

Mods are not available everywhere. On a machine with managed settings, or with a Team/Enterprise login, the
built-in guard restricts a user's mod; an admin can allow managed mods only. In `-p` a mod runs but draws nothing.
Where there are no managed settings, a mod's `tool.check` can override another hook's block, so a mod is also a
new way around our floors (D41).

## Decision
- Command hooks (the one bundled engine, D1/D18) do every check, block and record. Nothing that keeps work
  correct or safe depends on a mod.
- An optional mod, a second entry in the same bundle, only adds on top: chips, the band, the tag shimmer, toasts,
  and `/later` saved with no model turn.
- With mods off or restricted, behaviour is the same, just plainer (statusline and hook messages).
- Hook latency is met without the mod: narrow matchers, `if` filters, the exec form and a V8 snapshot (S0.7).
- Doctor warns when another mod is loaded that could override our blocks.

## Consequences
Floors hold on managed machines and Team/Enterprise logins, where the mod path is weakest. Two display paths
(mod and statusline) must both be tested; S0.4 adds band rendering. The hook start cost stays and must be measured
and engineered down in S0.7. The managed path (D4) works without asking the admin to install a mod.
