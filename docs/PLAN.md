# ClaudeMod — Plan

> Source of truth for execution. Intent and architecture: `docs/DESIGN.md`.
> Pace: ~20 h/week on a Pro plan → half-week sprints, v0.1 public in about 4.5 weeks.
> Rules: one step per focused session; `/clear` between steps; tests first and seen failing; a step is `[x]` only
> when verified in the current session; max 3 attempts at the same failure, then `[!]` and report.
> Markers: `[ ]` not started · `[~]` in progress · `[x]` done · `[!]` blocked.
> Every sprint ends with a retro that also harvests practice candidates (NOTES.md `→ practice candidate:` lines,
> `docs/PRACTICES.md`): promote, keep watching or drop, each promotion approved (D46).
> Markers change as work happens: `[~]` when a step starts, `[x]` when it is verified (D51). The project ends
> with a human-approved postmortem after the last sprint (D49).

## Pre-S0 — finish the design interview  `[~]`
Settle the open questions in DESIGN.md §15 in design-interview rounds, then break S0 into final steps.
- [x] Round 1–7 (2026-12-09): D1–D35 decided
- [x] Follow-up (2026-12-09): D36–D40 decided
- [x] Gates walkthrough (2026-12-10): D41–D45 decided, §4 rewritten, ADR 0012
- [x] Postmortem, usage by source, live plan checkboxes (2026-12-10): D49–D51, §10.1 cost model
- [x] Adoption audit checklist (2026-12-10): D52–D55, §6 rewritten
- [x] Engineering standards (2026-12-10): D57–D66, §4.2–4.3, ADR 0012 amended, ADR 0013–0014
- [x] Interview expectations + idea parking (2026-12-10): D67–D68, §7
- [~] Adaptive learning mechanics (D47): signals, thresholds, profile format, how proposals are shown
- [ ] Conversational-approval phrase list + negation test cases
- [ ] Config schema v1, extension manifest v1, `TestProvider` signatures
- [ ] Minimum Claude Code version + `doctor` checklist
- [ ] README outline + demo script
- [ ] Postmortem template (D49): sections and length

## S0 — Spikes + public skeleton  `[ ]`
Goal: prove the risky assumptions before building on them. Each spike ends with a one-paragraph finding, and an
ADR if it changes the design. Spikes are throwaway code (exempt from TDD, kept out of `src/`).

### S0.1 — Repo skeleton + brand.json + public "coming soon"  `[ ]`
- Goal: a clean public repo that already enforces the rename rule (D35)
- Tests first: brand-leak test (fails when the brand string appears outside brand.json and the allowlist);
  footprint-test scaffold with a fixture HOME (shell rc, git config, user statusLine) for D36
