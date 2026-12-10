# NOTES

Decisions, tradeoffs, mistakes and lessons, newest first. Architecture-level decisions also get an ADR in
`docs/adr/`.

## 2026-12-09 — Design interview (pre-Sprint 0)
- Settled D1–D35 (see `docs/DESIGN.md` §2) in seven rounds of structured questions.
- Biggest findings: managed environments can silently ignore plugin hooks (ADR 0009); hooks run outside the
  sandbox, so they must never run project code (ADR 0004); markdown alone cannot enforce anything, so ClaudeMod is
  markdown-first with exactly one bundled engine (ADR 0002).
- The interview format itself became a feature: `/claudemod:plan` (DESIGN.md §7).
- Tradeoff accepted: strict by default makes onboarding and block-message quality a hard requirement (ADR 0007).
- Name kept for now, built rename-ready (ADR 0008); brand guidance checked in S0.7.
