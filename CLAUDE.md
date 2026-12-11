# CLAUDE.md

Guidance for Claude Code in this repository.

## Project status
Sprint 0 (spikes + public skeleton). Add commands here as they appear.

## Commands
- `npm test`: vitest, every `test/**/*.test.ts` (brand leak, README freshness, decision index, footprint scaffold)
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
- Ask before adding any dependency or going beyond the approved step. Max 3 attempts at the same failure.
- Public repo: never commit personal data, absolute home paths or anything from the owner's private setup. Private
  notes live in `.rollcage/journal.md` and `.rollcage/private/` (gitignored).
- The product name lives only in `brand.json` (D35). Don't hard-code it elsewhere.
- After each step: update PLAN.md (status log + progress log) and NOTES.md; tell the owner when to `/clear`.
