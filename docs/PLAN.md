# Rollcage — Plan

> Source of truth for execution. Intent and architecture: `docs/DESIGN.md`.
> Pace: ~20 h/week on a Pro plan → half-week sprints, v0.1 public in about 5 weeks (local lanes added, D70).
> Rules: one step per focused session; `/clear` between steps; tests first and seen failing; a step is `[x]` only
> when verified in the current session; max 3 attempts at the same failure, then `[!]` and report.
> Markers: `[ ]` not started · `[~]` in progress · `[x]` done · `[!]` blocked.
> Every sprint ends with a retro that also harvests practice candidates (NOTES.md `→ practice candidate:` lines,
> `docs/PRACTICES.md`): promote, keep watching or drop, each promotion approved (D46).
> Markers change as work happens: `[~]` when a step starts, `[x]` when it is verified (D51). The project ends
> with a human-approved postmortem after the last sprint (D49).
> `Done when:` holds only pre-commit checks; push or publish go on `After commit:`. `[x]` and the logs are written
> before the commit block, so one commit holds the whole step (D118).

## Pre-S0 — finish the design interview  `[x]`
Settle the open questions in DESIGN.md §15 in design-interview rounds, then break S0 into final steps.
- [x] Round 1–7 (2026-12-09): D1–D35 decided
- [x] Follow-up (2026-12-09): D36–D40 decided
- [x] Gates walkthrough (2026-12-10): D41–D45 decided, §4 rewritten, ADR 0012
- [x] Postmortem, usage by source, live plan checkboxes (2026-12-10): D49–D51, §10.1 cost model
- [x] Adoption audit checklist (2026-12-10): D52–D55, §6 rewritten
- [x] Engineering standards (2026-12-10): D57–D66, §4.2–4.3, ADR 0012 amended, ADR 0013–0014
- [x] Interview expectations + idea parking (2026-12-10): D67–D68, §7
- [x] Rename + standards round 2 (2026-12-10): D69–D80 (Rollcage, local lanes + overnight queue, blast radius,
  reuse, adapters, comments, code standards, self-tests, no tests on prod, test tiers, positioning); ADR 0015–0016
- [x] Adaptive learning mechanics (2026-12-10): D47 ✅, D81 (learning never weakens integrity), D52 amended;
  ADR 0017
- [x] Spikes standard in planning (2026-12-10): D82
- [x] Session lessons (2026-12-10): D83–D88, D46 amended, D68 reversed
- [x] Conversational approval (2026-12-10): D89 (phrase list, negation rules, docs/APPROVAL-CASES.md), D90 (one
  end-of-round feedback and side-notes question), D88 amended (live plan-mode check)
- [x] Config schema v1, extension manifest v1, `TestProvider` signatures (2026-12-11): D91–D96 (project config
  pinned per machine, extension run boundary, enforcement tags, key table, two-phase providers, manifest), D97
  (feedback before starting); DESIGN §3.2, §8.2, §8.2.1; ADR 0018
- [x] Minimum Claude Code version + `doctor` checklist (2026-12-11): D98–D100, DESIGN §3.6
- [x] README outline + demo script (2026-12-11): D101–D103, DESIGN §12.1, docs/DEMO.md; D97 amended
- [x] Postmortem + retro template, /continue, opener (2026-12-11): D106–D108, DESIGN §4.4
- [x] Statusline/banner sign-off, hero, tagline (2026-12-11): D109–D113 (no glyph, `[rollcage]` tag is the mark;
  branded prompts; test-summary chip; banner; hero B + social card)
- [x] Owner side notes (2026-12-11): D114–D117 (command-first with a `/rollcage` hub and bare core names; `/later`
  notes saved for the step end; `/continue` works anywhere, `/clear` alone resumes only if S0.2 proves it clean;
  clean up before moving on, with a `cleanup` gate)
- [x] Owner side notes 2 (2026-12-11): D119 (command-driven: `/step`, approvals only by ExitPlanMode, dialog or
  `/approve`; D27 and D89 reversed), D120 (learning by context at the retro), D121 (spikes and steps as subagent
  briefs), D122 (problem, solution, name first), D123 (rework ratio); ADR 0006 and 0017 amended
