# NOTES

Decisions, tradeoffs, mistakes and lessons, newest first. Architecture-level decisions also get an ADR in
`docs/adr/`.

## 2026-12-09 — User customizations, plan mode, live dev loop (D36–D40)
- ClaudeMod now treats the user's own setup as off-limits (D36, ADR 0010): an existing statusLine is composed,
  not replaced; spinner verbs and output style are set only when empty; shell, git and terminal config are never
  touched. Tradeoff: composing means the statusline runs a user- or admin-configured command, a scoped exception
  to "never run other code" (project commands are still never run).
- Planning must happen in plan mode, and is now reminded at the prompt as well as gated (D38). Mistake that
  prompted it: a planning session started in normal mode and the old gate (only active in `planning`) let it
  through.
- Live dev loop (D39, ADR 0011): ClaudeMod builds reach a window that uses it through human-promoted channels.
  Tradeoff: one manual promote per update instead of fully automatic hot reload, because an AI that can hot-patch
  its own guardrails has no guardrails. The window developing ClaudeMod runs last-known-good.
- One sandboxed session per project (D40) instead of reaching across projects with `/add-dir`.

## 2026-12-09 — Design interview (pre-Sprint 0)
- Settled D1–D35 (see `docs/DESIGN.md` §2) in seven rounds of structured questions.
- Biggest findings: managed environments can silently ignore plugin hooks (ADR 0009); hooks run outside the
  sandbox, so they must never run project code (ADR 0004); markdown alone cannot enforce anything, so ClaudeMod is
  markdown-first with exactly one bundled engine (ADR 0002).
- The interview format itself became a feature: `/claudemod:plan` (DESIGN.md §7).
- Tradeoff accepted: strict by default makes onboarding and block-message quality a hard requirement (ADR 0007).
- Name kept for now, built rename-ready (ADR 0008); brand guidance checked in S0.7.
