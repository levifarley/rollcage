# ADR 0012: Severity floors for high-cost gates

- Status: Accepted (D41; with D42–D45 from the same walkthrough; amended by D49, D51)
- Date: 2026-12-10
- Refines: ADR 0007 (strict by default) and D9 (profiles), D12 (Windows opt-out), D32 (context hygiene), D40 (one session per project)

## Context
D9 gives every gate the same ladder: coach warns, guided asks, strict denies. The gates walkthrough found that a few gates guard mistakes that are costly or can't be undone (a leaked secret, Claude's Bash running outside a sandbox or reaching into another project), or guard the guardrails themselves (self-protect), or protect the workflow's own cadence (budget, `/clear` between steps). Letting coach merely warn on those makes the gentlest profile unsafe rather than gentle.

## Decision
These gates have a **floor**: they deny in every profile.
- `secrets`: bypass only by a one-time override for one match in one file.
- `self-protect`: no override; the only route is `/claudemod:customize` (renamed from `:mod`) + human `/claudemod:promote`.
- `sandbox`: no sandbox, working directory not the project root, or `/add-dir` into another project. No sandbox can be bypassed by an explicit human opt-out on any platform: no reason needed, but the risks are shown and must be confirmed; it is recorded, the amber chip stays and every sprint report lists it. The directory checks are resolved or overridden once.
- `budget` at 100%: hard stop; continuing needs a human-approved new budget. The ~85% 5-hour checkpoint applies in every profile.
- `context` at step end: the next step can't start until `/clear`.
- `plan-checkbox` (D51, added 2026-12-10): a step's PLAN.md marker must be `[~]` while active and `[x]` (or `[!]` with the reason) before it is reported done or the next step starts. Bypass: one human override with a reason.
- `postmortem` (D49, added 2026-12-10): after the last sprint's retro, the project can't be marked complete and no sprint can start until the postmortem is written and human-approved. No bypass.

`test-integrity` is at least *ask* (coach asks too). All other gates keep the D9 ladder.

## Consequences
Coach is no longer "advice only": new users will meet blocks on day one (sandbox, secrets), so the D42 message form (`[claudemod] blocked · gate: what` + Next + route) and `/claudemod:why` must be excellent. Each floor's bypass is narrower than a D25 override and is tested as such. Profiles stay simple to explain: "coach warns, except where a mistake is expensive."
