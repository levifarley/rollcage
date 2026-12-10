# NOTES

Decisions, tradeoffs, mistakes and lessons, newest first. Architecture-level decisions also get an ADR in
`docs/adr/`.

## 2026-12-10 — Adoption audit, estimates, planning first (D52–D55)
- Adoption audit (D55): a fixed checklist instead of free-form exploring, so a small model gives the same result
  on every run. Critical untested code comes from a risk rubric the human confirms. Tradeoff: name and path
  heuristics miss oddly named code, and a static test map misses indirect coverage; both are stated in ADOPTION.md.
- Sprint 0 follows checklist order, but critical items (exposed secret, no sandbox, failing baseline, confirmed
  critical code) go first, so a leaked key never waits behind docs fixes.
- Every plan gets hour estimates and never dates (D53); actual time is always recorded. Overrun alerts are opt-in:
  the owner and most users don't want time nagging. Built and tested anyway.
- Planning first (D54): no interview rounds once development starts, for ClaudeMod users or for building ClaudeMod.
- ClaudeMod's own PLAN.md has no estimates, by the owner's choice. Open: once dogfooding starts (S2, D29), the
  parser will require them. Either add them then or exempt this repo in config.
- Eight more engineering standards found missing (static checks, new deps, debug leftovers, step size, regression
  tests, review lenses, breaking changes, data safety); designed in the next Pre-S0 item.
- Plan status colours (D56) are shown on screen only; the file keeps plain markers so the parser, diffs and
  plain-text readers stay simple. Emoji in the file were considered and dropped.
- → practice candidate: P9 and P10, both promoted directly by the owner (D52, D54).

## 2026-12-10 — Postmortem, usage by source, live plan checkboxes (D49–D51)
- Every project now ends with a postmortem after the last sprint (D49), and PLAN.md markers must follow the work
  (`[~]` on start, `[x]` when verified, D51). Both are severity floors (ADR 0012 amended): the owner wants them on
  every project, whatever the profile. Tradeoff: two more blocks a coach user can meet, so their messages must say
  exactly what to do.
- Users will ask what ClaudeMod costs them. The ledger now tags tokens by source (D50), and `/claudemod:usage`,
  retros and the postmortem show the overhead. Chosen over A/B benchmark runs, which would cost real tokens on a
  Pro plan for one-off numbers. Tradeoff: attribution is approximate (e.g. where gate rework ends).
- §10.1 estimate: ~5% low, ~10–15% typical, ~25–30% heavy extra tokens per step, mostly cached always-on context
  and gate rework. To be replaced by measured numbers in S0.7.
- Out of scope by the owner's choice: tracking what building ClaudeMod itself costs.
- Naming: ClaudeMod is a **plugin** (what it ships and installs as), not a framework.
- → practice candidate: P7 and P8, both promoted directly by the owner (D51, D49).

## 2026-12-10 — Background results (D48)
- Results that finish in the background (tests, revert checks, lanes, budget, channel switches, doctor) show live as
  a statusline chip; when there's no statusline, as one line at the next prompt or tool call, shown once. All of them
  stay in `/claudemod:status` and the step report.
- Pattern borrowed from terminal job monitors that print a background failure at the next shell command, then clear it.
- Two new verbs (`done`, `failed`) keep `blocked` reserved for gates. Tradeoff: six verbs instead of four, but a
  background failure isn't a block and shouldn't read like one.
- Open: whether the statusline can refresh on an event (S0.4).
- → practice candidate: P6, show background results where the user already looks, once.

## 2026-12-10 — Learning loop (D46, D47 proposed)
- The way the owner and Claude build ClaudeMod is now input to ClaudeMod's own standards (D46): lessons are tagged
  as practice candidates, reviewed at each retro, and promoted only with approval. Tradeoff: one person's taste
  could leak into everyone's defaults, so every candidate is marked universal or personal, and personal ones become
  config.
- ClaudeMod should adapt to each user the same way (D47, proposed): notice repeated corrections and preferences,
  propose them with evidence, apply only on approval, never weaken enforcement. Mechanics are an open question.
- First candidates P1–P5 in `docs/PRACTICES.md`, all from the gates walkthrough.

## 2026-12-10 — Gates walkthrough (D41–D45)
- Severity floors (D41, ADR 0012): secrets, self-protect, sandbox (incl. wrong cwd and `/add-dir` into another
  project), budget at 100% and `/clear` at step end deny in every profile; test-integrity always at least asks.
  Tradeoff: coach can now block on day one, so message quality is a hard requirement.
- The sandbox opt-out is open to anyone on any platform, but must be explicit: no reason asked, risks shown and
  confirmed, always visible (amber chip, every sprint report). Chosen over "Windows only" so a broken sandbox never
  traps a user, without making the risk quiet.
- Messages (D42): `[claudemod] <verb> · <gate>: <what>`, then Next and the human route. First draft used a ⛔
  emoji; dropped as loud and double-width. Colour follows the wordmark gradient for the human, but Claude always
  gets plain text (escape codes would cost tokens). Open question for S0.2/S0.4: which hook channels keep ANSI.
- Red-first needs the right failure (D43): an assertion or a missing new symbol, not a typo or import error.
- `/claudemod:mod` → `/claudemod:customize` (D45); "update" was considered but reads as a plugin version update.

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