- [x] Install and init (2026-12-11): D124–D127 (setup + init footprint, remove + statusline stub, updates via
  Claude Code, lifecycle in every plan); DESIGN §3.7; D105 amended (Claude mirrors workflow changes without
  asking, rule in CLAUDE.md); D128 (standards live in always-loaded rules: CLAUDE.md "How we work", tested)
  After commit: the owner copies the staged `/continue` skill into `.claude/skills/continue/` and deletes the
  18 moved memory files (the sandbox can't). Carried (2026-12-11): the copy at 15:27 took the S0.1b version
  (staged file changed at 15:44, D128), and the 18 files are still in Claude's memory folder; redo both. Done (2026-12-11): skill matches the staged copy,
  memory holds only MEMORY.md and tangent-ideas.md
- [x] `/continue` switches on every item (2026-12-11): D129 (amends D106), P55; CLAUDE.md Plan rule updated
  After commit: the owner copies the staged `/continue` skill (`.rollcage/private/continue-SKILL.md`) into
  `.claude/skills/continue/`. Done (2026-12-11): the live skill matches the staged copy (diff)
- [x] End-to-end design coverage (2026-12-11): D135–D138 (12-area checklist, journeys + edge cases, top-down
  layers, design-ready check), P60–P62; CLAUDE.md Plan rule
- [x] Domain (owner, 2026-12-11): getrollcage.dev registered; D178, brand.json `homepage`; landing page outside
  the plan

## S0 — Spikes + public skeleton  `[~]`
Goal: prove the risky assumptions before building on them. Each spike ends with a one-paragraph finding, and an
ADR if it changes the design. Spikes are throwaway code (exempt from TDD, kept out of `src/`).
**Spike wave (D121, the reference run):** after S0.1b, one session launches subagents in parallel, one per spike
brief, each writing only `spikes/<id>/` and returning its finding; the main session alone edits this file, DESIGN,
ADRs and NOTES. Agent-only: S0.5, S0.6, S0.7 (latency, advisory mode), plus a docs-research agent for the
documentation half of S0.2, S0.3, S0.3b and S0.8. A kit agent builds the S0.2 capture plugin and the S0.3, S0.3b,
S0.4 and S0.8 kits; the owner's part (live sessions, root, terminals, local model) is guided in chat by the main
session from `spikes/guided/GUIDED-RUN.md`, one check per turn (D179; the first self-serve checklist couldn't be
followed, 2026-12-11); a last agent turns the captures into fixtures and findings. Each spike folder holds
only `FINDING.md` afterwards.

### S0.0 — Claude Code capability map  `[x]`
- Goal (owner, 2026-12-11, D133): one map of everything Claude Code exposes, each entry sourced (doc URL or live
  probe) with what it is, what the plugin can do with it, and its plan impact (decisions it changes, features it
  adds, spikes it settles or makes unneeded)
- Areas: hook events, inputs and outputs (all 35); tools and their inputs; settings and managed settings; plugin
  parts (skills, commands, agents, output styles, hooks, MCP, LSP, statusline, marketplace); CLI (`-p`,
  `plugin validate/details/eval`, `--plugin-dir`, `/reload-plugins`); Agent SDK; session files on disk
  (transcripts, usage); telemetry (OpenTelemetry metrics); statusline input (incl. `version`, rate limits)
- Owner question: can usage be tracked live (per agent, total, % of the plan limit, reset time), and from which
  source? If so: live usage % on agent chips and in the metrics
- Reuses `spikes/docs/FINDING.md` and the spike findings; open live checks stay on `spikes/OWNER-CHECKLIST.md`.
  Runs as background agents (D132)
- Done when: `docs/CAPABILITIES.md` covers every area; a plan-impact list (decisions to amend, new items, spikes
  dropped or changed) is ready for the owner's interview round
- Status (2026-12-11): built and verified. `docs/CAPABILITIES.md` (4 background lanes merged): 10 areas, 293
  sourced rows (35 hook events), 41 open live checks copied to `spikes/OWNER-CHECKLIST.md` §E, and a plan-impact
  list (decisions to amend, a proposed mods ADR, new items, spike changes). `test/docs/capabilities.test.ts`
  seen failing on the missing file, an unescaped `|` in a row, an unsourced row and a planted row. Next: an
  interview round on the plan impact, then the end-to-end design pass

### S0.1 — Repo skeleton + brand.json + public "coming soon"  `[x]`
- Goal: a clean public repo that already enforces the rename rule (D35)
- Tests first: brand-leak test (fails when the brand string appears outside brand.json and the allowlist);
  footprint-test scaffold with a fixture HOME (shell rc, git config, user statusLine) for D36
- Touches: brand.json, package.json, tsconfig, vitest config, README.md (coming-soon cut of §12.1: sections 1,
  2, 7, 10, rendered with the brand; the "before code" decision count frozen here, D102), LICENSE, .gitignore,
  test/brand/**
- Done when: `npm test` green, brand-leak test seen failing on a planted string
- After commit: the human pushes the repo public (done 2026-12-11)
- Status (2026-12-11): built and verified (16 tests green, 2 todo for install/uninstall; typecheck clean; planted
  brand string and a stale README each seen failing). Pushed public by the owner (2026-12-11).

### S0.1b — Rule-drift fixes (owner, 2026-12-11)  `[x]`
- Goal: rules the owner set stop drifting between sessions. Cause found 2026-12-11: only the memory index loads,
  its line named the topic ("always a commit block") instead of the rule, the rule sat deep in one long memory
  file, and `/continue` recalls only the index
- Tasks: (0) a decision index: one line per D-number with the current rule only, so a session loads the index
  instead of the paragraph-long table rows (Claude's wishlist, 2026-12-11); (1) the commit-block rule goes into CLAUDE.md's working rules (always loaded): the suggested commit
  message is the message only, no git commands, the owner stages with `git add -A`, in the established shape
  (`type: lowercase summary (D-refs)`, `- ` bullets wrapped at ~80 columns, Co-Authored-By trailer; drift caught
  again 2026-12-11, a subject-only message); (2) every memory index line
  states its rule, and `collaboration-style.md` is split into small one-rule files; (3) the `/continue` skill
  opens the memory files the current item needs, not just the index (staged in `.rollcage/private/`, the owner
  copies it in); (4) P48 "a summary states the rule, not the topic" as a practice candidate, and a D47 check:
  learned profile lines are loaded whole, never summarised
- Touches: CLAUDE.md, docs/DECISIONS.md, test/docs/**, docs/PRACTICES.md, docs/DESIGN.md (D47 note), NOTES.md, .rollcage/private/continue-SKILL.md,
  memory files (outside the repo)
- Done when: the decision index exists and a test fails when a D-number is missing from it; CLAUDE.md has the
  commit rule; each index line states a rule; no memory file holds more than one
  topic; the staged skill opens the item's memory files; P48 recorded
- After commit: the owner copies the staged `/continue` skill into `.claude/skills/continue/`. Done (2026-12-11):
  the live skill matched the staged copy (diff)
- Status (2026-12-11): built and verified. docs/DECISIONS.md holds 123 one-line rules; its test (7 cases, parser
  limited to DESIGN §2 because the §6.1 audit table reuses `D1`/`D2`) was seen failing on the stub and on a
  planted missing D57. CLAUDE.md carries the commit rule and points to the index; memory split into 19 one-rule
  files with rule-stating index lines; staged `/continue` opens the item's memory files whole; P48 + D47 note.
  23 tests green, typecheck clean, brand scan clean.

### S0.2 — Hook fixture capture  `[~]`
- Goal: record real hook inputs for every event we use (incl. subagents, ExitPlanMode with `plan`/`planFilePath`,
  AskUserQuestion results, EnterPlanMode, and `permission_mode` captured in every mode — needed by D38); for each
  hook output channel (deny reason, `systemMessage`, stderr, additionalContext), record whether ANSI colour reaches
  the human and what the model receives (D42); which output at UserPromptSubmit / PreToolUse is shown to the human
  once, for the one-shot background-result line (D48); whether `/clear` keeps plan mode and whether a hook can switch
  into plan mode mid-session (D88); whether `/restart` or resume keeps the previous permission mode over
  `defaultMode` (D88 live check); how a hook learns the Claude Code
  version (input field, env or other), needed by D98/D99; whether a plugin skill can be typed as `/continue`
  without its namespace, and the EnterPlanMode consent prompt when Claude calls it from a skill or after hook
  context (D106); the bare `/rollcage` hub and the other bare core names (D114); whether UserPromptSubmit fires for
  a message queued mid-run, and whether a `/later` slash command can be blocked with no model turn (D115); whether
  a SessionStart output (`initialUserMessage`) exists and starts a turn after `/clear` (D116). Observed 2026-12-11: Claude's own EnterPlanMode call from auto mode
  switched with no consent prompt; check the other modes and whether a hook can switch alone (D106); whether
  ExitPlanMode can be accepted with no human in `-p`, bypassPermissions or auto mode (pre-mortem #6, D140)
- Map changes (D141): A3 and most of A4 settled from the docs (live confirm left). Add events UserPromptExpansion,
  PreSkillShellCommand, PostToolBatch, Interrupt, MessageDisplay, ConfigChange, DirectoryAdded, SubagentStop,
  StopFailure; a timed-out dialog (what a hook sees, D140); the plan-accept clear-context option; one transcript +
  `subagents/` folder (usage fields only). Status view (D177): how an Agent call links to its `agent_id`
  (meta.json `toolUseId`, SubagentStart order), and whether the UserPromptSubmit block can print the agent tree
  for `/rollcage:status` with no model turn
- Done when: fixtures saved under test/fixtures/hooks/<claude-code-version>/ with a note of the version
- Status (2026-12-11): the owner couldn't follow the self-serve checklist; it is rewritten as a guided run
  (D179, `spikes/guided/GUIDED-RUN.md`) with the 4 checks it lacked (unattended ExitPlanMode, Agent call → `agent_id`,
  `/rollcage:status` with no model turn, the plan-limit chip). The guided run covers S0.2, S0.3, S0.3b, S0.4, S0.7's
  live part and S0.8

### S0.3 — Managed-environment install  `[ ]`
- Goal: prove the `enabledPlugins` force-enable exemption for hooks and a managed `statusLine` under
  `allowManagedHooksOnly`, using a throwaway hello-world plugin. Map (D141): mostly settled by the docs, a short
  live confirm
- Done when: a hello-world hook and statusline run in a locked-down setup; documented as an ADR

### S0.3b — Live dev loop spike (D39)  `[ ]`
- Goal: whether `--plugin-dir` hooks run under `allowManagedHooksOnly`; plugin reload behaviour for skills,
  agents and output style; timing of the launcher plus a channel switch (latency added per hook); map (D141): a
  local `directory` marketplace as a channel candidate (loads in place, no version bump); how a user pins a
  previous release tag (D167)
- Done when: findings recorded and ADR 0011 updated

### S0.4 — Statusline rendering  `[ ]`
- Goal: 24-bit gradient, Unicode glyphs, refresh behaviour, narrow-terminal truncation in common terminals;
  composing an existing user statusline (timeout, error, multi-line) and `statusline.hide` (D37); the D42 message
  style (gradient tag, verb colours) on dark and light themes; whether the statusline can refresh on a background
  event or only on the next message (D48 result chips); whether it refreshes fast enough for the tag shimmer (D109).
  Map (D141, D139): `version` documented, `refreshInterval` settles part of the refresh question; add the plan-limit
  chip and the mod band rendering (display on top of hooks)
- Done when: findings + a screenshot; fallback ladder confirmed; compose behaviour confirmed

### S0.5 — Revert check in the sandbox  `[x]`
- Goal: run "new tests against the pre-change source" in a sandboxed scratch copy, stack-neutral (owner,
  2026-12-11: any language and stack, no lock-in): the mechanism copies files and runs the project's own test
  command as an opaque string; shown on every stack installed here (Node/TS, Python, shell-only)
- Done when: time + disk cost measured on a small and a medium repo; the approach is chosen (full copy, hardlinks,
  or per-file overlay)
- Finding (2026-12-11): stack-neutral, proven on Node/TS, Python and shell. A full copy outside the project
  (no `.git`, timestamps kept), reverted files written fresh with a future mtime, a control run that must pass
  first, and a scan for the absolute root path. Hardlinks write through and symlink overlays give wrong answers.
  Measured 0.4 s / 162 MB to 1.5 s / 575 MB (warm). Details in `spikes/S0.5/FINDING.md`

### S0.6 — Worktree lanes without agent git  `[x]`
- Goal: worktree-isolated subagents in a git-denied environment; what the human must run to integrate
- Done when: finding + the integrate flow sketched
- Finding (2026-12-11): in the sandbox, Claude Code's worktree isolation creates the worktree (from the last
  commit, no untracked or ignored files) and then refuses to run the agent; the leftover is locked (`remove -f -f`).
  Lanes must detect failed isolation and fall back to serial. The integrate flow is in `spikes/S0.6/FINDING.md`;
  an unsandboxed live run is on the owner checklist

### S0.7 — Latency, advisory mode, evals  `[ ]`
- Goal: hook latency p95 (< 80 ms target); advisory mode when Node is missing; the `claude plugin eval` workflow
  and a first `claude -p --plugin-dir .` scenario run (D77); Rollcage's token overhead per source (D50) on a
  scripted step. (Name check done early: D69, ADR 0015.) Map (D139, D141): eval mechanics settled by the docs;
  latency is met without mods: `if` filters, narrow matchers, the exec form, a V8 snapshot, Node starts counted per
  tool call; `claude plugin details` measures the always-on overhead offline
- Done when: four findings recorded; the §10.1 cost estimate replaced with measured numbers

### S0.8 — Local backend spike (D70)  `[ ]`
- Goal: a Claude Code session pointed at a local Anthropic-compatible endpoint: do hooks fire unchanged (same
  inputs as the S0.2 fixtures)? How does a small local model do on one scripted `routine` step (time, retries,
  gate passes)? Can the runner read lock files, processes and battery state without running commands (D71)? Map
  (D141): unknown models lack the Task tools and the web-fetch subagent; check local transcripts carry
  `message.usage` and no `rate_limits`
- Done when: findings recorded and ADR 0016 confirmed or revised; if hooks don't fire, local lanes are re-planned
  before S1

## Rollcage end-to-end design pass (D135–D138)  `[x]`
Planning, in plan mode, after S0.0 and before the live spikes. Run the D135 checklist on Rollcage's own DESIGN
with the capability map as input, layer by layer (D137); walk every journey (install → setup → plan → step →
retro → update → remove, plus lanes and incident mode, D136); turn §13 into `E<n>` ids with decided behaviour; a
pre-mortem. Done when: every area closed or `n/a, why`, the open questions listed for interview rounds.
The production-grade points below (owner, 2026-12-11) are inputs to areas 7–9 and 12; settle which become
decisions. Lanes safety: (1) overlapping `Touches:` between lanes, (2) shared resources (ports, test databases,
caches, `.env`), (3) re-test after integrate and merge order, (4) failure isolation and lane cleanup, (5) a wave
budget, concurrency cap and rate-limit backoff. Professional baseline: (6) threat model + `SECURITY.md`, (7) semver
and deprecation policy for the plugin and config, (8) reproducible bundle and tagged releases, (9) privacy page, (10)
accessibility (colour never the only signal), (11) Linux / macOS / WSL matrix, (12) failure drills (crashed hook,
corrupt state, full disk, two sessions, no Node).
(13) live usage tracking while agents run: moved into S0.0 (owner, 2026-12-11).
Inputs from the capability map's new items, by layer (D141): L3 parts: plugin root as a subfolder (no
`package.json`, lockfile, tests or spikes shipped), usage snapshot file written by the statusline run, lanes as
background sessions beside subagents, Agent SDK dev dependency only if needed (ask). L4 contracts/data: snapshot
staleness rule + contract test, init writes `plansDirectory` and `showClearContextOnPlanAccept`, D125's new home
for backups and the stub. L5: threat model (`--bare`, `--safe-mode`, `--disable-slash-commands` turn the plugin
off; floors hold while active, not tamper-proof; other mods), edge cases (limit hit mid-step, no transcripts,
`CLAUDE_CONFIG_DIR`, no `rate_limits`), hooks to use (PostToolBatch, SubagentStart context, Stop
`background_tasks` for D130, FileChanged, Bash `gitOperation`, ReportFindings, WorktreeCreate); never build on
TaskCreate, TaskCompleted or TodoWrite. L6: release checklist (`plugin tag --dry-run`, `validate`), privacy page
(transcripts read for usage fields only), footprint test (init never writes a managed-only key), `refreshInterval`
while agents run.
- Status (2026-12-11): part 1 done: the map's plan impact settled in an interview round (D139 mods on top of
  hooks, ADR 0019; D140 approval that waits + batches; D141 small amendments as written). Part 2 done: L1 problem, users,
  name, glossary (D142 solo developers first, Pro-sized defaults; D143 docs/GLOSSARY.md). Part 3 done: L2 journeys,
  J1–J20 and R1–R55 in docs/JOURNEYS.md (D144 journeys file, D145 small changes keep every gate, D146 pause).
  Part 4 done: L3 parts and boundaries (D147 write lanes as separate sessions, ADR 0020; D148 per-user usage
  snapshot; D149 Agent SDK only if S0.2 needs it; D150 parts table DESIGN §3.0, `Parts:` lines in JOURNEYS,
  R56–R57). Part 5 done: L4 contracts and data (D151 plan files in `.rollcage/plans/`; D152 retention; D153 lane
  state per worktree; D154 user data home; D155 contracts table DESIGN §3.8; D156 snapshot staleness; `Data:` lines
  and R58–R63 in JOURNEYS). Part 6 done: L5 edge cases, failures, security, targets (D158 only floors block when
  Rollcage breaks; D159 threat model, mistakes and planted text; D160 overhead ≤ 10% typical; D161 targets; D162
  failure drills, DESIGN §3.10; D163 lane safety; D164 accessibility and platforms; D165 privacy, local only;
  E1–E152 in JOURNEYS, §13 moved there; DESIGN §3.9–§3.11). Part 7 done: L6 lifecycle, testing, operations (D166
  versions and deprecation; D167 fix forward; D168 doctor output in bug reports; D169 release check; D170
  SECURITY and PRIVACY docs; D171 test traceability; R64–R66, E153–E155; DESIGN §3.12). Part 8 done: the
  pre-mortem, DESIGN §3.13 (21 causes: D172 step-end sweep, D173 scripted first-run checks, E156–E158, R67, one
  S0.2 check, accepted risks incl. scope past 5 weeks). Design-ready check: (a) 12 areas closed, (b) J1–J20
  walked with Parts and Data lines, (c) pre-mortem done; (d) `Covers:` waits for the step breakdown. No open
  questions left; next item: the agent and lane status view.
  After commit: the owner turns on GitHub private vulnerability reporting for the repo (D170). Done (2026-12-11).

## Agent and lane status view (owner, 2026-12-11, D157)  `[x]`
Planning, in plan mode, after the design pass and before the step breakdown. The owner wants each running agent's
status easy to reach, like Claude Code's running subagent list with token use underneath. Settle what is captured
per agent or lane (step, current tool and target, files touched, tokens, from hooks that see `agent_id` and lane
state, D153) and where it shows (a `/rollcage:status` tree, statusline chips, the optional mod, D139). Done when:
the decisions are recorded with R ids in JOURNEYS (J6, J7, J9, J10) and the contract rows added to DESIGN §3.8.
- Status (2026-12-11): done. The owner chose the full entry, all three views and the 5-minute quiet flag (D177,
  DESIGN §9.3). Recorded: R68–R72 in J6, J7, J9, J10; E159–E167; three DESIGN §3.8 rows (agent status,
  progress line, lane list), the §3.3 data row, the `agents.quietAfter` key, the `agents` chip; two S0.2 checks.
  The S0 spikes no longer wait (S0.0 and the design pass are done): next, the spike wave.

## Step breakdown — after the S0 spikes (D104)  `[ ]`
Planning, in plan mode, before any S1 code. Write every S1–S7 step in the §3.4 format (Goal, Tests first, Touches,
Depends, Lenses, Budget, Estimate, Done when) from the full plan: DESIGN, ADRs and the S0 findings. Hour estimates
and sprint totals, never dates (D53). Every step has `Covers:`; the design-ready check (D138) passes before
approval. Several sessions, one or two sprints each; approved per sprint. Estimate with
subagent lanes (D121) and compare the total against the 5-week baseline above; the difference is retro evidence.
MVP first (D174): each step tagged `Tier: mvp` or `Tier: later`; the MVP sprints come first and end with the
release check; later increments follow as needed. Planning misses counted (D176).

## Plan walkthrough with the owner (D180)  `[ ]`
- Goal: after the step breakdown and before S1, walk the owner through the whole plan, part by part; the last
  chance to catch things before code. Done when: every part walked, changes recorded, the owner approves

## S1 — Core runtime  `[ ]`
Build/bundle pipeline (stale-dist check in CI), dispatcher, layered config + JSON Schema, state store (atomic
writes, locks, per-worktree keys), Gate interface + decision merging, fail-safe wrapper, dormant mode, `doctor`.
Hook contract tests against the S0.2 fixtures. Tier 0 self-test lint (D77): frontmatter, links, brand leak,
core.md rule → gate/test map.

## S2 — Identity + visibility (dogfooding starts)  `[ ]`
Step 1 checks the real render against the signed-off mockups (D109–D113; terminal screenshot). Then: step card at
SessionStart, `/continue` and `/step` (Goal, Touches, Done when, last test result, files changed since step start,
5-hour and weekly usage left, so Claude sizes fan-out itself; D119, D121), statusline (gradient, chips, fallbacks,
"⟲ clear" chip), session banner, output style, usage ledger with source tagging (D50), `/rollcage:usage`. Rollcage goes live on its own
repo.
- Step: **dev channel live** (D39): launcher + channels + `/rollcage:promote dev|stable|rollback`; a product
  project runs `dev`, the Rollcage repo runs `stable`; channel chip and "build is live" notice.

## S3 — Workflow  `[ ]`
Rules modules, `/step` (D119), `/rollcage:setup` (profile interview), `/rollcage:init` (stack detection, templates, sandbox
check, adoption mode), PLAN.md parser, phase machine, approval (all four routes) + plan-mode gates, report skill,
`/rollcage:plan` design interview, context-hygiene prompts, `plan-checkbox` floor (D51),
`/rollcage:postmortem` skill + `postmortem` floor (D49); each gate with a test that it blocks. Approval routes:
ExitPlanMode, dialog, `/approve` (D119). Interview opens with problem, solution, name (D122). Feedback or side notes question in the plan skill (D90). `/rollcage:continue` (D106), retro + postmortem templates
and PLAN.md close-out (D108). `design-ready` gate, the 12-area DESIGN template, journey walk and pre-mortem
in the plan skill (D135–D138).

## S4 — TDD + test quality  `[ ]`
Stack adapters (Node/TS, Python, PHP first-class + generic), red-first, test-integrity, anti-loop, test smells,
revert check, `TestProvider` interface + mutation-tool providers. Test tiers (D79), `blast-radius` (D72) with
import graphs per adapter, contract tests for shared code (D73), `architecture` (D74), `comments` (D75),
`code-standards` (D76), no tests on prod + `prodSafe` (D78).

## S5 — Parallel + budget  `[ ]`
Agent roster, subagent brief + return contract (D121, §9.2), spike fan-out and owner checklist, lane planner,
worktree lanes, `/rollcage:integrate`, budget gates. Rework ratio from snapshots in reports, retros and README
stats (D123).

## S5b — Local lanes + overnight queue (D70, D71)  `[ ]`
`lanes.backends` (claude / local), `Kind: routine`, ledger by backend, overnight runner (window, deferWhile,
battery, skip + D48 notice), small-model wording pass on skills and messages, tier 1 scenario runner
(`test/scenarios/*.md`, D77) runnable overnight. Owner's machine: the timer is set up locally
(private, not in this repo).

## S6 — Hackability  `[ ]`
Events, extensions, mod → stage → promote, `rollcage.lock`, an example extension and a test-provider stub.

## S7 — Launch v0.1.0  `[ ]`
README per §12.1 (hero SVG, generated stats D102, demo GIF recorded per docs/DEMO.md, 30-second install), docs
(ARCHITECTURE, EXTENDING, CONFIG, SECURITY, CONTRIBUTING per D134, RENAME, CHANGELOG), CI matrix, marketplace release.
Release checklist: re-record the demo if the message form, the statusline or the install commands changed (D103).
The bug-report issue form generated from brand.json (D168); the release check run in full (D169, §3.12).
The homepage link in the README and the plugin manifests, from `brand.homepage` (D178).

## Risks
Moved to DESIGN §3.13, the pre-mortem (D138); its 5 rows are causes 7, 9, 11, 12 and 21.

## Progress log
- 2026-12-09 — Design interview rounds 1–7; D1–D35 decided; DESIGN.md, PLAN.md and ADRs written.
- 2026-12-09 — D36–D40 decided (respect user customizations, statusline composition, plan mode reminded +
  enforced, live dev channels, one sandboxed session per project); ADR 0010–0011; S0.3b spike added.
- 2026-12-10 — Gates walkthrough: D41–D45 (severity floors, `[rollcage]` message form + colours, red = assertion
  failure, file classes, `:mod` → `:customize`); DESIGN.md §4 rewritten with a severity column; ADR 0012.
- 2026-12-10 — D46 (lessons from building Rollcage feed its standards via the retro; docs/PRACTICES.md with five
  first candidates) and D47 proposed (Rollcage adapts to each user through the same approved loop).
- 2026-12-10 — D48: background results shown live in the statusline, else once at the next prompt, always in
  `/rollcage:status`; `done` / `failed` verbs added to D42; S0.2/S0.4 spikes extended.
- 2026-12-10 — D49–D51: project postmortem after the last sprint and live PLAN.md checkboxes, both severity
  floors (ADR 0012 amended); usage tagged by source with a `/rollcage:usage` overhead view; §10.1 cost estimate
  (~5% low, ~10–15% typical, ~25–30% heavy), to be measured in S0.7.
- 2026-12-10 — D52–D55: feedback pause between interview rounds, time estimates on every plan (overrun alerts
  opt-in), planning first, adoption audit checklist + critical-code rubric (DESIGN §6).
- 2026-12-10 — D56: plan status colours on screen (green / yellow / red), file markers unchanged.
- 2026-12-10 — Engineering standards: D57 (customization impact check: floors locked, per-standard accept),
  D58–D65 (static checks, deps, debug leftovers, step size, regression tests, review lenses, breaking changes,
  data safety), D66 (production hosts: incident mode only); §4.2–4.3; ADR 0012 amended; ADR 0013–0014.
- 2026-12-10 — D67 (interview: setup tour, preview, depth, "recommended for the rest", closing summary, only when
  it pays) and D68 (idea parking: `/rollcage:park`, ideas.md, retro review).
- 2026-12-10 — D38 amended (owner request): starting a PLAN.md planning item counts as planning intent; plan-mode
  reminder fires even on a short "start <item>". Adaptive learning (D47) interview started, round 1 not yet run.
- 2026-12-10 — Renamed to **Rollcage** (D69, ADR 0015) after a trademark check; D70–D80: local-model lanes and an
  overnight queue in v0.1 (ADR 0016, S0.8 spike, S5b), blast radius, reuse, adapters, comments, code standards,
  self-tests from markdown, no tests on prod, test tiers, positioning. D47 paused, resumes next.
- 2026-12-10 — D47 settled in three rounds: four signals, 3× over 2+ sessions, explicit statements offered at
  once and the rest at the retro, a 50-line profile, everything decays, project rules win. D81 + ADR 0017: a
  `learning-integrity` floor keeps learning away from enforcement. D52 amended: feedback is the first question of
  the next round (P19).
- 2026-12-10 — D82 (owner request): every plan lists its risky assumptions and proves them with spikes first;
  `spike-first` gate, `Assumption:` / `Finding:` fields, `spikes/` folder; a failed spike reopens planning. P20.
- 2026-12-10 — Session lessons: D83 interview resume, D84 plan reconciliation, D85 assumptions labelled, D86 one
  approval, D87 route ideas (D68 reversed), D88 sessions start in plan mode, D46 amended (the session is the
  blueprint; lessons in every step report). P21–P27; P14 reversed.
- 2026-12-10 — Conversational approval settled (D89): strong and weak phrases, clause-scoped negation, approve /
  unsure / none, echo checked at Stop, nothing pending → no window; 31 test cases in docs/APPROVAL-CASES.md. D90:
  one end-of-round "Feedback or side notes?" question replaces the separate feedback question (owner request).
  D88 amended: SessionStart checks the live permission mode. P28–P32.
- 2026-12-11 — Config schema v1, extension manifest v1, `TestProvider` signatures settled in three rounds (D91–D96,
  ADR 0018): committed project config pinned per machine, extensions run only when promoted and pinned (never run
  tests), every key tagged with its weaker direction, `gates.<id>` severities, two-phase provider runs, fixed
  extension timeouts. D97 (owner): one "anything on your mind?" question before every interview and step. Pre-S0
  item added for the statusline mockup (was only in §15). P33–P34.
- 2026-12-11 — Minimum Claude Code version + `doctor` checklist (D98–D100, DESIGN §3.6): minimum = oldest
  fixture-tested version, inactive and loud below it; newer versions verified live, then recorded; read-only
  `doctor` with 17 checks in 4 groups, quiet when clean. S0.2 also proves how a hook learns the version. P35.
- 2026-12-11 — README outline + demo script (D101–D103, §12.1, docs/DEMO.md): short landing page with details in
  docs/, generated "planning pays" stats, a real trimmed one-feature demo. D97 amended (owner): the opener asks
  about changes or considerations before or after the task. P36.
- 2026-12-11 — Gap found (owner): only S0 had steps. D104: build steps are written last, after the S0 spikes,
  from the full plan (better input, better output, now in DESIGN §1); the same order in /rollcage:plan. D105:
  workflow changes the owner asks for become Rollcage's defaults. P37.
- 2026-12-11 — Postmortem + retro template (D108, §4.4): 8 sections, retro half a page in docs/retros/,
  postmortem one page in docs/POSTMORTEM.md, analysis across sprints instead of repeats, PLAN.md close-out as the
  final action. Owner requests at the opener: /continue switches into plan mode instead of reminding (D106);
  opener options Continue · Exit, text in Other (D107). P38–P41.
- 2026-12-11 — Visual identity settled (D109–D113): the glyph was scrapped (owner) and the gradient `[rollcage]`
  tag is the only mark, with the state in its colour and words and a shimmer if S0.4 allows; everything Rollcage
  prompts starts with the tag; test chip shows pass/fail counts; banner; README hero B, tagline "Build it right,
  whoever you are.", social card. Next: the owner's three side notes (new Pre-S0 item). P42–P43.
- 2026-12-11 — Owner side notes settled (D114–D117): command-first (`/rollcage` hub, bare `/continue` `/status`
  `/plan` `/doctor` `/later`, typed phrases still work), later notes in one list with D87 ideas, `/continue` from
  any state (auto-resume after `/clear` only if S0.2 proves it clean), cleanup standard + `cleanup` gate (ADR 0012
  amended). S0.2 extended. Pre-S0 complete; next: S0.1. P44–P45.
- 2026-12-11 — S0.1 built: brand.json, package.json (private, no name, so no brand), tsconfig, vitest, MIT
  LICENSE, brand-leak scan (`scripts/brand-scan.mjs`; product files only, the design record allowlisted, ADR 0008
  amended), README rendered from `scripts/readme/template.md` (D101 mechanism) with a freshness test, "before code"
  count frozen at 119 decisions / 23 amended or reversed (`scripts/readme/before-code.json`), footprint scaffold
  with a fixture HOME. Dev deps (owner OK): vitest, typescript, @types/node; Node 22 from the system package manager. P46.
- 2026-12-11 — D118 (owner): the `[x]` lands in the step's own commit; post-commit human actions (push, publish)
  move to an `After commit:` line, confirmed by the next opener. S0.1 rewritten to match. P47.
- 2026-12-11 — Rule drift found (owner): a commit-format rule was missed because only the memory index loads and
  its line named the topic, not the rule. S0.1b added before S0.2 to fix it.
- 2026-12-11 — Owner side notes 2 (D119–D123): command-driven like planning (`/step`; approvals only by ExitPlanMode,
  dialog answers or `/approve`; the approval word, phrase list and APPROVAL-CASES.md removed), learning judged from
  the record at the retro (counters and timers dropped, integrity floor kept), spikes and steps as subagent briefs
  with an owner checklist (S0 spike wave is the reference run), problem → solution → name opens every interview,
  rework ratio measures planning. Claude's wishlist: step card + usage left (S2), decision index (S0.1b), brief
  contract (S5). Step breakdown (D104) will be estimated with lanes against the 5-week baseline. P49–P51.
- 2026-12-11 — S0.1b built: decision index docs/DECISIONS.md (one current rule per D-number, test fails on a
  missing or unmarked reversed one), commit-block rule in CLAUDE.md, memory split into one-rule files whose index
  lines state the rule, staged `/continue` opens the item's memory files, P48 (a summary states the rule, not the
  topic) and a D47 note (the profile loads whole).
- 2026-12-11 — Install and init (owner, before the spike wave): DESIGN §3.7 walks install → `/rollcage` (setup
  once per user, init per project) → teammate clone → update → remove, with a table of every file written. Init
  writes only `.rollcage/` and local settings, then goes into `/plan` or adoption (D124); human-only
  `/rollcage:remove` + a stable statusline stub (D125); updates only through Claude Code (D126); every plan covers
  the lifecycle (D127). D105 amended: Claude mirrors owner workflow changes without asking (rule in CLAUDE.md).
  P52, P53.
- 2026-12-11 — Drift fix (owner): the 16 session rules that lived only in memory moved into CLAUDE.md "How we
  work" (Open, Ask, Plan, Build, End), one line each with its D/P ref; `test/docs/claude-md.test.ts` checks every
  ref is recorded and caps CLAUDE.md at 120 lines; moved memory files deleted (one source). Mirrored as D128:
  Rollcage users' standards go in `.rollcage/rules.md`, always loaded, never only in auto memory. P54.
- 2026-12-11 — `/continue` switches on every item (owner): the planning-item test missed the S0 spike wave, so
  the session ran tools before entering plan mode. `/continue` now calls EnterPlanMode first whatever the item;
  build steps leave plan mode by approving the step's plan. Mirrored as D129 (amends D106), P55.
- 2026-12-11 — S0 spike wave, session 1 (D121): five background agents. Docs research, S0.5 and S0.6 have
  findings (S0.5 and S0.6 `[x]`); S0.7 has latency (Node startup misses p95 80 ms in the sandbox, only a snapshot
  passes) and advisory mode, with evals and overhead on the checklist; kits and `spikes/OWNER-CHECKLIST.md` built for
  S0.2, S0.3, S0.3b, S0.4, S0.8. Owner side notes: D130 (no git while agents run), D131 (local lanes show usage
  marked local), D132 (all build work in the background); production-grade review item added.
- 2026-12-11 — Capability map first (owner): S0.0 added; the live spikes wait on it (`[!]`). Mirrored as D133
  (amends D104), P58.
- 2026-12-11 — No-PRs maintainer stance (owner): README line + CONTRIBUTING.md; owner sets GitHub PRs to
  Collaborators only. Mirrored as D134, P59.
- 2026-12-11 — End-to-end design coverage (owner, before more spikes): a design closes only when 12 areas are
  answered (D135, lifecycle D127 is one), every journey is walked with its business-logic and general edge cases
  (D136), rounds go top-down in layers (D137), and a design-ready check with a pre-mortem and `Covers:` links runs
  before steps (D138). New order: S0.0 map → Rollcage design pass (takes in the production-grade review) → live
  spikes → step breakdown. P60–P62.
- 2026-12-11 — S0.0 capability map (D133): four background lanes (hooks + tools, settings + plugin parts, CLI +
  SDK + telemetry, disk + statusline + usage) merged into `docs/CAPABILITIES.md` with a format test. Biggest
  finds: approvals can happen with no human (hooks, dialog timeout, non-typed prompts), mods as an in-process
  alternative to hook processes, bare `/status` `/plan` `/doctor` taken by built-ins, floors need
  `onFailure: "block"`. Live usage: plan % and reset yes (statusline), per-agent tokens yes, per-agent plan % no.
- 2026-12-11 — Design pass part 1 (owner interview on the map's plan impact): D139 command hooks do every check,
  a mod only adds display and `/later` on top (ADR 0019); D140 approval waits for the human (no timeout ever
  approves, typed `/approve` only, plan hash, doctor warnings) and one approval may cover a batch run unattended;
  D141 the small amendments accepted as written. New items routed to the design-pass layers; spike goals updated.
- 2026-12-11 — Design pass part 2 (owner interview, layer 1): D142 v0.1 is for solo developers at any skill
  level, defaults sized for Pro limits; D143 docs/GLOSSARY.md drafted by Claude, reviewed by the owner in the
  plan. Problem (D80) and name (D69) assumed, not re-asked.
- 2026-12-11 — Design pass part 3 (owner interview, layer 2): docs/JOURNEYS.md walks 20 journeys with R1–R55
  (D144); D145 a small change is a one-step plan with every gate; D146 `/rollcage:pause` with the floors kept on.
- 2026-12-11 — Design pass part 4 (owner interview, layer 3): D147 parallel write lanes are separate sessions in
  human-made worktrees (ADR 0020); D148 per-user usage snapshot; D149 no Agent SDK unless S0.2 needs it; D150 parts
  and boundaries (DESIGN §3.0, `plugin/` subfolder), `Parts:` lines and R56–R57 in JOURNEYS.
- 2026-12-11 — Design pass part 5 (owner interview, layer 4): D151 plan files in .rollcage/plans/; D152 short-lived
  pre-edit copies, logs kept; D153 lane state per worktree, folded by integrate; D154 user data in
  <Claude config dir>/rollcage/; D155 contracts table (DESIGN §3.8); D156 snapshot staleness; Data: lines and
  R58–R63 in JOURNEYS. Owner side note settled after the step: an agent and lane status view item (new), and D157
  per-agent progress lines for our own background agents (mirrored, P63).
- 2026-12-11 — Design pass part 6 (layer 5): owner chose only the floors blocking when Rollcage breaks (D158), a
  threat model of mistakes and planted text (D159) and overhead ≤ 10% of a typical step (D160); assumed D161–D165
  (targets, failure drills, lane safety, accessibility and platforms, privacy). Every edge case is now an `E<n>`
  with its behaviour in JOURNEYS (E1–E152); `test/docs/journeys.test.ts` checks ids and behaviours.
- 2026-12-11 — Design pass part 7 (layer 6): owner chose deprecation warnings for at least one minor (D166), fixing
  a broken release forward with a pin path (D167) and pasted doctor output for bug reports (D168); assumed D169–D171
  (release check, docs/SECURITY.md + docs/PRIVACY.md, test traceability). Areas 10–12 closed; next the pre-mortem.
- 2026-12-11 — Design pass part 8 (pre-mortem): 21 causes in DESIGN §3.13; owner chose a step-end sweep for
  shell edits (D172), scripted first-run checks with no outside trial (D173), and accepted that the build may run
  past 5 weeks. E156–E158, R67, one S0.2 check added. Design-ready (a)–(c) pass; the design pass is done.
- 2026-12-11 — Owner direction (D174–D176): build MVP first (a good MVP: every floor, full security and
  standards), the rest as needed; risk sized to the project's stakes; mid-build questions and blockers counted as
  planning misses. Mirrored as P64–P66.
- 2026-12-11 — Agent and lane status view (D177): hooks record each agent's state, tokens, current tool and
  file, files changed and latest progress line; an `agents` chip, a `/rollcage:status` tree and a mod pane show
  it with no model tokens; amber `quiet` after 5 minutes, never stopped. R68–R72, E159–E167. S0 spikes unblocked.
- 2026-12-11 — Domain (D178): the owner registered getrollcage.dev; stored as brand.json `homepage` with a
  test; README and manifests link it from S7.
- 2026-12-12 — S0 spike wave, session 2: the owner's part is now a guided walkthrough in chat (D179, a product
  feature too, R73; refined live: Check N/total, labels per paste, questions on top, clear between checks).
  Checks 1–28 of 107 run (spikes/guided/GUIDED-RUN.md); the 4 missing checks added. Settled: Agent call to agent_id,
  no unattended plan approval (D140), the hook output channels (D42), one-shot lines (D48), queued prompts and
  blocked commands (D115), hook switch to plan mode (D88). Open: a blocked prompt always bounces back into the
  input box (D115/D177 design). D180: plan walkthrough before build.