- Touches: brand.json, package.json, tsconfig, vitest config, README.md, LICENSE, .gitignore, test/brand/**
- Done when: `npm test` green, brand-leak test seen failing on a planted string; the human pushes the repo public

### S0.2 — Hook fixture capture  `[ ]`
- Goal: record real hook inputs for every event we use (incl. subagents, ExitPlanMode with `plan`/`planFilePath`,
  AskUserQuestion results, EnterPlanMode, and `permission_mode` captured in every mode — needed by D38); for each
  hook output channel (deny reason, `systemMessage`, stderr, additionalContext), record whether ANSI colour reaches
  the human and what the model receives (D42); which output at UserPromptSubmit / PreToolUse is shown to the human
  once, for the one-shot background-result line (D48)
- Done when: fixtures saved under test/fixtures/hooks/<claude-code-version>/ with a note of the version

### S0.3 — Managed-environment install  `[ ]`
- Goal: prove the `enabledPlugins` force-enable exemption for hooks and a managed `statusLine` under
  `allowManagedHooksOnly`, using a throwaway hello-world plugin
- Done when: a hello-world hook and statusline run in a locked-down setup; documented as an ADR

### S0.3b — Live dev loop spike (D39)  `[ ]`
- Goal: whether `--plugin-dir` hooks run under `allowManagedHooksOnly`; plugin reload behaviour for skills,
  agents and output style; timing of the launcher plus a channel switch (latency added per hook)
- Done when: findings recorded and ADR 0011 updated

### S0.4 — Statusline rendering  `[ ]`
- Goal: 24-bit gradient, Unicode glyphs, refresh behaviour, narrow-terminal truncation in common terminals;
  composing an existing user statusline (timeout, error, multi-line) and `statusline.hide` (D37); the D42 message
  style (gradient tag, verb colours) on dark and light themes; whether the statusline can refresh on a background
  event or only on the next message (D48 result chips)
- Done when: findings + a screenshot; fallback ladder confirmed; compose behaviour confirmed

### S0.5 — Revert check in the sandbox  `[ ]`
- Goal: run "new tests against the pre-change source" in a sandboxed scratch copy for Node/TS, Python, PHP
- Done when: time + disk cost measured on a small and a medium repo; the approach is chosen (full copy, hardlinks,
  or per-file overlay)

### S0.6 — Worktree lanes without agent git  `[ ]`
- Goal: worktree-isolated subagents in a git-denied environment; what the human must run to integrate
- Done when: finding + the integrate flow sketched

### S0.7 — Latency, advisory mode, evals, name check  `[ ]`
- Goal: hook latency p95 (< 80 ms target); advisory mode when Node is missing; the `claude plugin eval` workflow;
  brand/trademark guidance for the name; ClaudeMod's token overhead per source (D50) on a scripted step
- Done when: five findings recorded; the §10.1 cost estimate replaced with measured numbers; any rename decided before S1 (D35 makes it cheap anyway)

## S1 — Core runtime  `[ ]`
Build/bundle pipeline (stale-dist check in CI), dispatcher, layered config + JSON Schema, state store (atomic
writes, locks, per-worktree keys), Gate interface + decision merging, fail-safe wrapper, dormant mode, `doctor`.
Hook contract tests against the S0.2 fixtures.

## S2 — Identity + visibility (dogfooding starts)  `[ ]`
Step 1 is a mockup sign-off (terminal screenshot + HTML mockup). Then: statusline (gradient, chips, fallbacks,
"⟲ clear" chip), session banner, output style, usage ledger with source tagging (D50), `/claudemod:usage`. ClaudeMod goes live on its own
repo.
- Step: **dev channel live** (D39): launcher + channels + `/claudemod:promote dev|stable|rollback`; a product
  project runs `dev`, the ClaudeMod repo runs `stable`; channel chip and "build is live" notice.

## S3 — Workflow  `[ ]`
Rules modules, `/claudemod:setup` (profile interview), `/claudemod:init` (stack detection, templates, sandbox
check, adoption mode), PLAN.md parser, phase machine, approval (all four routes) + plan-mode gates, report skill,
`/claudemod:plan` design interview, context-hygiene prompts, `plan-checkbox` floor (D51),
`/claudemod:postmortem` skill + `postmortem` floor (D49); each gate with a test that it blocks.

## S4 — TDD + test quality  `[ ]`
Stack adapters (Node/TS, Python, PHP first-class + generic), red-first, test-integrity, anti-loop, test smells,
revert check, `TestProvider` interface + mutation-tool providers.

## S5 — Parallel + budget  `[ ]`
Agent roster, lane planner, worktree lanes, `/claudemod:integrate`, budget gates.

## S6 — Hackability  `[ ]`
Events, extensions, mod → stage → promote, `claudemod.lock`, an example extension and a test-provider stub.

## S7 — Launch v0.1.0  `[ ]`
README (hero SVG, demo GIF, 30-second install), docs (ARCHITECTURE, EXTENDING, CONFIG, SECURITY, CONTRIBUTING,
RENAME, CHANGELOG), CI matrix, marketplace release.

## Risks
- Pro weekly cap slows the pace → human-side tasks move forward; budget features dogfooded early
- Claude Code hook schema changes → fixture contract tests per version, `doctor`
- Name/brand guidance → rename-ready design (D35), checked in S0.7
- Revert check too slow on large repos → S0.5 decides the approach; mutation providers as an alternative
- ClaudeMod overhead higher than the §10.1 estimate → trim core.md, move rules to on-demand modules

## Progress log
- 2026-12-09 — Design interview rounds 1–7; D1–D35 decided; DESIGN.md, PLAN.md and ADRs written.
- 2026-12-09 — D36–D40 decided (respect user customizations, statusline composition, plan mode reminded +
  enforced, live dev channels, one sandboxed session per project); ADR 0010–0011; S0.3b spike added.
- 2026-12-10 — Gates walkthrough: D41–D45 (severity floors, `[claudemod]` message form + colours, red = assertion
  failure, file classes, `:mod` → `:customize`); DESIGN.md §4 rewritten with a severity column; ADR 0012.
- 2026-12-10 — D46 (lessons from building ClaudeMod feed its standards via the retro; docs/PRACTICES.md with five
  first candidates) and D47 proposed (ClaudeMod adapts to each user through the same approved loop).
- 2026-12-10 — D48: background results shown live in the statusline, else once at the next prompt, always in
  `/claudemod:status`; `done` / `failed` verbs added to D42; S0.2/S0.4 spikes extended.
- 2026-12-10 — D49–D51: project postmortem after the last sprint and live PLAN.md checkboxes, both severity
  floors (ADR 0012 amended); usage tagged by source with a `/claudemod:usage` overhead view; §10.1 cost estimate
  (~5% low, ~10–15% typical, ~25–30% heavy), to be measured in S0.7.
- 2026-12-10 — D52–D55: feedback pause between interview rounds, time estimates on every plan (overrun alerts
  opt-in), planning first, adoption audit checklist + critical-code rubric (DESIGN §6).
- 2026-12-10 — D56: plan status colours on screen (green / yellow / red), file markers unchanged.
- 2026-12-10 — Engineering standards: D57 (customization impact check: floors locked, per-standard accept),
  D58–D65 (static checks, deps, debug leftovers, step size, regression tests, review lenses, breaking changes,
  data safety), D66 (production hosts: incident mode only); §4.2–4.3; ADR 0012 amended; ADR 0013–0014.
- 2026-12-10 — D67 (interview: setup tour, preview, depth, "recommended for the rest", closing summary, only when
  it pays) and D68 (idea parking: `/claudemod:park`, ideas.md, retro review).
- 2026-12-10 — D38 amended (owner request): starting a PLAN.md planning item counts as planning intent; plan-mode
  reminder fires even on a short "start <item>". Adaptive learning (D47) interview started, round 1 not yet run.
