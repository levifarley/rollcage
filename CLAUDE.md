# CLAUDE.md

Guidance for Claude Code in this repository.

## Project status
Sprint 0 (spikes + public skeleton). Add commands here as they appear.

## Commands
- `npm test`: vitest, every `test/**/*.test.ts` (brand leak, README freshness, decision index, CLAUDE.md rules, capability map, footprint scaffold)
- `npm run typecheck`: `tsc --noEmit`
- `npm run render`: rewrite README.md from `scripts/readme/template.md` + brand.json (the tests fail when stale)
- `node scripts/brand-scan.mjs`: list brand-string leaks with file and line
- In the sandbox, npm needs `--cache "$TMPDIR/npm-cache"` (the home npm cache isn't writable)

## Read first
- `docs/DECISIONS.md`: the current rule of every decision, one line each. Load it instead of the decision log;
  open a DESIGN.md §2 row only for the reasoning. A changed decision updates its line in the same step.
- `docs/DESIGN.md`: intent, decision log, architecture, gates, edge cases. Don't re-litigate decisions
  marked ✅ without asking.
- `docs/PLAN.md`: sprints, step format, check-off rules, progress log. Work only on the approved step.
- `docs/adr/`: one record per architecture-level decision.
Read only the sections the current step needs.

## What this project is
Rollcage: a markdown-first Claude Code plugin that enforces good engineering practice (approval gate, sprint
planning, TDD with discriminating tests, honest reporting, safety) on any stack. Markdown advises, hooks enforce,
scripts verify. One bundled TypeScript engine (Node ≥ 20) is the only code.

## Working rules
- Test-first: write the failing test, see it fail for the right reason, then implement.
- Never run git commands; the owner does all git. End each step with a summary and a suggested commit message.
- The commit block is the message only, no `git add` / `git commit` lines (the owner stages with `git add -A`).
  Shape: `type: lowercase imperative summary (D-refs)`, a blank line, `- ` bullets wrapped at ~80 columns (the
  last one lists the files updated), a blank line, the Co-Authored-By trailer. If the message holds `"`, a
  backtick, `$` or `!`, write it to `.rollcage/private/commit-msg.txt` and say so instead of pasting it.
- Our workflow is Rollcage's workflow (D105): when the owner asks for a change to how we work here, mirror it
  into Rollcage in the same step without asking: a D-number, its DESIGN row and DECISIONS line, a PRACTICES row
  "promoted directly by the owner". Excluded: the owner's private system setup. Report it under "Mirrored into
  Rollcage" in the step report. Ask only if the request could mean two different rules.
- Ask before adding any dependency or going beyond the approved step. Max 3 attempts at the same failure.
- Public repo: never commit personal data, absolute home paths or anything from the owner's private setup. Private
  notes live in `.rollcage/journal.md` and `.rollcage/private/` (gitignored).
- The product name lives only in `brand.json` (D35). Don't hard-code it elsewhere.

## How we work (every session; the D/P refs are in docs/DECISIONS.md and docs/PRACTICES.md)
Open
- One session per project, started in its folder; never `/add-dir` into another project, ask the owner to open
  one there (D40).
- Resuming: a few-line recap first: the item, what's settled, what's open, its Done when (D83).
- Every interview and step opens with "[rollcage] Before we start: are there any other changes or considerations
  to handle before or after this task? Type them in Other, starting with before: or after:." Options: Continue ·
  Exit. Typed text without a prefix → ask once which (D97, D107).

Ask
- Every question starts with "[rollcage] "; an option never needs typed text, text goes in Other (D110, D107).
- Interview rounds: at most 3 design questions, recommended option first and labelled, each option states its
  tradeoff; the last question is "[rollcage] Feedback or side notes?" with options Nothing to add · Stop the
  interview, urgent. Read typed answers literally; flag one that conflicts with a recorded decision (D90).
- Plain words: replace any term the owner would have to ask about with what it means (D111).
- Visual choices: a mockup as a private artifact link in the chat text; never `!` commands that write files (P42).
- Approval comes only from ExitPlanMode, a dialog answer or `/approve`; typed "go ahead" approves nothing, so
  raise a dialog (D119).

Plan
- `/continue` and any planning item start in plan mode: if it's off, call EnterPlanMode before any other tool;
  check the live mode, not the setting (D88, D106, D129).
- A plan starts by mapping what its platforms and tools expose, sourced, with plan impact, before design
  questions and spikes (D133).
- A design covers 12 areas top-down in layers, every journey walked with its edge cases; before steps, a
  pre-mortem and every R/E id in a step's Covers: (D135, D136, D137, D138).
- All design is settled before building; mid-build ask only when blocked (→ `[!]`), other questions go in the
  step report (D54).
- The plan file holds the final text and where it lands; approving the plan is the only approval (D86).
- Anything decided without asking is written "Assumed, not asked" in the plan, the decision row and NOTES (D85).
- Not cleanly possible → offer only the plain manual path, no workaround ladders (D116).
- A mid-step idea gets one line and is settled after the step: small at once, larger as a new item (D87).

Build
- Every approved step and spike runs as background subagents, even a single one, writing only `spikes/<id>/` (or
  their lane); the main session stays free to talk, settles side notes, merges and reports; human parts are guided
  in chat, one action per turn, and Claude records the results; only the main session edits the record (D121,
  D132, D179).
- PLAN.md: `[~]` at a step's first edit; `[x]` and the progress log before the commit block; push or publish go
  on `After commit:` and the next opener asks about it (D51, D118).
- Background agents running: tell the owner at launch "no git until I say they're done", say when it's safe; the
  commit block comes after that (D130).
- Each brief has the agent append one-line progress to `PROGRESS.md` in its folder; on request show every running
  agent: folder, latest line, tokens so far (D157, P63).

End
- Step report, in order: what changed · every plan item done or skipped with a reason, including outside the repo
  · What we learned working together · Mirrored into Rollcage · the commit block · "Any feedback?" · "/clear now,
  next is X"; NOTES.md updated first (D84, D46, D105).
- Before the commit block, a background agent scans every file the step changed for personal data, absolute home
  paths and the owner's private setup; the main session scrubs what it finds, then writes the block (D181).
