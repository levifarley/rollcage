# ADR 0017: Adaptive learning never weakens integrity

- Status: Accepted (D81, with D47)
- Date: 2026-12-10
- Refines: D47 (adapting to each user), ADR 0012 (severity floors), ADR 0014 (customization impact check)

## Context
D47 lets Rollcage learn a user's preferences from their own signals: explicit statements, repeated corrections,
repeated choices and free-text interview answers. Those signals will sometimes be about the guardrails themselves
("stop running the tests", "skip the review"). The owner's requirement: learning may tune how Rollcage talks and
works, but must never erode what it exists to do. A limit stated in prose isn't enough; a hand-edited profile
line would slip past a check that only runs when proposals are made.

## Decision
Only allowlisted areas can be learned: explanations, tone, message density and workflow habits (such as interview
depth or report length). A signal about gates, tests, approvals, standards or severity never becomes a candidate;
Rollcage answers once with a pointer to `/rollcage:customize`, where the standards-impact check (D57) and the
floors apply. A new `learning-integrity` floor checks every line of the profile and of learned project rules on
load and on write: a line must sit in an allowlisted section and must not name a gate id, profile or severity, or
match a disable pattern (skip / stop / disable / ignore / don't + an enforcement word). A line that fails is not
loaded or written and is reported with its file and line number. No override.

## Consequences
Two lines of defence: the profile only shapes what Claude reads, never what the engine enforces, and the floor
keeps enforcement-shaped text out of that context. The keyword match errs toward rejecting, so a harmless line
("don't stop to explain test output") can be refused and must be reworded. A new learnable area needs a design
change, not a config key. The floor gets its own tests (DESIGN §14).

## Amendment (2026-12-11, D120): learning by context
Signals are no longer detected by keywords, counted or timed out. At step reports and retros Claude reads the
record (overrides, dialog answers, recommended-for-the-rest picks, later notes, report feedback) and proposes
profile lines with evidence; nothing applies without approval. The allowlist and the `learning-integrity` floor
are unchanged: they check the lines that get written, whoever proposed them. This keeps the cross-project profile
(which Claude Code's per-project auto memory doesn't provide) while dropping the candidate store and its timers.
