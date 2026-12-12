# Rollcage — Design

> Status: **approved design, pre-implementation** (planning session 2026-12-09).
> This file is the source of truth for *intent and architecture*. `docs/PLAN.md` is the source of truth for
> *execution*. Architecture-level decisions also have an ADR in `docs/adr/`.
> Open questions still to settle before Sprint 0 are listed at the end.

## 1. What Rollcage is

Rollcage is a markdown-first extension for [Claude Code](https://code.claude.com) that **enforces** good
engineering practice on any stack, in any language, in any project:

- an approval gate (nothing is built without a human-approved plan)
- planning in small sprints with checkable "done when" lines
- test-driven development, with tests that are proven to *discriminate* (they fail on the old code)
- honest reporting, safety and security habits, and docs that stay current
- visible usage and token-cost tracking, and budget-aware autonomous work
- a hackable core: events, gates, adapters and test providers that anyone (or Claude, through a reviewed
  promotion step) can extend

It is distributed as a Claude Code plugin from this GitHub repo. It is **unofficial and not affiliated with
Anthropic**.

### Why it exists (D80)
**Main goal: good engineering for developers of any skill level.** Rollcage makes the tool and the developer work
together: a more cooperative process, better code integrity, and tests that are worth having because they prove
something. That is a win for the developer, the people who use the code and the people who maintain it next.
**Second goal: a streamlined process** from idea to plan to verified step, with less to remember and less rework.
The README leads with both, in that order.

### Who it is for (D142)
v0.1 is for a **solo developer** on their own repo, beginner to senior. When the needs of a solo developer and a
team clash, the solo developer wins for now; teammates can each install it (D124), and team features come later.
Defaults fit the **Pro plan's** usage limits; on Max you raise them in config. Terms are explained in
[GLOSSARY.md](GLOSSARY.md).

### Journeys (D144)
Every path a user takes, from install to removal, is walked step by step in [JOURNEYS.md](JOURNEYS.md), with the
requirements (`R<n>`) each one creates. Build steps name them in `Covers:` (D138).

### Core principle

**Markdown advises, hooks enforce, scripts verify.**

| Layer | What | Why |
|---|---|---|
| Advise | rules, skills, agents, output style, templates (markdown) | lazy-loaded and cheap; Claude reads them when needed |
| Enforce | hook gates that return allow / ask / deny with a reason and a next step | deterministic; Claude can't talk its way past them |
| Verify | sandboxed commands Claude runs (tests, revert checks), observed by hooks | "it should work" is not a result |

**Better input, better output.** An AI writes better code from a better plan. Rollcage puts the effort up front: an
interview that settles the design, spikes that test risky assumptions, then build steps written from all of it.
Each step is small, has a test, and can be checked off.

Rollcage is **guardrails for a cooperating agent, not a security boundary.** Real containment comes from
Claude Code's sandbox and OS permissions. The README says this plainly.

### Why hooks and markdown, not an MCP server

An MCP server gives the model new tools and data. It cannot block or force anything, every tool definition costs
context tokens in every session, and it needs a running server. Rollcage's job (gates, state, approvals) is what
**hooks** do, and its guidance is what **skills and rules** do. MCP fits companion tools that *provide* capabilities,
for example a test-generation tool exposing "map this codebase" or "generate tests for X". A plugin can bundle such
a server later.

## 2. Decision log

Decisions marked ✅ were made by the project owner. "Proposed" ones stand unless challenged.
`docs/DECISIONS.md` holds each decision's current rule in one line; a change here updates that line in the same
step (a test checks every D-number is there).

| # | Decision | Status |
|---|---|---|
| D1 | Engine in **TypeScript**, bundled into one committed zero-dependency JS file; Node ≥ 20; tests with vitest | ✅ |
| D2 | Git policy setting `git: human-only \| read-only \| agent`. Rollcage never depends on Claude running git. Parallel lanes use Claude Code's worktree isolation; a human runs `/rollcage:integrate` | ✅ |
| D3 | Main surface is the **terminal** (statusline, banner). Editor/ACP surfaces get the in-chat identity (output style) **Amended 2026-12-11 (D141, capability map):** the output style ships with `force-for-plugin` off. | ✅ |
| D4 | **Managed environments** (where `allowManagedHooksOnly` is set) are supported: the admin force-enables the plugin in managed `enabledPlugins` (exempt from that setting per the docs) and sets a managed `statusLine` | ✅ |
| D5 | Distribution: Claude Code **plugin**, with this repo as its own **marketplace** **Amended 2026-12-11 (owner, chat):** the only install channel: `/plugin marketplace add <owner>/<repo>`, then `/plugin install <name>@<marketplace>` (names from brand.json, D35). No npm package (D18, D69) and no manual copy of the markdown: hooks need the plugin to wire them up, and updates and removal go through `/plugin` (D124–D126). The committed bundle (D1) lets the marketplace serve the repo as it is, with no build step on install. | ✅ |
| D6 | **No MCP server** in v1 | proposed |
| D7 | Defaults are **Pro-plan friendly**: 1 write lane + read-only helpers, per-step budgets, checkpoint stop at ~85% of the 5-hour window **Amended 2026-12-11 (D141, capability map):** checkpoint at 85% of `rate_limits.five_hour.used_percentage` from the statusline input, resume after `resets_at`; the weekly cap from `seven_day`; `autoContinueAtUsageLimit` (on by default) may resume only at a step boundary (D140); no `rate_limits` (API key, local, gateway) → per-step token budgets. | ✅ |
| D8 | Generic **TestProvider** interface: detect / map / generate / discriminate / report (all optional) so test-generation tools can plug in | ✅ |
| D9 | **Strict by default** (profiles: `coach` warn, `guided` ask, `strict` deny). Every block = why + exact next step + how a human overrides. `/rollcage:why` explains the last decision. Some gates have a severity floor (D41) | ✅ |
| D10 | Approval from the human only: ExitPlanMode acceptance, the approval word, conversational approval (D27) or question-dialog answers (D34). Recorded with a plan hash; scope changes invalidate it **Amended 2026-12-11 (D119):** exactly three routes: ExitPlanMode acceptance, question-dialog answers, `/approve`. **Amended 2026-12-11 (D140):** guards against approvals with no human: `/approve` counts only when typed, a timed-out or unanswered dialog never approves, the plan is hashed at approval; one approval may cover a batch of steps for unattended runs. | ✅ |
| D11 | License **MIT**, SPDX headers on source files | ✅ |
| D12 | Native Windows supported; no sandbox there, so the sandbox floor (D41) needs the explicit human opt-out (available on any platform without a working sandbox, D41); amber "no sandbox" chip; docs recommend WSL2 | ✅ |
| D13 | Templates: public `NOTES.md` (decisions, lessons, changelog) + optional private, gitignored `.rollcage/journal.md` (talking points, numbers, blog ideas) | ✅ |
| D14 | Build pace ~20 h/week on a Pro plan; plan around the weekly cap; dogfood budget features from Sprint 2 **Amended 2026-12-11 (D141, capability map):** the weekly cap is read live from the statusline's `rate_limits.seven_day`. | ✅ |
| D15 | Name `rollcage` (display "Rollcage"); "unofficial" notice; original artwork, never Anthropic's. *Amended by D69:* no Anthropic mark in the name, and no glyph that resembles one (the asterisk is dropped). *Amended by D109:* no glyph at all; the `[rollcage]` tag is the mark | ✅ |
| D16 | Rollcage's rules start from the author's public "AI-assisted coding system instructions" (v1.1) and are maintained separately from it | ✅ |
| D17 | Integrations for specific tools live in **those tools' repos** (e.g. `integrations/rollcage`); Rollcage only knows the generic interfaces | ✅ |
| D18 | **Markdown-first, one engine**: the only code is one bundled engine file (hooks + statusline). No npm package, no MCP, no CLI, no network. Without Node → *advisory mode* (markdown still loads; the first message says enforcement is off and why) **Amended 2026-12-11 (D141, capability map):** the advisory shim stays the hook command and exits 0 itself when Node is missing, so `onFailure: "block"` on floors never locks the session. **Amended 2026-12-11 (D139):** an optional mod entry in the same bundle adds display only. | ✅ |
| D19 | Human-only actions are **slash commands** with model invocation disabled, confirmed by the UserPromptSubmit hook. No terminal CLI **Amended 2026-12-11 (D141, capability map):** confirmed on UserPromptExpansion (typed commands only) plus a PreToolUse `Skill` deny; PreSkillShellCommand `invoked_by` is a second signal. | ✅ |
| D20 | First-class stack adapters: **Node/TS, Python, PHP**. Every other language uses the generic adapter (test-file heuristics + a test command asked once + exit code). TDD enforced everywhere unless opted out | ✅ |
| D21 | Public GitHub repo early (Sprint 0); no package-registry name claim | ✅ |
| D22 | Statusline shows model + effort and branch/lane (read from files, never by running git); the wordmark anchors one visual system **Amended 2026-12-11 (D141, capability map):** model, effort and lane come from the statusline input. | ✅ |
| D23 | Core rules injected at SessionStart (initialized projects only); details in skills; `/rollcage:init --materialize` copies rules into `.claude/rules/` | ✅ |
| D24 | **Adoption mode** for existing projects (§6) | ✅ |
| D25 | Overrides apply **once** by default; `--step` / `--project` optional; a reason is required; every override appears in the sprint report | ✅ |
| D26 | `git: agent` → Claude commits after the human approves the step (never pushes). `human-only` → ready-to-paste commit block | ✅ |
| D27 | Approval word default `APPROVED` (also `GO`, `BUILD`; configurable): counts as the first word or alone on a line, uppercase, never inside pasted content. **Conversational approval** uses two keys (§5.3). Conversational approval details: D89 | reversed by D119 |
| D28 | `/rollcage:setup` asks experience level and explanation style. Plain-English notes for every test are always on **Amended 2026-12-11 (D141, capability map):** per-user setup answers may be plugin `userConfig` options. | ✅ |
| D29 | Rollcage is developed **dogfooding** itself from Sprint 2 (its own gates enforce its own rules on this repo) | ✅ |
| D30 | README: developers first, reviewers/employers impressed; honest about limits | ✅ |
| D31 | The **design interview** (§7) is Rollcage's standard planning flow: `/rollcage:plan` | ✅ |
| D32 | **Context hygiene**: Rollcage tells the user when to `/clear` (after plan approval, at step/sprint ends, when context > ~60%); state lives on disk, and SessionStart re-injects "where we are". `/clear` at step end is **enforced in every profile**: the next step can't start until it has run (D41). **Amended 2026-12-11 (D116):** `/continue` resumes in place mid-step and asks for `/clear` only at a step boundary. | ✅ |
| D33 | **Auto mode** is the expected building mode. Gates run in every mode; deny beats auto-approval; planning still requires plan mode | ✅ |
| D34 | Answers given in Claude Code's question dialogs count as human input for approvals **Amended 2026-12-11 (D119):** one of the three approval routes. **Amended 2026-12-11 (D140):** a dialog answered by timeout or left unanswered (`afkTimeoutMs`, `annotations.unanswered`) is not a human answer: it never approves and is asked again. | ✅ |
| D35 | **Rename-ready**: the name lives only in `brand.json`; generated everywhere else; a test fails on stray brand strings; `legacyNames` migration; `docs/RENAME.md` runbook. *Amended 2026-12-11 (S0.1, owner):* the scan covers product files; the design record (docs/, NOTES.md, CLAUDE.md) is allowlisted (ADR 0008) **Amended 2026-12-11 (D141, capability map):** plugin.json and marketplace.json are generated from brand.json. | ✅ |
| D36 | **Respect user customizations** (§3.5): Rollcage writes only the Claude Code settings keys it needs, `~/.claude/rollcage/` and `.rollcage/`. It never touches shell rc files, `PS1`/`PROMPT_COMMAND`, terminal config, git config, env exports, `LS_COLORS`, fonts or `theme`. Existing values (statusLine, spinnerVerbs, outputStyle, sandbox) are merged or composed, never overwritten without an opt-in; every write shows a diff and keeps a backup; uninstall restores byte for byte **Amended 2026-12-11 (D125):** the restore runs in `/rollcage:remove` **Amended 2026-12-11 (D141, capability map):** the output style ships with `force-for-plugin` off. | ✅ |
| D37 | **Statusline composition**: an existing user or managed statusLine is composed with Rollcage's, not replaced (§3.5). Branch chip on by default; `statusline.hide: ["branch"]` (or any chip id) hides it, e.g. when the shell prompt already shows git **Amended 2026-12-11 (D139):** a mod may also draw this on top; without mods it works the same through the hooks and statusline. | ✅ |
| D38 | **Plan mode for planning, reminded and enforced.** *Remind:* UserPromptSubmit spots planning intent (`/rollcage:plan`, "let's plan / design …", a change to a recorded decision, phase `planning`, or a request to start a PLAN.md item whose work is planning, such as an interview or design item: "start <item>" counts) while `permission_mode` ≠ `plan` → "this is planning: switch to plan mode (Shift+Tab)" before any work; the plan skill calls EnterPlanMode first. *Enforce* by profile (coach warn / guided ask / strict deny, D9): outside plan mode, writes during `planning`, edits to `docs/DESIGN.md`, `docs/PLAN.md` or `docs/adr/` that aren't part of the approved step, and Bash commands that write those files. The plan file is always writable. **Amended 2026-12-11 (D106):** the reminder is a switch: Claude calls EnterPlanMode (one click) **Amended 2026-12-11 (D119):** no intent detection from wording; plan mode is reached through `/plan`, `/continue` on a planning item, phase `planning` and the D88 default. | ✅ |
| D39 | **Live dev loop** (§8.4): Rollcage can be developed in one window while another project uses it. Updates reach the using window through **one-step human-promoted channels** (`release` / `stable` / `dev`), never auto-live, because Claude must not change another Claude's guardrails unreviewed. The window developing Rollcage runs last-known-good (`stable`), so a broken dev build can't lock out its own fix | ✅ |
| D40 | **One sandboxed session per project.** Rollcage recommends starting Claude in the project's own folder, sandboxed to it, one window per project. At SessionStart the sandbox gate also checks that the working directory is the project root and that extra directories (`/add-dir`, `--add-dir`) don't reach into another project, and says how to open a separate session there instead. Both are part of the sandbox **severity floor** (D41): no step starts in any profile until resolved or overridden once (D25). `/add-dir` to a folder that isn't a project only gets a notice. Pairs with D39: windows share only human-promoted channel builds **Amended 2026-12-11 (D141, capability map):** DirectoryAdded can't block, so `/add-dir` into another project is detected and reported at once, not prevented. | ✅ |
| D41 | **Severity floors** (ADR 0012): some gates deny in every profile, whatever coach/guided/strict says: `secrets`, `self-protect`, `sandbox` (no sandbox, cwd ≠ project root, `/add-dir` into another project), `budget` at 100% and `context` at step end. `test-integrity` is at least *ask*. Floor bypasses are narrow: secrets once per match; self-protect never (only `/rollcage:customize` + promote); budget by a human-approved new budget; no sandbox by an **explicit human opt-out** on any platform (no reason needed, risks shown and confirmed, recorded, amber chip stays, listed in every sprint report) **Amended 2026-12-11 (D141, capability map):** floor hooks run with `onFailure: "block"` (a crash or timeout otherwise lets the call through); matchers include PowerShell, Monitor and NotebookEdit, plus a PreSkillShellCommand copy; searches arrive as Bash (Glob/Grep off on Linux/macOS); `@`-mentioned files skip Read hooks, so init writes Read deny rules; init writes deny rules as a second layer; ConfigChange blocks reloads of tampered settings; a stale usage snapshot means ask, not deny. | ✅ |
| D42 | **Message form**: every Rollcage message starts with the brand tag `[rollcage]` (generated from `brand.json`, D35) and one verb: **blocked** / **needs your OK** / **warning** / **notice**, plus **done** / **failed** for background results (D48). A block is three lines: `<verb> · <gate>: <what>`, `→ Next: <exact step>`, `→ Override (human): …` (floor gates: `→ Human route: …`). Styled for the human in the §12 system: gradient tag, dim brackets, verb colour (blocked red, needs your OK violet, warning amber, notice grey), bold gate id, blue arrows, green commands, same fallback ladder. Claude always receives the plain text, never escape codes. `/rollcage:why` gives the long form, adapted to the D28 experience level. No emoji | ✅ |
| D43 | **Red means the right failure**: the observed failing run for `tdd-red-first` must fail on an assertion, or on a missing new symbol. Syntax errors, import errors of existing modules and setup crashes don't count | ✅ |
| D44 | **File classes** (source / test / exempt) come from each stack adapter's default patterns, overridden by config globs (`files.source`, `files.test`, `files.exempt`). Files nothing matches count as **source** | ✅ |
| D45 | `/rollcage:mod` renamed **`/rollcage:customize`** (clearer; "update" would read as updating the plugin version) | ✅ |
| D46 | **Building Rollcage feeds its standards** (§11.1): a lesson that might generalize gets a `→ practice candidate:` line in NOTES.md and an entry in `docs/PRACTICES.md`; every sprint retro reviews the candidates; promoting one is an approved decision that lands in the rules, a skill or a gate (tested where checkable). Universal practice becomes a default; the author's personal taste becomes config or a setup answer, never a default for everyone. **Amended 2026-12-10, the working session is the blueprint:** how the owner and Claude work together is as much the design of Rollcage as the documents. Claude learns continuously, not only when asked or at the retro: every step report (and every design round's closing summary) has a short "What we learned working together" part: practice candidates seen this step, each with its evidence, ending in the "Any feedback?" line. The owner promotes one at once or leaves it for the retro. For Rollcage users the same part shows the D47 signals noticed this step ("noticed: …"), so learning is visible as it happens; nothing applies without approval (D47, D81) **Amended 2026-12-11 (D105):** workflow changes the owner asks for become Rollcage defaults at once; observed lessons stay candidates. | ✅ |
| D47 | **Rollcage adapts to each user the same way** (§11.2): four signals (explicit statements, repeated corrections, repeated choices, free-text interview answers that change the recommendation) are kept as candidates with short evidence. An explicit statement is offered at once in one line; an implicit signal becomes a proposal after 3 occurrences over 2+ sessions, shown at the retro one block per proposal. Approved preferences go to `~/.claude/rollcage/profile.md` (fixed sections, 50-line cap) or project rules; project rules win, noted once per session. Everything decays: candidates after 30 days without a new signal; a preference that shaped nothing for 90 days, or that the user went against 3 times, is proposed for removal. Never weakens enforcement (D81) **Amended 2026-12-11 (D120):** no keyword signals, counters, candidate store or decay timers; Claude proposes from the record at step reports and retros. | ✅ |
| D48 | **Background results** (§4.1): anything Rollcage runs or watches that finishes in the background is shown where the user already looks: a live statusline chip first; without one, a one-shot line at the next prompt or tool call (then cleared); always kept in `/rollcage:status` and the step report. Adds two verbs to D42, **done** (green) and **failed** (red), for background results only. Failures and warnings always show; successes are batched; each result shows once. Failures also reach Claude as plain text **Amended 2026-12-11 (D139):** a mod may also draw this on top; without mods it works the same through the hooks and statusline. | ✅ |
| D49 | **Project postmortem, enforced on every project** (§4): after the last sprint's retro is approved, the project can't be marked complete, and no new sprint can start, until `/rollcage:postmortem` has produced a postmortem and the human has approved it. Content: what went well or badly across all sprints, decisions that held or were reversed, estimate vs actual per sprint, practice candidates harvested (feeds D47), and the full usage summary from `/rollcage:usage` (D50). **Floor** (ADR 0012); no bypass: it may be short, but it must exist. **Template (D108, §4.4):** 8 sections, about 1 page, `docs/POSTMORTEM.md`; PLAN.md close-out is the final action | ✅ |
| D50 | **Usage by source** (§10, §10.1): the ledger tags tokens by source: `work`, and Rollcage's own overhead as `rules`, `hook-context`, `skills`, `gate-rework`, `reports`. `/rollcage:usage`, every retro and the postmortem show the overhead as tokens and % of total, cached vs uncached. Documented fields only, attribution approximate, local only (no telemetry) **Amended 2026-12-11 (D141, capability map):** sources are the main and `subagents/` transcripts, `message.usage` only, deduped by `message.id` (records repeat it), appended as it goes because transcripts are swept after 30 days. | ✅ |
| D51 | **PLAN.md checkboxes kept live, enforced on every project** (§4): entering a step sets its marker to `[~]`; the step can't be reported done, and the next step can't start, until its marker is `[x]` (or `[!]` with the reason) and the sprint header agrees. The engine checks that PLAN.md and the step state agree (PLAN.md parser, S3). **Floor** (ADR 0012); bypass: one human override with a reason. The NOTES.md part of the `docs` gate keeps the D9 ladder | ✅ |
| D52 | **Feedback between interview rounds** (§7): the first question of each next round is "Any feedback on round n?", with a one-line summary of that round's answers; after the last round it comes with the closing summary. Feedback is recorded like an answer; conflicts are surfaced. (Amended 2026-12-10, owner feedback: was a separate plain-text stop.) **Amended again 2026-12-10 (D90):** the separate feedback question is gone; feedback comes through the end-of-round "Feedback or side notes?" question | ✅ |
| D53 | **Time estimates on every plan, never dates** (§3.4, §10): every step has `Estimate: N h`; every sprint header shows the sum. Actual active time is always recorded (session timestamps, idle gaps > 15 min removed) and shown against the estimate in step reports, retros and the postmortem. **Overrun alerts are opt-in** (`time.alerts: true`, default off): notice at 100%, ask at 150% (re-estimate, split or carry on). Time never blocks on its own | ✅ |
| D54 | **Planning first** (§7): all planning happens before development. A plan can't be approved while open questions remain. No interview rounds during development: a non-blocking question is parked in the step report and settled at the sprint retro; a blocking one marks the step `[!]` and stops. The first interview round asks what the user already knows they'll want later | ✅ |
| D55 | **Adoption audit checklist** (§6.1–6.2): fixed checklist; risk rubric for critical untested code, confirmed by the human; static test map + existing coverage; critical first, then checklist order; audit cost estimated, then asked; adopt-as-is keeps criticals visible; closed items re-checked at the Sprint 0 retro | ✅ |
| D56 | **Plan status colours** (§3.4, §12): PLAN.md keeps the text markers `[ ] [~] [x] [!]`. Wherever Rollcage shows plan status (statusline, `/rollcage:status`, step and sprint reports), it colours them: **green** `[x]` done · **yellow** `[~]` in progress, or needs attention (waiting on a human OK; over its estimate only when `time.alerts` is on) · **red** `[!]` blocked, or critical (e.g. open adoption criticals) · **grey** `[ ]` not started. Uses the §12 fallback ladder: with no colour, the plain marker | ✅ |
| D57 | **Standards-impact check on customization** (§8.3, ADR 0014): every staged `/rollcage:customize` change is compared with the core standards (gate severities, exemptions, file classes, enforcement config keys, extensions that change gate decisions, removed core rules). A change that weakens a **floor is refused**. Any other weakening is listed and must be **confirmed by name with a reason** (`/rollcage:promote --accept <gate> "reason"` or the question dialog); the plain promote doesn't cover it. **Bulk accept** (one umbrella reason for many weakenings) exists but isn't recommended. Accepted weakenings show in `/rollcage:status` and every sprint report until reverted | ✅ |
| D58 | **Static checks** (§4): `static-checks` gate at step end. Needs a clean lint + typecheck run (adapter commands, run by Claude in the sandbox, ADR 0004) seen after the last edit. Only new problems count, against a recorded baseline. No tools found → notice suggesting a step to add them. Ladder | ✅ |
| D59 | **New dependencies** (§4): `deps` gate, **ask floor**. A package not listed in the step's `Deps:` field needs the human's OK, shown with name, version, licence (from the lockfile), dev or runtime, and Claude's one-line reason | ✅ |
| D60 | **Debug leftovers** (§4): `debug-leftovers` gate at step end, on lines added in this step only, using adapter patterns (console.log, print, debugger, var_dump, dd, breakpoint(), TODO/FIXME…). Allowed: `debug.allow` globs or patterns, an inline `keep: <reason>` comment, or a TODO also recorded in NOTES.md or the plan. Ladder | ✅ |
| D61 | **Step size** (§3.4, §4): at plan approval, a step over 4 h or over 8 `Touches:` paths gets a "split?" warning. At step end, more than 400 changed lines (tests and generated files excluded, measured from snapshots, not git) needs an OK to accept or split. Thresholds in config. Ladder | ✅ |
| D62 | **Regression tests for bugs** (§4): a `Kind: fix` step, or a bug found mid-step, needs a repro test that fails on the symptom (D43) before the fix and passes after. It names the bug, and test-integrity protects it from then on. Exempt only by human override with a reason (e.g. a bug that can't be tested). Ladder | ✅ |
| D63 | **Review lenses** (§4.2): core lenses always, triggered lenses by what the step touches; each step's `Lenses:` line says how each is covered. The read-only reviewer checks the diff at step end; on Pro it runs only when a lens is triggered or the diff is over half the step-size limit, otherwise Claude self-reviews against a checklist (`review.mode: auto \| always \| self`). Findings block `[x]` until fixed or accepted with a reason. Ladder | ✅ |
| D64 | **Breaking changes** (§4): `breaking` gate, **ask floor**. The adapter compares the public surface of changed files with the snapshot (exports, signatures, CLI flags, routes, config keys, file formats; plus the `files.public` glob, the generic adapter's only source). A break not declared in `Breaking:` needs an OK; any break needs a CHANGELOG entry with a migration note before `[x]` | ✅ |
| D65 | **Data safety** (§4): `data-safety` gate. Destructive data commands (DROP/TRUNCATE, DELETE without WHERE, rm of data dirs, db reset/drop scripts) are an **ask floor**. A command or test config aimed at a host or URL in `data.production` is a **deny floor** (one-time override per command). A migration needs a down/rollback, or an "irreversible because …" note plus a backup step in the plan. Tests use fixtures or a throwaway database | ✅ |
| D66 | **Production hosts: incident mode only** (§4.3, ADR 0013): `prod-host` **floor**. Prod is detected from local signals only (D18): certain = `production.hosts` hostname match, admin marker file, managed-settings flag; uncertain = `*_ENV=production` → asked once per machine, answer remembered. On a prod host there's no planning or building; only the human-only `/rollcage:incident "reason"` starts work: read-only by default, every state-changing write or command asks (even in auto mode), everything logged to `.rollcage/incidents/<date>.md`. Fixes go back as `fix` steps on a dev machine. Red `PROD` chip all session | ✅ |
| D67 | **The interview is expected and worth it** (§7): setup gives a one-screen tour of the workflow and why planning comes first; every `/rollcage:plan` opens with a preview (rounds, questions, minutes, tokens, what it will ask about) and shows "Round n of ~N". Depth is suggested from the work's size (quick / standard / thorough) and can be changed. Every round offers "use the recommended answers for the rest" (recorded as defaults, reviewed at the first retro). Questions the repo, config or profile already answers are skipped and shown as "assumed: …". The interview ends with a summary: decisions, risks caught early, assumptions to watch; retros and the postmortem compare outcomes with it. A full interview runs only for a new project, a multi-step feature, a change to a recorded decision or adoption; a small change gets a one-step plan with stated assumptions and approval; Rollcage says which case it chose and why | ✅ |
| D68 | **Idea parking** (§7): `/rollcage:park "idea"` at any time, and Rollcage offers to park a message that's off-topic for the active step. One-line confirmation, the step carries on. Ideas go to `.rollcage/ideas.md` with a count chip in the statusline; every retro reviews them: plan, keep or drop. Nothing is lost and nothing derails a step | reversed by D87 |
| D69 | **Name: Rollcage** (ADR 0015): `rollcage`, `/rollcage:*`, `.rollcage/`, `[rollcage]`. The earlier name used Anthropic's mark, which their trademark guidelines and Agent SDK branding rules don't allow. Checked against existing Claude Code plugins before choosing (P17). Not published on npm. Glyph chosen with the hero SVG (§12). *Amended by D109:* no glyph; the gradient `[rollcage]` tag is the only mark | ✅ |
| D70 | **Local-model lanes in v0.1** (§9.1, ADR 0016): a lane is always a Claude Code session (`claude -p` in a worktree) with a configurable model endpoint, `lanes.backends`: `claude` (default) or `local` (an Anthropic-compatible endpoint). Every hook and gate still applies; a model running outside Claude Code is never used. Only steps tagged `Kind: routine` may go to a local backend; results wait for the human `/rollcage:integrate` (D2). Skills and messages work for small models; nothing assumes a Claude model; the ledger records the backend (local = no tokens billed, time only) | ✅ |
| D71 | **Overnight queue** (§9.1): runs approved `routine` steps and self-test scenarios on a local backend only, never a Claude one. Never conflicts with the machine's other nightly jobs: an `overnight.window`; defer, then skip, while a listed lock file or process is present (`overnight.deferWhile`, checked only, never runs a command) or on battery. A skipped or failed run shows once at the next session (D48). Scheduling is the user's own (a timer they install); setup prints an example | ✅ |
| D72 | **Blast radius** (§4): `blast-radius` gate. Editing code that is used from outside the step's `Touches:` → warn / ask / deny by profile, naming the dependents. Whatever the profile, the dependents' tests run before the step can be `[x]`. Dependents come from the stack adapter's import graph, a regex import scan in the generic adapter, and the full suite as the last resort | ✅ |
| D73 | **Reuse without knock-on effects** (§4): DRY applies to the same knowledge only; code that looks alike but changes for different reasons stays separate (rules + review lens). Shared code (used from two or more areas) needs contract tests; a change that alters them counts as a breaking change (D64) | ✅ |
| D74 | **Ports and adapters** (§4): I/O (database, network, files, clock, third-party APIs) sits behind interfaces in declared adapter folders (`architecture.adapters`); the core never imports an adapter. `architecture` gate checks imports once the folders are declared (setup and the adoption audit propose them from the stack); advice only until then. Severity by profile | ✅ |
| D75 | **Comments: why, not what** (§4, §4.2): `comments` gate on lines added in the step flags restating the code, AI narration ("Here we…", "Now updated to…"), changelog comments and commented-out code (adapter patterns, profile severity, `keep: <reason>` exempts). The `readability` core lens asks for missing "why" comments on non-obvious code. Expected: public API docs, non-obvious decisions, workarounds with a link, units and invariants | ✅ |
| D76 | **Code standards** (§4): `code-standards` gate on new code, profile severity, adapter patterns plus the review lens: **error handling** (no swallowed errors, validate input and fail loudly at boundaries) · **deterministic tests** (no sleeps, no real network, fake clock, seeded randomness) · **config and secrets** (config from env or files, no secrets or personal data in logs, no unexplained magic numbers) · **hygiene and layout** (no dead code, the stack's one formatter, files placed per the layout declared in ARCHITECTURE.md → notice otherwise) | ✅ |
| D77 | **Testing Rollcage without installing it** (§14): tier 0, free markdown lint on every change (frontmatter, links, brand leak, every rule in core.md maps to a gate or test, section/D-/P-number references resolve); tier 1, plain-English scenario files `test/scenarios/*.md` (given / when / then) run with `claude -p --plugin-dir .` on a temp copy of a fixture project, asserting on hook decisions (not the model's prose), N runs each, transcripts kept for spot-checks. Full set overnight on the local backend (D71); once on Claude before each release, started by the human **Amended 2026-12-11 (D141, capability map):** tier 0 `claude plugin validate --strict --json` (offline); tier 1 `claude -p --plugin-dir . --output-format stream-json --verbose --include-hook-events`, never `--bare` (it skips plugin hooks); tier 2 `claude plugin eval`, run by the owner (uses the plan). | ✅ |
| D78 | **No tests on prod** (§4.3, ADR 0012/0013 amended): on a production host, test commands are denied in every profile, incident mode included. Extensions load there only if their manifest says `prodSafe: true` (default false), so test tools such as jackstand never run on prod | ✅ |
| D79 | **Test tiers during a step** (§4): while working, Claude runs the critical tests (`tests.critical`) plus the tests of the touched and dependent areas (adapter maps area → tests); the full suite runs before a step can be `[x]` | ✅ |
| D80 | **Positioning** (§1): main goal, good engineering for developers of any skill level (cooperative tool and process, code integrity, tests worth having); second goal, a streamlined process. README leads with both | ✅ |
| D81 | **Learning never weakens integrity** (§11.2, ADR 0017): only allowlisted areas can be learned (explanations, tone, message density, workflow habits such as interview depth or report length). A signal about gates, tests, approvals, standards or severity is never proposed; one line points to `/rollcage:customize`, where D57 and the floors apply. The `learning-integrity` **floor** rejects any profile or learned-rule line outside the allowlist, hand-written ones included | ✅ |
| D82 | **Spikes first, for every risky assumption** (§7, §3.4): every plan, quick and one-step plans included, lists its risky assumptions (unverified tool or platform behaviour, performance, external APIs, anything outside the project's control). Each becomes a `Kind: spike` step at the start of the plan with `Assumption:` and `Done when`, ending with a `Finding:` and an ADR if the design changes; none → the plan says `No spikes: <why>`. Build steps that rely on one list it in `Depends:` (`spike-first` gate). A disproved assumption sets its dependents `[!]` and reopens planning in plan mode (D38) for the affected part. Spike code lives in `spikes/<id>/`, test-first exempt, never imported | ✅ |
| D83 | **Interview resume** (§7): the plan file always holds the interview status (round n of ~N, answers so far, open questions, assumptions). A session that finds a paused interview, or "continue", opens with a short "where we were" recap from the plan file, PLAN.md and NOTES.md, then runs the next round | ✅ |
| D84 | **Plan reconciliation at step end** (§4 `report`): the step report lists every item of the approved plan as done or skipped with a reason, including actions outside the repo (memory, staged files, settings). A skipped item blocks `[x]` until the human accepts it | ✅ |
| D85 | **Unasked assumptions are labelled** (§7): a decision Claude fills in without asking is marked "Assumed, not asked" in the decision log and listed at the next retro, like D67's recommended-for-the-rest defaults | ✅ |
| D86 | **One approval when the plan holds the text** (§7): for design and docs work the plan file carries the final text and where it goes; approving the plan (ExitPlanMode or a §5.3 route) is the only approval. A second approval only when the text changes after approval | ✅ |
| D87 | **Route ideas, don't park** (§7; reverses D68): no `/rollcage:park`, ideas file or idea chip. An idea raised mid-step gets one line ("noted, handled after S2.3") and goes into the step report; after the step it is settled in plan mode: small → decided at once, larger → a new item or step in the sprint plan. An idea that changes the active step → `[!]` and planning reopens. Instead of more questions, an "Any feedback?" line ends every step report, retro and postmortem, and follows plan approval. Non-blocking *questions* still wait for the retro (D54). Interview side notes: D90. **Amended 2026-12-11 (D115):** mid-step ideas and `/later` notes share one list, `.rollcage/later.md`, with a `later N` chip. | ✅ |
| D88 | **Every session starts in plan mode** (§5, amends D38): `/rollcage:init` sets `permissions.defaultMode: "plan"` in the project's local settings (D36: an existing value is shown and asked about, never overwritten). Leaving plan mode needs a plan approval, so nothing is built and no unscheduled change is made without an approved plan. Turning it off goes through `/rollcage:customize` and counts as weakening (D57). `doctor` checks it. Spike S0.2: whether `/clear` keeps the mode and whether a hook can switch into plan mode mid-session (if so, D38's reminder switches automatically). **Live check** (2026-12-10): the setting alone isn't enough: a session came back in auto mode after `/restart` with `defaultMode: "plan"` set. SessionStart reads the real `permission_mode`; when it isn't `plan`, the reminder shows at once, before any prompt. S0.2 checks whether resume keeps the old mode. **Amended 2026-12-11 (D106):** the live check triggers the EnterPlanMode switch at the first prompt; S0.2 still checks whether a hook can switch alone | ✅ |
| D89 | **Conversational approval spec** (§5.3, amends D27): key 1 matches a fixed English phrase list in the user's own text only (pastes, `>` quotes, code and text in quotation marks ignored), and only while an approval is pending. Three outcomes: *approve* (window opens, Claude echoes, the Stop hook records it), *unsure* (no approval; Claude asks one question, and that answer is the approval) and *none*. Strong phrases count anywhere; weak words only in a short reply. Negators act within their clause. Scope ("1 and 3", "all but 2") is mapped by Claude in the echo; the hook checks that the quote is in the prompt and every named step exists. `approval.phrases.add` counts as weakening (D57); `.remove` is free. Test set: `docs/APPROVAL-CASES.md` | reversed by D119 |
| D90 | **Feedback and side notes, one question per round** (§7, amends D87 and D52): every round's last question is the fixed "Feedback or side notes?" question (from round 2 on, with a one-line summary of the previous round's answers): *Nothing to add* · *Stop the interview, urgent* · Other = anything. Claude sorts what's typed and says which in one line: feedback on the interview is applied in the next round; anything else is a side note, kept in the plan file's "Side notes" list (survives `/clear`) and settled in plan mode right after the plan is approved, before building (D87 routing). *Urgent* (or Esc on the dialog): the interview status is saved, the concern is handled in plan mode, then the interview resumes with the D83 recap. A round holds at most 3 design questions plus this one | ✅ |
| D91 | **Project config pinned per machine** (§3.2, §8.3): a weakening value in the committed `.rollcage/config.json` applies only after a human on this machine promotes it (checksum in the local, gitignored `rollcage.lock`). Until then the stricter value applies and one line shows: `[rollcage] needs your OK · config: N weakened keys not promoted here` → `/rollcage:promote`. Strengthening values apply at once. A cloned repo can't turn gates down | ✅ |
| D92 | **Extension run boundary** (§8.2, ADR 0018, sharpens ADR 0004): an extension executable runs from a hook only when it has been promoted on this machine and its `rollcage.lock` checksum matches. JSON on stdin, JSON on stdout. It never runs tests or builds: a run it needs is returned as a `run` command that Claude executes with sandboxed Bash. Promoted code counts as human-approved, not as project code | ✅ |
| D93 | **Enforcement annotations** (§3.2): every config schema key is tagged `enforcement: true \| false` and, when true, `weaker: up \| down \| add \| remove \| off \| order:[…] \| any`. The standards-impact check (D57) and the D91 pin read only these tags; a unit test fails on an untagged key | ✅ |
| D94 | **Config schema v1** (§3.2): the key table in §3.2, every key with type, default, allowed layers and weaker direction. New `gates.<id>: off \| warn \| ask \| deny` sets one gate's severity regardless of the profile; floors stay locked, weakening goes through promote and stays listed in `/rollcage:status` and every sprint report. A change after v1 bumps `version` and needs a migration note (D64) | ✅ |
| D95 | **`TestProvider` v1** (§8.2.1, details D8): five optional ops (detect, map, generate, discriminate, report). An op that needs a test run works in two phases: it returns `run = {argv, cwd, timeoutMs, env?}`, Claude runs it in the sandbox, and the op is called again with `phase: "result"` and the observed output. Files a provider creates go through the normal gates | ✅ |
| D96 | **Extension manifest v1** (§8.2): fields `name, version, apiVersion, description, exec, events, contributes, tests, prodSafe`. Extension gates use profile severities only, never floors (ADR 0012). Fixed timeouts: 500 ms on tool-path hooks, 5 s at step end, Stop and background events; on timeout or error enforcement gates fail safe, advisory ones fail open, the chip turns amber. An extension with `exec` needs `tests`, run by Claude in the sandbox at promote, and they must pass; a markdown-only extension needs the tier-0 lint (D77). An unknown `apiVersion` disables the extension with a notice | ✅ |
| D97 | **Changes or considerations before starting** (§7, owner request, amended 2026-12-11): every interview and every step opens with one fixed question, "Before we start: are there any other changes or considerations to handle before or after this task?" (Nothing / Before: handled first / After: noted for the step end), so tangents come out before the user is committed to a session. Lives in the `plan` and `step` skills. **Amended 2026-12-11 (D107):** options Continue · Exit; text in Other with `before:` / `after:` | ✅ |
| D98 | **Minimum Claude Code version** (§3.6): the oldest version with recorded hook fixtures (S0.2), shipped in `compat.json`; a unit test fails when it differs from the oldest fixture folder. Raised only with a CHANGELOG entry and a minor bump. Below the minimum Rollcage is **inactive and loud**: gates don't run, every SessionStart prints a red `inactive · version` line and the statusline shows a red chip **Amended 2026-12-11 (D141, capability map):** the features used set the floor at v2.1.335 or later, declared as `engines.claude-code` in plugin.json, which Claude Code enforces itself; the runtime check stays for the message. | ✅ |
| D99 | **Verifying newer versions** (§3.6, owner note): on a version newer than any fixture set, Rollcage runs normally, validates every hook input against the fixture schema and shows `checking · version: verifying Claude Code X`. Once the core events have validated cleanly, the version is recorded as verified on this machine and the note goes away. A mismatch → `failed · version`, enforcement gates fail safe, advisory ones fail open | ✅ |
| D100 | **`doctor`** (§3.6): four check groups (runtime, session safety, config integrity, display + state). Quick checks at SessionStart, all checks on `/rollcage:doctor`. **Quiet when clean**: only findings that need action are shown unasked (D48 channel, once). Output: findings first in D42 form, then one "N ok" line per group; `--all` lists every check. Read-only: each finding names the command or human step that fixes it. No report or JSON mode in v0.1 **Amended 2026-12-11 (D141, capability map):** doctor validates the `settings.local.json` init writes (`-p` silently ignores an invalid one) and checks `disableAllHooks`, `--safe-mode`, `allowManagedHooksOnly`, `disableSideloadFlags`, `disableSkillShellExecution`, `allowManagedPermissionRulesOnly`. **Amended 2026-12-11 (D139, D140):** also warns on `askUserQuestionTimeout`, on other hooks matching ExitPlanMode or AskUserQuestion, and on other mods that could override our blocks. | ✅ |
| D101 | **README outline** (§12.1): a short landing page of about 150 lines, details in `docs/`; itself an example of the document structure Rollcage asks of projects (owner). Ten sections, developers first, the process story near the end (D30). Rendered from a template that writes the brand in (D35). *Assumed, not asked:* the template (mechanism decided in S0.1); ~150 lines is a target, not a gate. **S0.1:** `scripts/readme/template.md` with `{{field}}` placeholders filled from brand.json by `scripts/readme/render.mjs` (zero dependencies; an unknown placeholder throws) | ✅ |
| D102 | **Proof that planning pays** (§12.1, P33): the README's "Built with itself" section has a generated stats block ("N decisions, M amended or reversed, all before the first line of code") counted from this decision log, plus links to DESIGN, NOTES, PRACTICES and the ADRs. A tier 0 check fails when the README is stale. *Assumed, not asked:* "amended or reversed" = a row containing `amended`, `amends`, `reverses` or `reversed`; the "before code" count is frozen at S0.1 | ✅ |
| D103 | **Demo** (§12.1, `docs/DEMO.md`): one feature start to end in ~60–90 s, a real session recorded with asciinema, waits cut, sped up ≤ 4×, rendered to a GIF, captioned "real session, sped up, cuts marked" with the Claude Code and Rollcage versions. Re-recorded when the message form, statusline or install commands change. *Assumed, not asked:* a tiny Python fixture project; the block comes from the user asking on screen to skip the test, never a hidden nudge | ✅ |
| D104 | **Build steps are written last** (owner, 2026-12-11; §7): planning runs design interview → plan approved → spikes run, findings recorded → step breakdown from the full plan (DESIGN, ADRs, findings) in the §3.4 format, with hour estimates and sprint totals, never dates (D53) → steps approved → build. Until then later sprints stay summaries. Same order in `/rollcage:plan`: a plan with spikes gets a second approval for its steps (new content, so D86 holds); a plan with `No spikes:` writes its steps at once (one approval). Why: better input, better output (§1). Replaces the earlier "no estimates on this repo" choice. **Amended 2026-12-11 (D133):** a capability map comes first, before the interview's design questions | ✅ |
| D105 | **Our workflow is Rollcage's workflow** (owner, 2026-12-11; amends D46, §11.1): a workflow change the owner asks for while building Rollcage becomes Rollcage's default behaviour for its users: it gets a D-number and lands in DESIGN in the same step, and its practice row says "promoted directly by the owner". Requests about the owner's private system setup are excluded. Lessons Claude only observes stay candidates for the retro. That's how Rollcage is honestly built with itself (§12.1, D102) **Amended 2026-12-11 (owner):** Claude mirrors without asking; the owner's request is the approval. The rule sits in CLAUDE.md's working rules (always loaded), and each step report lists the mirrors under "Mirrored into Rollcage" | ✅ |
| D106 | **`/rollcage:continue`: switch, don't remind** (owner, 2026-12-11; amends D38, D88; §4, §7): `/rollcage:continue` (typed as `/continue` when no other command has that name; S0.2 checks) resumes after `/clear`: it reads PLAN.md, the item's plan file and NOTES.md, gives the D83 recap and asks the D97 opener. If the item is planning and `permission_mode` ≠ `plan`, Claude calls EnterPlanMode first and the user approves with one click. The text reminder is replaced by the same switch: planning intent outside plan mode → the plan-mode gate tells Claude to call EnterPlanMode before any other tool. Declined → one notice line (Shift+Tab), then the gate enforces as before. The D88 SessionStart live check triggers the switch at the first prompt. **Amended 2026-12-11 (D114, D116):** typed as `/continue` (bare core name); works from any state, rebuilding from disk. **Amended 2026-12-11 (D119):** the switch fires on commands and phase only, never on typed phrases. **Amended 2026-12-11 (D129):** every item, not only planning items. | ✅ |
| D107 | **Free text goes in Other** (owner, 2026-12-11; amends D97; §7): the opener has two options, **Continue** (start the task) and **Exit** (stop here, nothing starts). Anything to handle goes in Other, starting with `before:` or `after:`; text without a prefix gets one follow-up asking which. Every question Rollcage asks follows the rule: an option never needs typed text to make sense; text always goes in Other | ✅ |
| D108 | **Retro and postmortem templates** (owner, 2026-12-11; settles §15, amends D49; §4.4): one 8-section template, filled for one sprint (retro, about half a page, `docs/retros/S<n>.md`) or the whole project (postmortem, about 1 page: generated tables plus at most ~40 lines of text, `docs/POSTMORTEM.md`). Both committed. The postmortem takes its numbers from the retros, but its text must be new analysis across sprints, not a repeat. Final action: after the postmortem is approved, PLAN.md is closed out to hold the final state; the project is `complete` only after that (postmortem floor) | ✅ |
| D109 | **No glyph: the gradient `[rollcage]` tag is the only mark** (owner, 2026-12-11; amends D15, D69; §12): the tag shows the state: full gradient = enforcing, amber `[rollcage · advisory]` = degraded/advisory, grey `[rollcage · off]` = dormant; in `NO_COLOR`/ASCII the words carry the state. While a gate or check runs the gradient shimmers across the word if S0.4 shows the statusline can refresh fast enough; otherwise the tag stays static and the result chips (D48) show the outcome. Dropped: a `#` cage glyph family that morphs per state **Amended 2026-12-11 (D139):** a mod may also draw this on top; without mods it works the same through the hooks and statusline. | ✅ |
| D110 | **Everything Rollcage prompts is branded** (owner, 2026-12-11; §12): every AskUserQuestion raised by Rollcage's skills or hooks starts with `[rollcage] ` (the header chip keeps the topic); every plan file and step report Rollcage writes is headed `# [rollcage] …`; hook messages as D42. Claude's ordinary chat text is not tagged, so Rollcage's voice stays distinct | ✅ |
| D111 | **Statusline signed off; test chip = test summary** (owner, 2026-12-11; §12): layout as §12, led by the tag. The test chip shows `✓ 12 passed` green and `✕ 1 failed` red, non-zero parts only (ASCII `12 passed, 1 failed`), replacing `TDD red→green`, which needed explaining. The red-first gate still enforces the TDD order. Reason: any skill level (D80) | ✅ |
| D112 | **Session banner** (§12): printed once at session start: `[rollcage] v<version> · <profile> · sandbox on · next <step id> <title> → /continue` | ✅ |
| D113 | **README hero, tagline, social card** (owner, 2026-12-11; §12.1): hero = the wordmark over a statusline strip on its own dark panel (reads on both GitHub themes), an SVG with text converted to paths, rendered from brand.json. Tagline **"Build it right, whoever you are."** Social card 1280×640 in the same style (wordmark, tagline, strip, non-affiliation line). No custom avatar or favicon | ✅ |
| D114 | **Command-first** (owner, 2026-12-11; §5.4, §7, §12.1; amends D106): slash commands are the main way to use Rollcage. Bare `/rollcage` is the **hub**: with no initialized project it runs setup/init; in a project it shows one status line and a `[rollcage]` menu (Continue · Status · Plan · Doctor · Customize · Help). **Bare names for a core few**: `/continue`, `/status`, `/plan`, `/doctor`, `/later` (D115), typed bare when no other command has the name; `/rollcage:<name>` always works; docs show the bare form; `doctor` warns on a collision. **Typed phrases still work** ("continue", "let's plan…", "start <item>"): the first time one is used in a project, Rollcage names the command once. Docs, banner and messages teach only commands. Safety detection keeps reading free text: planning intent (D38, D106) and approvals (D89, unchanged). S0.2 checks the bare names **Amended 2026-12-11 (D119):** typed phrases removed; commands are the only way in. **Amended 2026-12-11 (D141, capability map):** `/status`, `/plan` and `/doctor` are built-in commands and the built-in wins, so bare names are only the hub, `/continue` and `/later`; the rest are `/<id>:status`, `/<id>:plan`, `/<id>:doctor`. | ✅ |
| D115 | **Later notes** (owner, 2026-12-11; §7; amends D87): `/later <text>` or a message starting `later:` is caught by the UserPromptSubmit hook, blocked so the model never sees it, appended to `.rollcage/later.md` and answered `[rollcage] saved for step end`; the run carries on untouched. D87 mid-step ideas go into the same file: **one list**, surviving `/clear`. A statusline chip `later N` shows the count (non-zero only). The step report lists them and settles each by D87 routing (small → decided at once, larger → new item or step); settled notes leave the file. S0.2 checks the hook on a message queued mid-run and on a slash command **Amended 2026-12-11 (D139):** where mods are allowed, a mod command saves `/later` with no model turn, even mid-run; without mods the hook path stays. | ✅ |
| D116 | **`/continue` works anywhere** (owner, 2026-12-11; §4, §7; amends D32, D106): `/continue` rebuilds only from disk (PLAN.md, the item's plan file, NOTES.md, `later.md`) and ignores the chat, so it behaves the same in a new session, after `/clear` or mid-conversation. Mid-step it resumes in place; at a step boundary (where D32 needs a clear) it prints `[rollcage] run /clear, then /continue` and stops. After `/clear` the SessionStart hook (source `clear`) loads the recap, the banner (D112) shows `next <step> → /continue`, and any first prompt gets the recap and opener first. **Clean or nothing:** if S0.2 shows a SessionStart output (`initialUserMessage`) starts a turn cleanly, `/clear` alone resumes; otherwise the user types `/clear` then `/continue`. No keybinding workaround, no half-measures (no documented way for a plugin to run `/clear`) | ✅ |
| D117 | **Clean up before moving on** (owner, 2026-12-11; §4; complements D60, D76): before the step report the `step` skill runs a cleanup checklist: (1) **tidy pass**: Claude reviews the step's own diff for duplication, needless complexity and unused helpers it added, and simplifies (tests stay green); (2) **stray files**: files the step created outside its `Touches:` and the declared layout (scratch scripts, temp outputs, generated test data) are removed or kept with `keep: <reason>` in the report; (3) **processes and resources**: background processes, servers, watchers, temp folders and containers Claude started are stopped or removed; (4) **spikes and mockups**: throwaway spike code and mockup files are deleted once the finding or ADR is written. A **`cleanup` gate** at step end (warn / ask / deny, like D60) checks what a script can: stray files against `Touches:` and the layout, live processes Rollcage recorded as started. The report has one `Cleanup:` line | ✅ |
| D118 | **The checkbox lands in the step's commit** (owner, 2026-12-11; §3.4, §4; amends D51): `Done when:` lists only what can be verified before the commit. Human actions that follow the commit (push, publish, release) go on an optional **`After commit:`** line, never in `Done when:`. Claude sets `[x]` and writes the status and progress logs before it shows the commit block, so one commit holds the whole step. The next `/continue` opener asks whether the `After commit:` actions happened; a missed one is noted and carried, the step isn't reopened. A step that can't count as done until a human acts is split. The plan-checkbox gate also refuses to show a commit block while the step is `[~]`. Origin: S0.1's `Done when:` included the public push, so its `[x]` needed a second commit | ✅ |
| D119 | **Command-driven, no word matching** (owner, 2026-12-11; §5.3, §5.4; reverses D27, D89; amends D10, D34, D38, D106, D114): Rollcage changes state only through commands and UI events, never by reading the user's wording. Planning: `/plan` + plan mode (D88 default, SessionStart live check). Development is driven the same way: **`/step`** starts the next approved step (its marker → `[~]`, opener D97, step card), `/continue` resumes, `/later` saves a note. **Approval has three routes:** ExitPlanMode acceptance, question-dialog answers, `/approve` (human-only). Removed: the approval word, the conversational phrase list and negation rules, `docs/APPROVAL-CASES.md`, typed-phrase hints and planning-intent detection. Why: simpler, nothing to misread, and the engine shrinks; the user is steered by the plan's own prompts and by plan mode **Amended 2026-12-11 (D140):** `/approve` counts only on UserPromptExpansion (typed), not agent reports, cross-session messages or scheduled tasks; one approval may cover a batch. | ✅ |
| D120 | **Learning by context, at the retro** (owner, 2026-12-11; §11.2, ADR 0017 amended; amends D47): no keyword signals, counters, candidate store or decay timers. At each step report ("noticed: …") and each retro, Claude reads the real record (overrides, dialog answers, recommended-for-the-rest picks, later notes, report feedback) and proposes profile lines, each with its evidence; nothing applies without approval. The profile (fixed sections, 50-line cap) and the `learning-integrity` floor (D81) stay. Forgetting: at the cap, or when a line was gone against in the record, the retro proposes removal | ✅ |
| D121 | **Spikes and steps run as subagent briefs** (owner, 2026-12-11; §9.2; D105: the workflow we build Rollcage with is Rollcage's workflow): a spike step is the brief for one subagent (Goal, Assumption, Done when, its own folder `spikes/<id>/`, the return contract). Spikes with no dependency path between them run in parallel. Each agent writes only in its folder; only the main session edits PLAN.md, DESIGN, ADRs and NOTES; the agent writes `FINDING.md` and deletes its code (D117). Parts only a human can do become one generated owner checklist. Build steps in the §3.4 format are briefs too, so steps must be complete at planning time. Enforced by scope (agent id → folder), spike-first (D82) and cleanup (D117). Reference run: the S0 spike wave. **Amended 2026-12-11 (D132):** every approved step runs as background subagents, not only independent spikes | ✅ |
| D122 | **Planning opens with problem, solution, name** (owner, 2026-12-11; §7): round 1 starts with "What problem are you trying to solve? What solution do you want to build?". On a new or barebones project the next question settles the **name**, before any architecture, with a check against existing projects (P17); setup offers the single-source name pattern (D35) so a later rename stays cheap. An existing project's name is shown as "assumed: <name>". Why: a name gives software identity, and a rename after code exists is expensive | ✅ |
| D123 | **Rework ratio: how well planning worked** (owner, 2026-12-11; §4.4, §12.1): lines of source and tests deleted or rewritten during development that an earlier step of the same project wrote, ÷ lines added. Excluded: `spikes/`, generated files, removals a step declares in `Removes:`. Measured from snapshots (like D61), never git. Shown with it: `[!]` replans and dev-time questions (D54). In every step report, retro, the postmortem and the README stats (D102). Low rework = few surprises, which is also what makes steps safe to hand to subagents (D121) | ✅ |
| D124 | **Install and init footprint** (owner, 2026-12-11; §3.7): one install per user; `/rollcage` runs setup (once per user) then init (per project). Init writes only `.rollcage/` and `.claude/settings.local.json` (sandbox, `defaultMode: "plan"`), never the shared `.claude/settings.json`, so each teammate installs and runs `/rollcage` themselves; a clone without local settings gets one SessionStart line. Init then goes straight into `/plan` (D122) or adoption (§6); PLAN.md, NOTES.md and ADRs come with the first approved plan. *Assumed, not asked:* the teammate SessionStart line and the hub running only the local half of init **Amended 2026-12-11 (D141, capability map):** per-user setup answers may be `userConfig` options; doctor validates the `settings.local.json` init writes. | ✅ |
| D125 | **Leaving cleanly** (owner, 2026-12-11; §3.7, amends D36): human-only `/rollcage:remove` (project or `--everywhere`) restores every backed-up key byte for byte, then names `/plugin uninstall`. `statusLine` points at a stable stub in `~/.claude/rollcage/` that runs the plugin's statusline when present and the user's original one (or nothing) when not, so an uninstall without remove never leaves a broken line, and the path survives plugin updates. Project files stay unless asked **Amended 2026-12-11 (D141, capability map):** `${CLAUDE_PLUGIN_DATA}` is deleted on uninstall, so the backups and the statusline stub need another home (decided in the design pass, data layer). Closed (D154): the home is `<Claude config dir>/rollcage/`. | ✅ |
| D126 | **Updates through Claude Code only** (owner, 2026-12-11; §3.7): no version check of our own (hooks never use the network, §3.1). First session on a new version shows the CHANGELOG lines once and migrates state after a backup; an update mid-step applies at the next session | ✅ |
| D127 | **Lifecycle in every plan** (owner, 2026-12-11; §7, D105): the planning interview always covers how the product is installed, set up, updated and removed; the design can't close while one is open. Where one doesn't apply (a script, a library without setup) it is shown as "assumed: n/a, <why>". Why: Rollcage's own plan reached S0 without it until the owner noticed | ✅ |
| D128 | **Standards live where every session loads them** (owner, 2026-12-11; §11, §14, D77): a standard the project adopts goes into an always-loaded, committed rules file, one line with its source, never only into Claude Code's auto memory, which holds personal notes only. One source: skills and docs point to the rule, never restate it. The always-loaded file has a size cap, and tier 0 lint checks that every line cites a recorded decision. For users: Rollcage's injected `core.md` (D23) plus the project's own approved rules in `.rollcage/rules.md`, injected with it at SessionStart; D120's approved preferences land there too. Why: rules kept only in memory or copied between files drift between sessions, the biggest pain in AI coding (seen on this repo twice on 2026-12-11). *Assumed, not asked:* the file name `.rollcage/rules.md` | ✅ |
| D129 | **`/rollcage:continue` switches on every item** (owner, 2026-12-11; amends D106): `/rollcage:continue` calls EnterPlanMode first whenever `permission_mode` ≠ `plan`, whatever the item is. Build steps leave plan mode by approving that step's plan (ExitPlanMode, D119). Why: the planning-item test was a judgement call, and it missed on the S0 spike wave; one rule with no judgement can't drift. | ✅ |
| D130 | **No git while agents run** (owner, 2026-12-11; complements D2, D121): when subagents or lanes start in the background, Rollcage tells the human at once: "don't run git until I say they're done"; when the last one finishes it says git is safe again, and the step report's commit block comes only after that. Why: in the S0 spike wave, while agents' sandboxed commands ran, the sandbox kept placeholders at protected names (`.bashrc`, `.mcp.json`, `.claude/settings.json`, `.git/config.lock`…): `git status` listed 20 fake untracked files, `git add -A` would stage or fail on them, and a git config write failed for the human. | ✅ |
| D131 | **Local lanes show usage like Claude lanes, marked local** (owner, 2026-12-11; extends D50, D70): a lane on a local backend shows its token usage in the same places and the same shape as a Claude subagent (status chip, `/rollcage:usage`, step report, retro), with a `local · free` mark instead of a cost; the ledger tags it by backend so totals separate paid from local. Owner: "in future when we hook up local models for subagent runs… we do the same but mark its local/free in status". Assumed, not asked: the `local · free` wording; local tokens counted but never priced. **Amended 2026-12-11 (D141, capability map):** confirmed by the map, no change. | ✅ |
| D132 | **Build work runs in the background; the chat stays free** (owner, 2026-12-11; amends D121): every approved step or spike runs as background subagents, even a single one. The main session talks with the human, settles small side notes at once (D87), merges results and writes the record and the report. Interviews stay structured (D90, D110). The no-git notice applies (D130). Owner: "freeing up the main thread while work is done helps a lot with my tangents and getting more shit done conversationally than locked into step by step… this is really how i want to work." Tradeoff accepted: each agent costs some extra context, and the main session merges every result. Amended (D147): parallel write lanes are separate sessions, not subagents. | ✅ |
| D133 | **Map the platform first** (owner, 2026-12-11; amends D104): every plan starts with a data-gathering phase. Before the design questions and before any spike, map what the platforms, tools and APIs the project depends on actually expose (docs + live probes, each entry sourced), with each capability's plan impact (decisions it changes, features it adds, spikes it settles). Spikes then test only what the map could not settle. Owner: "we need to do a full mapping of what claude code actually exposes… before we continue anymore spikes. we need to know what we are working with. we should have done that at the beginning… rollcage should too where possible." Why: the S0 spike wave kept finding platform facts by accident (no version in hook input, `setMode` only via PermissionRequest, statusline `refreshInterval` and rate-limit fields). | ✅ |
| D134 | **Maintainer stance for public projects** (owner, 2026-12-11; extends D21): a public project's maintainer stance is a personal setup answer asked at init. Default "issues welcome, no PRs, fork freely": Rollcage writes a README contributing line and a short CONTRIBUTING.md, and adds an owner-checklist item for GitHub's "Collaborators only" pull-request setting (repo Settings, Feb 2026; human-only). Owner: "with all projects that are open source, i will be updating/maintaining them through my own personal use/updates, and maybe some consideration for feedback left on github if its not spammy and constructive. people are free to clone my repos… but i do not want to be dealing with PRs." This repo uses that default. | ✅ |
| D135 | **Design coverage checklist** (owner, 2026-12-11; §7; amends D127, which becomes area 10): a design can't close until each of 12 areas is answered with decisions, or shown as `assumed: n/a, <why>`: 1 problem and users (who, what they need, a plain-words glossary) · 2 journeys (every path a user takes, first touch to removal) · 3 parts and boundaries (what each part owns; what is out of scope) · 4 contracts (inputs, outputs, errors, file and message formats between parts, versioned) · 5 data and state (what is stored, where, how long, migrations) · 6 edge cases (D136) · 7 failures and recovery (how each part fails, what the user sees, how it recovers) · 8 security and privacy (what is sensitive, who may do what, threats) · 9 targets (speed, size, cost, limits, as numbers) · 10 lifecycle (D127) · 11 testing (how each part and journey is proven) · 12 operations (release, versioning, monitoring, support). `/rollcage:init`'s DESIGN template uses this order; the plan-critic pass (§7) gets the checklist as its brief. Owner: "plan from end-to-end of the system completely before building anything." Why: Rollcage's own design reached S0 with 7 of these areas never asked about. | ✅ |
| D136 | **Journeys walked, edge cases decided** (owner, 2026-12-11; §7): before approval Claude walks every journey step by step through the parts: which part acts, which contract carries it, what data is read or written, what can go wrong. Each gap is a question for the next round. Each step gets its edge cases, business logic (limits and boundaries, empty, duplicate, out of order, concurrent, partial, permissions, time and time zones, rounding and units) and general (bad input, network or disk failure, interruption, scale, platform differences). Each goes into the plan's edge-case register as `E<n>` with its decided behaviour; an undecided one is an open question (D54). Owner: "we also want to cover business logic edge cases and edge cases in general." | ✅ |
| D137 | **Top-down layers** (owner, 2026-12-11; §7; replaces "order by blast radius" across rounds): rounds follow fixed layers: L1 problem, users, name (D122) → L2 journeys → L3 parts and boundaries → L4 contracts and data → L5 edge cases, failures, security, targets → L6 lifecycle, testing, operations → details. A layer closes before the next opens; inside a layer, questions go by blast radius. A detail raised early is noted in one line under its layer and asked there; one that could change a higher layer becomes a spike (D82). The plan file shows each layer's status (D83). Why: AI planning drops into code details too early ("gets in the weeds"), which suits code and not architecture. | ✅ |
| D138 | **Design-ready check before steps** (owner, 2026-12-11; §3.4, §4, §7; extends D54, D104): before the step breakdown is approved (before plan approval when there are no spikes): (a) every D135 area closed, (b) every journey walked (D136), (c) a pre-mortem, "it shipped and failed: why?", each cause turned into a spike, an edge case, a decision or an accepted risk, (d) every requirement `R<n>` (from the journeys) and edge case `E<n>` named in at least one step's `Covers:` line, and every build step covers at least one (no orphan work). The PLAN.md parser builds the link table from `Covers:` lines; nothing is kept up by hand. Gate `design-ready`, warn / ask / deny. *Assumed, not asked:* the `R<n>`/`E<n>` ids, the `Covers:` field, the gate's severity, the pre-mortem wording. | ✅ |
| D139 | **Mods sit on top of command hooks** (owner, 2026-12-11: "can we stay command/hook based and build the mods on top of that?"; ADR 0019; amends D18, D22, D37, D48, D109, D115): command hooks (the one bundled engine, D1/D18) do every check, block and record. An optional mod (plugin JavaScript that runs inside Claude Code, v2.1.287+) in the same bundle adds only display (chips, band, tag shimmer, toasts) and `/later` with no model turn. When mods are off or restricted (managed machines, the Team/Enterprise guard, `-p`), behaviour is the same, just plainer. Hook latency is met by narrow matchers, `if` filters, the exec form and a V8 snapshot, never by the mod. Doctor warns when another mod could override our blocks (`tool.check`) | ✅ |
| D140 | **Human approval that waits; batches for unattended runs** (owner, 2026-12-11: "no timeout, sometimes i leave my laptop for a bit before starting a run. i want to keep a human in the loop for approval process, but also be flexible for automated development, especially run unattended for long periods"; amends D10, D34, D119; extends D7, D71): approval stays human-only by the three D119 routes, with guards: `/approve` counts only when typed (UserPromptExpansion, not agent reports, cross-session messages or scheduled tasks); a dialog answered by timeout or left unanswered (`afkTimeoutMs`, `annotations.unanswered`) never approves and is asked again; the plan is hashed at approval (`planWasEdited` = the human edited it); doctor warns when `askUserQuestionTimeout` is set and when another hook matches ExitPlanMode or AskUserQuestion. Rollcage never sets a timeout: a dialog waits however long the human is away. One approval may cover a **batch** (a sprint's steps or a queue): the run goes step to step alone, including after a usage-limit auto-continue (at a step boundary only); a step that needs a new approval (scope change, blocked) parks as `[!]` and the run moves to the next independent step; the batch report lists every parked step | ✅ |
| D141 | **Capability-map amendments accepted as written** (owner, dialog, 2026-12-11): the small amendments from `docs/CAPABILITIES.md` Plan impact are recorded on their rows (D3, D7, D14, D18, D19, D22, D28, D35, D36, D40, D41, D50, D77, D98, D100, D114, D124, D125, D131); any that surprises the owner later comes back as a question. The map's new items go to the design-pass layers | ✅ |
| D142 | **Who v0.1 is for** (owner, dialog, 2026-12-11; §1; area 1 of D135): the first user is a **solo developer** working on their own repo, at any skill level (D80). When solo and team needs clash, solo wins in v0.1. Teams still work through D124 (each teammate installs and runs `/rollcage`), with no team-only features (shared approvals, review roles, plan merge handling) until after v0.1. Defaults are **sized for the Pro plan**: budgets, batch sizes, checkpoints and lane counts fit Pro's five-hour and weekly limits, and users on Max raise them in config. Users with API billing (no `rate_limits`) fall back to per-step token budgets (D141 on D7/D14). The numbers come in the targets layer (area 9). *Assumed, not asked:* the team features listed as deferred; the API fallback reuses D141, with no second budget model. | ✅ |
| D143 | **A plain-words glossary** (owner, dialog, 2026-12-11; §1; area 1 of D135): `docs/GLOSSARY.md` holds one plain line for each term the design uses, written by Claude and reviewed by the owner. A new term in DESIGN gets its line in the same step. Product side: `/rollcage:init`'s DESIGN template opens area 1 with a glossary the same way (Claude drafts, the user reviews it in the plan). *Assumed, not asked:* no test yet (a tier 0 check that each glossary term appears in DESIGN can be added in S1 if drift shows). | ✅ |
| D144 | **Journeys file** (owner, dialog, 2026-12-11; §1, §7; area 2 of D135): `docs/JOURNEYS.md` walks every user path, J1–J20, from install to removal. Each journey gives its trigger, its numbered steps in the user's words, its requirements `R<n>` (numbered across the file, never reused) and one line of edge cases left for layer 5. Layers 3–4 add the part, contract and data to each step. A new journey or requirement is added in the same step that creates it. `/rollcage:init`'s DESIGN template points area 2 at the same file. *Assumed, not asked:* a separate file rather than a DESIGN section (it keeps DESIGN short, and the D138 parser reads one place); no format test yet (the D138 parser in S1 checks the ids); the first-session hint after install (J1); that an unattended batch keeps D32's clean context because each step runs as a fresh subagent (D121), so the main session needs no `/clear` between batch steps (J7). | ✅ |
| D145 | **Small changes keep every gate** (owner, dialog, 2026-12-11; §7; clarifies D67): a small change gets a one-step plan, approved in one dialog. Every gate still applies: test-first (docs and config are already exempt, D44), the report, and `/clear` before the next step (D32). There is no size-based shortcut. | ✅ |
| D146 | **Pause** (owner, dialog, 2026-12-11: "good catch. option 1"; §5.5; new journey J20): `/rollcage:pause "reason"` (human-only) stops every non-floor gate in this project until `/rollcage:resume` or the session ends. The floors keep running (secrets, sandbox, prod-host, budget at 100%, data-safety for production). The statusline shows an amber `paused` chip. The pause, its reason and its length go in the sprint report. *Assumed, not asked:* the pause is refused while a step is `[~]` (finish or park it first, so a step's evidence is never partly unchecked); `/clear` keeps the pause and a new session ends it; `/rollcage:resume` is not human-only (turning checks back on is always safe); at resume, files changed during the pause are listed as unchecked, and the next step's report names any it touches. | ✅ |
| D147 | **Write lanes are separate sessions** (owner, dialog, 2026-12-11; §9; amends D132 for parallel write lanes; ADR 0020): when more than one build step runs at once, each write lane is its own Claude Code session (`claude --bg`, or `claude -p` for local backends, D70) in its own worktree. Git is human-only (D2), so Rollcage prints the `git worktree add` commands and the human runs them. Rollcage then copies the project's local files (`.claude/settings.local.json`, `.rollcage/config.local.json`) into each worktree, so the sandbox and plan mode hold there too, and starts the lane sessions. One step at a time stays a background subagent in place (D132). Read-only helpers (explorer, test-runner, reviewer, plan-critic) stay subagents. Subagent worktree isolation is not used (refused in the sandbox, S0.6). *Assumed, not asked:* copying the local files into the worktree (inside the D36 footprint, undone by remove); a lane refuses to start when the copy or the worktree is missing, and the steps then run one after another (R32); the main session watches lanes through `claude agents --json`; unverified until the owner's S0.6 live run. | ✅ |
| D148 | **Usage snapshot is per user** (owner, dialog, 2026-12-11; §3.3, §10; the map's usage snapshot item): each statusline run writes `rate_limits`, `cost` and model to `~/.claude/rollcage/usage-snapshot.json`, with atomic writes (temp file + rename). Hooks read it for the budget gates (D7) and never write it. The limits are account-wide, so every session on the machine sees the freshest value. The file holds no project data. A stale snapshot makes a budget gate ask, not deny (D141); the staleness rule and the contract test are layer 4. *Assumed, not asked:* the file name; a session's own `cost` sits under its session id in the same file. | ✅ |
| D149 | **Agent SDK only if S0.2 needs it** (owner, dialog, 2026-12-11; §14; the map's Agent SDK item): no new dev dependency now. Approval tests use `claude -p` runs and the recorded fixtures (D77). If the S0.2 live capture shows a dialog path can't be tested that way, Claude asks again with the evidence before adding the SDK as a dev-only dependency. It never ships. | ✅ |
| D150 | **Parts and boundaries** (Claude, from the answers above, 2026-12-11; §3.0; area 3 of D135): the parts table in DESIGN §3.0 is the one list of parts, each with what it owns, what it never does and how it talks to the others. Boundary rules: (1) markdown parts advise, hooks block, tests verify; (2) only the engine writes `.rollcage/state/` and `~/.claude/rollcage/`, and Claude's own edits to them are denied, so state changes happen when a hook records them; (3) each state file has one writing part; (4) gates never call each other, the dispatcher merges their decisions; (5) only the main session edits the record (D121); (6) the plugin ships from a `plugin/` subfolder, so `package.json`, the lockfile, tests and spikes never ship (a lockfile triggers an automatic package install). Each journey gets a `Parts:` line. *Assumed, not asked:* the whole decision (it follows from the existing decisions and the map); the part names; `plugin/` as the folder name; rule 2's deny as a self-protect floor (D41). | ✅ |
| D151 | **Plan files live in the project, private** (owner, dialog, 2026-12-11; §3.7; the map's `plansDirectory` item): init writes `plansDirectory: ".rollcage/plans"` into `.claude/settings.local.json`, and `.rollcage/.gitignore` lists `plans/`. Each project's plans sit with its state, so `/continue` and D86 read the right file, not the newest one in a shared folder. `/rollcage:remove` restores the key; the plans stay with `.rollcage/`. Init also writes `showClearContextOnPlanAccept: true`, so approving a step's plan can clear context in the same action (D32). *Assumed, not asked:* the `showClearContextOnPlanAccept` write. Whether a hook can tell that choice apart is checked in S0.2 (map open check 2). | ✅ |
| D152 | **Pre-edit copies are short-lived; logs are kept** (owner, dialog, 2026-12-11; §3.3): `state/snapshots/<step>/` is deleted when the step is marked `[x]` and the next step starts. `events.jsonl` and `usage.jsonl` are kept for retros and the postmortem; at 10 MB a file rolls over to `<name>.<n>.jsonl`, and nothing is deleted. *Assumed, not asked:* the 10 MB size; `sessions/<id>.json` deleted 30 days after its session ends; migration backups keep the last 3; `/rollcage:remove` offers to delete `.rollcage/` but never does so by default (D125). | ✅ |
| D153 | **Lane state stays in its worktree** (owner, dialog, 2026-12-11; §3.3, §9; amends "state keyed per worktree"): each lane session writes only its own worktree's `.rollcage/state/` (one writer per file, D150). The main session only reads it, for the run's status, and `/rollcage:integrate` folds the lane's usage and events into the main project's logs, tagged with the lane id and deduplicated by `message.id`. The lane's state goes away with its worktree. Totals for the whole run are approximate until integrate runs. *Assumed, not asked:* the lane id tag; integrate refuses to fold the same lane twice (a recorded lane-fold marker). | ✅ |
| D154 | **The user data home is `<Claude config dir>/rollcage/`** (Claude, 2026-12-11; §3.5, §3.7; closes D125's amendment): user config, profile, settings backups, the statusline stub, the usage snapshot, channels and extensions live in `<Claude config dir>/rollcage/`. The config dir is found from the hook or statusline `transcript_path`, which follows `CLAUDE_CONFIG_DIR`; `~/.claude` is never hard-coded. Setup writes the stub's full path into `statusLine` (a `${…}` substitution there isn't documented). `${CLAUDE_PLUGIN_DATA}` holds only caches that can be rebuilt (the V8 snapshot, verified Claude Code versions), so an uninstall without remove loses nothing that matters, and the stub still falls back cleanly. *Assumed, not asked:* the whole decision. | ✅ |
| D155 | **Every contract is listed, versioned and tested** (Claude, 2026-12-11; §3.8; area 4 of D135): DESIGN §3.8 lists every contract between parts, with producer, consumer, format, version field and what happens on an error. Rules: (1) every file and message Rollcage writes carries a version (`v` or `apiVersion`); (2) within a version, fields are only added, and they're optional; (3) a reader that meets a newer major version goes advisory and names `doctor`, never crashes and never guesses (§8.4); (4) each contract gets a contract test with fixtures under `test/contracts/` in S1; (5) internal TypeScript types between modules (gate results) aren't contracts, unit tests cover them. *Assumed, not asked:* the whole decision and the table. | ✅ |
| D156 | **Usage snapshot staleness** (Claude, 2026-12-11; §3.3, §10; the map's staleness item, D141, D148): the snapshot is stale when it is older than 5 minutes or a window's `resets_at` has passed. Usage inside a window only rises, so a stale value is a floor, not a guess: below a threshold, a stale value makes the budget gate ask, never allow silently; at or over the checkpoint (85%) or the 100% floor, a stale value still holds until `resets_at`. No `rate_limits` at all (API key, local, gateway) isn't staleness: the per-step token budgets apply (D7). *Assumed, not asked:* the 5-minute age. | ✅ |
| D157 | **Agent status at a glance** (owner, dialog, 2026-12-11; §9.2; promoted directly by the owner, D105, P63): owner: "i would like the status details easily accessed for each subagent, similar how subagents show running in claude with token usage underneath." Every background agent appends one line per milestone to `spikes/<id>/PROGRESS.md` (or its lane folder): time, what it is doing, files touched. When asked, the main session shows one block per running agent: id, folder or worktree, latest progress line, tokens so far from its transcript (`message.usage`, D50). The Rollcage feature (what is captured per agent or lane, where it shows) is its own design-pass item before the step breakdown. *Assumed, not asked:* the file name, one line per milestone, the block layout. | ✅ |
| D158 | **When Rollcage breaks, only the floors keep blocking** (owner, dialog, 2026-12-11; §3.1, §3.10; amends §3.1 "enforcement gates deny"): the floors (D41) run in a small **floor core** that loads no config and no state, so a config or state bug can't break it; it is backed by settings deny rules that work with no Node. Any other engine error, or a damaged state or config file, turns the non-floor gates into warnings: the statusline goes amber ("degraded"), a notice names `/rollcage:doctor` once per session, and every error is written to `events.jsonl` when the disk allows. If the floor core itself fails, `onFailure: "block"` holds the call and the manual path is `/plugin disable` (D116). Owner chose "safety rules only" over blocking everything (one bug stops all work, even the fix) and warning only (safety off). *Assumed, not asked:* the floor-core split; the once-per-session notice. | ✅ |
| D159 | **Threat model: mistakes and planted text** (owner, dialog, 2026-12-11; §3.9; area 8 of D135): Rollcage guards against Claude's mistakes (cutting corners, misreporting, drifting from the plan) and against instructions planted in content Claude reads (repo files, web pages, tool output, subagent returns, cross-session messages) that try to get past a gate. Out of scope: a person with a shell on the machine turning it off (`--bare`, `--safe-mode`, `--disable-slash-commands`, `/plugin disable`, editing settings), a compromised machine, Claude Code itself. Promise: floors hold while the plugin is active; it is not tamper-proof. It rests on human-only approval paths (D140), state edits denied to Claude (D150), extensions pinned by hash (D91), deny > ask > allow across every hook, and doctor warning about other hooks on the approval tools. SECURITY.md (GitHub private vulnerability reporting, latest minor supported) is written in layer 6. | ✅ |
| D160 | **Overhead target** (owner, dialog, 2026-12-11; §3.11, §10.1): Rollcage's own tokens (the D50 overhead tag) stay **≤ 10% of a typical step** and ≤ 25% of a heavy one (strict profile, many blocks); the always-on context is ≤ 3k tokens. S0.7 measures it, the usage ledger checks it every step, and a release over target fails the release check (layer 6). *Assumed, not asked:* the 25% heavy cap; the 3k always-on cap. | ✅ |
| D161 | **Targets as numbers** (Claude, 2026-12-11; §3.11; area 9 of D135): hook p95 < 80 ms (the V8 snapshot, S0.7) and the floor core < 40 ms; statusline render < 200 ms, cached value past that (§3.5); `plugin/` ≤ 2 MB; R3 (install to first interview question) ≤ 5 minutes of the user's time; Pro defaults (D7, D142): 1 write lane, checkpoint at 85% of five-hour use, a batch stops before a step whose estimate exceeds the window left; Max gets 2 write lanes by config; logs roll at 10 MB (D152). *Assumed, not asked:* the whole decision. | ✅ |
| D162 | **Failure drills and recovery** (Claude, 2026-12-11; §3.10; area 7 of D135): §3.10 lists every §3.0 part with how it fails, what the user sees and how it recovers. Drills: crashed hook → D158; corrupt state → moved to `<name>.corrupt-<time>`, a fresh one if it can be rebuilt, else the gate warns and doctor names the file; full disk → temp + rename writes leave the old file whole, gates warn with an amber "disk full" chip, floors still deny; two sessions in one project → the second gets a notice and can read and plan but not start or mark a step (one active step per project, the §3.3 lock); no Node → advisory mode (S0.7), floors held by deny rules. Each drill is an `E<n>` in JOURNEYS and a test in S1 (§14). *Assumed, not asked:* the whole decision. | ✅ |
| D163 | **Lane safety** (Claude, 2026-12-11; §9; the design pass's production points 1–5): lanes whose `Touches:` overlap aren't independent and run in sequence; `Touches:` may name a shared resource as `res:<name>` (a port, a test database, `.env`) and two steps naming the same one run in sequence; after integrate the full suite runs on the main tree before any lane step is `[x]`, merges in plan order; a failed lane parks only its step `[!]` and integrate lists the leftover worktrees with the human's remove command (agents never run git); a wave starts only if its estimates fit the five-hour window left minus the checkpoint margin, and at a rate limit lanes stop at their next tool boundary and wait for `resets_at` (D7), never polling. *Assumed, not asked:* the whole decision, including the `res:` form. | ✅ |
| D164 | **Accessibility and platforms** (Claude, 2026-12-11; §12, §14; production points 10–11): colour is never the only signal (every chip and message carries its verb or text, D42; `NO_COLOR` respected); Linux, macOS and WSL2 are first-class and in CI, native Windows supported per D12; paths are normalised to `/` and compared case-folded on case-insensitive file systems; diffs ignore line endings. *Assumed, not asked:* the whole decision. | ✅ |
| D165 | **Privacy: local only** (Claude, 2026-12-11; §3.9; area 8 of D135): Rollcage sends nothing anywhere (no network, no telemetry); transcripts are read for usage fields only (D50); logs never hold a secret's value or prompt text, and gate messages give a file and line, not the match; production data never goes into fixtures (the secrets floor scans new test files). The privacy page is written in layer 6. *Assumed, not asked:* the whole decision. | ✅ |
| D166 | **Versions and deprecation** (owner, dialog, 2026-12-11; §3.12; production point 7): plugin.json `version` is MAJOR.MINOR.PATCH and goes up on every release (D126). A patch only fixes things; a minor adds commands, gates or keys, or makes a default stricter, with a CHANGELOG line. A command, config key or file format that is removed or renamed keeps working for at least one more minor release, printing a deprecation notice in D42 form once per session that names the new name. Config and state migrate forward on their own after a backup (D126, R44). The same rules apply before 1.0. A floor is never loosened in a minor or a patch. *Assumed, not asked:* "at least one minor" and the once-per-session notice. | ✅ |
| D167 | **A broken release is fixed forward** (owner, dialog, 2026-12-11; §3.12): the fix ships as a patch release as soon as possible; until then the CHANGELOG entry and the README troubleshooting section show how to pin the previous tag, or how to stop the plugin with `/plugin disable`. No second "stable" marketplace entry and no trial period; the owner's own daily use on `dev`/`stable` (D39) is the check before a release. *Assumed, not asked:* the exact pin command; the map has it only as an inference (a marketplace source `ref`), so S0.3b confirms it live. | ✅ |
| D168 | **Bug reports: paste the doctor output** (owner, dialog, 2026-12-11; §3.12; keeps D100): a GitHub issue form asks for the output of `/rollcage:doctor --all`. Doctor output never holds a secret's value, prompt text or an absolute home path (home shows as `~`), and a test checks this. The form is generated from brand.json in S7 (D35). | ✅ |
| D169 | **Release check** (Claude, 2026-12-11; §3.12; area 12, production point 8): before each tag the owner runs: tests and typecheck green on the CI matrix (D164); the bundle rebuilt from a clean checkout matches the committed `dist/` byte for byte; `claude plugin validate --strict`; `claude plugin tag --dry-run`; overhead inside D160 on the scripted step; tier-1 scenarios once on Claude (D77, started by the human); a CHANGELOG entry with migration notes (D64) and deprecations (D166); `compat.json` equal to the oldest fixture set (D98); the demo re-recorded if the UI changed (D103). Then the owner runs `claude plugin tag` and pushes (D2). *Assumed, not asked:* the whole list. | ✅ |
| D170 | **docs/SECURITY.md and docs/PRIVACY.md** (Claude, 2026-12-11; §3.9; production points 6, 9): both live in `docs/`, where GitHub finds SECURITY.md and the brand allowlist covers them. SECURITY.md: the D159 scope and promise, only the latest release supported, reports through GitHub private vulnerability reporting (the owner turns it on), a best-effort reply, no bounty. PRIVACY.md: what is read (only the usage fields in transcripts, D50), what is written (the §3.7 table), nothing sent anywhere, and how to delete everything (`/rollcage:remove`, then delete `.rollcage/`). *Assumed, not asked:* the whole decision. | ✅ |
| D171 | **Test traceability and fixture refresh** (Claude, 2026-12-11; §14; area 11): each test names the R and E ids it covers (`covers: R12, E40`); a coverage test lists ids no test names, warning from S1 and failing in the release check (D169). Hook fixtures are recorded again for each new Claude Code minor the owner moves to, in a new folder; old folders stay until the minimum goes up (D98). CI runs on GitHub Actions (free for public repos) with the D164 matrix; tier-2 evals stay owner-run and budget-capped (D77). *Assumed, not asked:* the whole decision. | ✅ |
| D172 | **Step-end sweep for shell edits** (owner, 2026-12-11; pre-mortem §3.13; amends §4 tdd-red-first, test-integrity, regression): Edit/Write hooks miss source and test files changed through Bash (`sed -i`, `cat >`, a script, `mv`, `rm`). At step start the engine records size, mtime and hash for every source and test file (D44 classes), plus a copy of the test files, in the step's state. At step end, a file that changed with no Edit/Write event this step gets the same checks as an edit: tdd-red-first and regression for source; test-integrity against the copy for tests (assertions removed, skip/only added, tests deleted). A failure blocks `[x]` at the gate's severity (test-integrity at least ask). The copy is deleted with the pre-edit copies (D152). *Assumed, not asked:* a hash list rather than a full copy; hashing only files whose size or mtime changed; step end as the one check point; deleted and renamed files count as changed. | ✅ |
| D173 | **First run checked by scripted runs** (owner, 2026-12-11; pre-mortem §3.13; amends D169): no outside trial before v0.1. The release check adds tier-1 `claude -p` scenarios (D77) of first run (J2) and adoption (J3) on fixture projects, which count the commands and dialogs before the first interview question (R3). A scenario that needs more than the last release did fails the check. Newcomer confusion that scripted runs can't see is an accepted risk (§3.13), read from issues. *Assumed, not asked:* the fixture projects (an empty folder, a small existing Node/TS repo) and "more than the last release" as the failure rule. | ✅ |
| D174 | **MVP first** (owner, 2026-12-11; amends D104, §3.4, §7): the whole design is still planned before any build (D54, D135, the spikes), but the step breakdown orders the build MVP first. The MVP is the smallest set of steps that runs the end-to-end workflow with every floor, the full security model (D159) and the full engineering standards; a step below that bar can't be called MVP. Everything else is a later increment, its own sprint, added as needed and ordered by use. Each step gets `Tier: mvp` or `Tier: later`; the MVP ends with the release check (D169). The design stays complete; only the build order changes. Owner: "a GOOD mvp not some shit one, must be secure and good engineering standards all the same". *Assumed, not asked:* the `Tier:` field name, later increments ordered by use, the §3.4 template and S1–S7 regrouped at the step breakdown. | ✅ |
| D175 | **Risk sized to the stakes** (owner, 2026-12-11; amends D135 area 1, D138): area 1 records the project's stakes: who depends on it and what failure costs (a personal tool, a public showcase, a product with users). The pre-mortem weighs each cause against them: one that costs nothing at these stakes is marked `n/a at these stakes, <why>` instead of becoming work. Rollcage's own stakes: the owner's personal tool and a public showcase; schedule risk is n/a. | ✅ |
| D176 | **Planning misses counted** (owner, 2026-12-11; amends D54, D140; §4.4): the plan should be detailed enough that the build runs as approved batches with no questions. Every mid-build question to the human and every `[!]` is logged as a planning miss with its cause; the step report, retro and postmortem show the count against a target of zero, and the retro turns each into a planning check for next time. Owner: "once we hit BUILD i want this thing firing off and building according to the detailed plan by itself with little questions or blockers". *Assumed, not asked:* the name, logging both kinds, target zero. | ✅ |
| D177 | **Agent and lane status view** (owner, dialog, 2026-12-11; §9.3; extends D157, D48, D50, D131, D139, D153): owner: "i would like the status details easily accessed for each subagent, similar how subagents show running in claude with token usage underneath." Each agent's entry shows its state, time running, tokens so far, what it is doing now and on which file, files changed, and its own latest `PROGRESS.md` line. The engine's hooks record it (`agent_id` is in every hook input inside a subagent), one status file per agent written only by that agent's hooks; tokens come from its `subagents/` transcript, deduped by `message.id` (D50). It shows in three read-only views that use no model tokens: an `agents` statusline chip while any run, the full tree in `/rollcage:status`, and a live mod pane where mods run (D139); lanes are nodes in the same tree, read from their worktree state (D153), local ones marked `local · free` (D131). An agent with no tool call for `agents.quietAfter` (5 min), not counting an open command, shows amber `quiet Nm`; Rollcage never stops an agent on a timer. Owner chose the full entry, all three views and the 5-min flag (each the recommended option). *Assumed, not asked:* the file location and fields, the 60-char target, `says` read from `PROGRESS.md`, init writing `refreshInterval: 2` with the statusline, `/rollcage:status` answered by the UserPromptSubmit hook with no model turn (as D115, S0.2 checks it), the config key, retention with session state, the chip text. | ✅ |
| D178 | **Product domain** (owner, chat, 2026-12-11; extends D35, D101): the owner registered getrollcage.dev for an eventual landing page (rollcage.dev was taken). It lives only in `brand.json` as `homepage`, so a rename changes it in one place; a test checks it is an https URL carrying the brand id. The landing page is built outside the project plan; until it exists the domain redirects to the GitHub repo, set up by the owner at the registrar. *Assumed, not asked:* the field name `homepage` (the key plugin.json and package.json use, for the S7 generator); the coming-soon README does not link it yet, because the domain only leads back to the repo; S7 adds the link and the manifest field. | ✅ |
| D179 | **Human parts guided in chat** (owner, dialog, 2026-12-11; amends D121, D132; extends P42, D110): the owner tried the spike-wave owner checklist alone and couldn't finish it: "nothing was clear about it, where to find files, what to run and where, what results im looking for, where to record, where to check off". When a step needs the human, the main session guides them in chat, one action per turn: what Claude already did, one paste-ready command in full form (no shell helpers or aliases), then a dialog whose options cover what they might see. Claude does every file action it can itself (probe switches, markers, rendering), reads the results, records them and ticks the check; an action that needs admin rights carries its undo in the same turn. The human can stop at any turn; the next session resumes at the first unticked check. The script Claude follows lives with the step (`spikes/guided/GUIDED-RUN.md` for S0) and is never handed to the human to read. A planning miss (D176): the checklist was written as a reference to read, not steps to follow. Promoted directly by the owner (D105, P67). **Amended 2026-12-12 (owner: "how we are doing this walkthrough for spikes that i need to complete should be mirrored in rollcage"):** it is a product feature, not only our habit (JOURNEYS J9, R73). Learned in the first run: the turn gives the step and waits for the human to type "done" (a dialog in the same turn hid the instructions); before the first command Claude checks how the human's environment starts sessions and where (launch command, start folder, any managed locks), since a wrong guess can put test sessions in an unrelated folder; test sessions start in an empty scratch folder; checks are separated by time windows over one capture folder; the old reference checklist is deleted once a coverage table maps every line. **Amended again 2026-12-12 (owner):** every check is headed "Check N/total" so the human knows where they are; the human pastes the screen back as the standard answer, and where a screen can't show it (a prompt that appears and goes, a colour) they describe exactly what they saw, as with the silent switch to auto mode that a paste caught; and a check that reuses the test window starts with `/clear`, so each paste-back holds only that check; lines that need no answer in between go out together as one batch (one block per paste), split only where a result decides the next line; problems are solved in conversation as they come up; each paste carries a label saying where it goes (shell or Claude), compact, with no dividers, and the questions the human should answer in their reply are listed plainly and numbered at the top of the turn, where they won't be missed. *Assumed, not asked:* the wording, the turn shape, the script location, and that the old checklist is deleted once covered. | ✅ |
| D180 | **Plan walkthrough before build; UI/UX iterates** (owner, chat, 2026-12-12; extends D54, D86, D174, D176): "i want a full plan summary/walkthrough before building anything. that is the last chance to catch things before they go into code." Before the first build step, the whole plan is walked through with the owner, part by part, as its own approved item. After it, the plan changes only to add a missed feature or fix a missed bug (each counted as a planning miss, D176). UI/UX work is exempt from the miss count: "its very hands on and you can only start somewhere", so its changes are logged as design iterations, not misses. UI/UX changes are not committed until the owner says the look is nailed down; until then the step report holds the commit block back. Promoted directly by the owner (D105, P68). *Assumed, not asked:* the walkthrough is one plan item right after the step breakdown; "design iteration" as the separate count; the held-back commit block. | ✅ |
| D181 | **Privacy scrub before every commit block** (owner, chat, 2026-12-12; extends D170, D159, the public-repo rule): the D179 session put machine-specific details (local launch setup, folders, home paths) into public notes, caught only when the owner asked "am i ok to push?". The owner: "things like that should be scrubbed automatically as standard before providing commit message. maybe as a subagent?" Before the commit block, a read-only background agent scans every file the step changed (and new files) for personal data, absolute home paths, account names and details of the owner's private system setup, and reports each hit with file and line; the main session rewrites or moves each one (a gitignored private folder for machine-specific material) and only then writes the block. In Rollcage: the step-end gate runs the same scan on the step's changed files before it offers a commit, and a hit blocks the commit block until scrubbed or marked intended. Promoted directly by the owner (D105, P69). *Assumed, not asked:* the scan scope (changed and new files, gitignored ones skipped), its categories, and that a deterministic home-path check is added to the test suite later as its own small item. | ✅ |

## 3. Architecture

```
rollcage/                     (repo = marketplace: .claude-plugin/marketplace.json → ./plugin)
├─ brand.json                  the only place the name, tag, tagline and colours live (D35)
├─ package.json, src/, test/, scripts/, spikes/, docs/   development only, never shipped (D150)
│    src/: TypeScript: dispatcher, config, state, gates/, adapters/, providers/, events/, usage/, ui/
│    test/: unit, hook-contract fixtures, fixture projects per stack
└─ plugin/                     the shipped plugin root
   ├─ .claude-plugin/plugin.json   generated from brand.json
   ├─ hooks/hooks.json         every hook event → a tiny stable launcher → the channel's engine.js (§8.4)
   ├─ dist/engine.js           ONE bundled, committed, zero-dependency file: `hook <event>` | `statusline`
   ├─ skills/                  setup, init, continue, plan, sprint, step, report, postmortem, usage, why, doctor,
   │                           customize,
   │                           promote*, integrate*, override*, approve*, incident*, remove*   (* human-only)
   ├─ agents/                  explorer, test-runner, reviewer, plan-critic, builder
   ├─ output-styles/rollcage.md
   ├─ rules/                   core.md (always on, ~1.5k tokens) + modules
   ├─ adapters/                stack adapter definitions (JSON + markdown)
   └─ templates/               PLAN.md, NOTES.md, journal.md, ARCHITECTURE.md, ADR, CHANGELOG, RETRO.md,
                               POSTMORTEM.md
```

### 3.0 Parts and boundaries (D150)
Markdown advises, hooks block, tests verify. Only the engine writes Rollcage's state; each state file has one
writing part; gates never call each other; only the main session edits the record.

| Part | Owns | Never does | Talks to others via |
|---|---|---|---|
| launcher | `hooks/hooks.json`, the stable stub (D125), channel choice (§8.4) | parse input, decide | runs the channel's engine |
| engine dispatcher | dormant check, config load, running gates, merging deny > ask > allow (§3.1) | run project code, use the network | hook stdin/stdout JSON |
| gates | one module per gate: its events, its decision, its message | call another gate, write outside its own state keys | dispatcher input and result |
| config | layered config, schema v1, the pin and `rollcage.lock` (§3.2) | write config (promote does, human-only) | read by dispatcher and statusline |
| state store | `.rollcage/state/`, atomic writes, the lock (§3.3) | let Claude edit state (denied, D150) | engine functions only |
| statusline | chips, composing the user's statusline (§3.5), `usage-snapshot.json` (D148) | write any other state, run git (D22) | statusline stdin, state reads |
| usage ledger | `usage.jsonl` from transcript `message.usage` (D50) | read anything else in transcripts | Stop and SubagentStop hooks |
| skills | the workflow steps and human-only commands, as markdown | block anything, write state | Claude reads them; hooks record what happens |
| rules + output style | always-loaded guidance (~1.5k tokens) | enforce | context |
| agents | read-only helpers and the in-place builder (§9) | edit the record, run git | brief in, short return out (§9.2) |
| lane sessions | one write lane each, in a human-made worktree (D147) | edit the record, merge | `claude --bg`/`-p`, `claude agents --json`, `/rollcage:integrate` |
| adapters | stack defaults, as data (§8.2) | run code | read by config and gates |
| extensions | providers such as `TestProvider` (§8.2.1) | run outside the ADR 0018 boundary | versioned API, promote |
| mod (optional) | display, `/later` with no model turn (D139) | check, block or record | events from the engine |
| templates | starting text for project files | — | copied by init and the first approved plan |
| the record | PLAN.md, NOTES.md, DESIGN, ADRs, retros (project files) | — | edited by the main session only (D121) |
| the human | git, approvals, promote, overrides, human-only commands | — | dialogs, typed commands |

### 3.1 Engine and hook dispatcher
- One entry point for every hook event: parse stdin JSON → load layered config → **stay dormant unless the
  project is initialized** (a `.rollcage/` folder exists), so sessions in other folders are untouched → run the
  gates subscribed to the event → merge decisions (deny > ask > allow) → write hook JSON.
- **Fail-safe, never silent (D158).** Every error is caught. The floors run in a small floor core that loads no
  config and no state, backed by settings deny rules, so they keep blocking when the rest breaks. Any other engine
  error, or a damaged state or config file, turns the non-floor gates into warnings; the statusline turns amber
  ("degraded") and a notice names `/rollcage:doctor` once per session. If the floor core itself fails, the call is
  held (`onFailure: "block"`) and the manual path is `/plugin disable`.
- **Latency budget:** < 80 ms p95 per hook. No network, work proportional to changed files only.
- **Hooks never run project code.** Hooks run outside the sandbox, so every test or build run goes through
  Claude's sandboxed Bash tool (or the test-runner subagent). Hooks only observe results.
- `${CLAUDE_PLUGIN_ROOT}` changes on plugin updates; persistent data lives in the project's `.rollcage/` and
  in `<Claude config dir>/rollcage/`; `${CLAUDE_PLUGIN_DATA}` holds only rebuildable caches (D154).

### 3.2 Configuration
JSON files with a published JSON Schema (editor autocompletion), layered lowest to highest:
plugin defaults → user (`~/.claude/rollcage/config.json`) → project (`.rollcage/config.json`, committed) →
local (`.rollcage/config.local.json`, gitignored).
Keys that weaken enforcement can only change through the human promote flow (§8.3), which runs the standards-impact
check (D57). **Schema v1** (D94): every key is tagged `enforcement: true | false` and, if true, with the direction
that weakens it (D93: `up`, `down`, `add`, `remove`, `off`, `order`, or `any` = every change counts). D57 and the
pin below read only these tags; a unit test fails on an untagged key. **Project pin** (D91): a weakening value in
the committed project layer applies only once a human on this machine has promoted it (checksum in the local
`rollcage.lock`); until then the stricter value applies and one `needs your OK · config` line names the keys.
Strengthening values apply at once.

Layers: U = user, P = project, L = local, all = U P L. A key set in a layer it isn't allowed in is ignored with a
notice.

| Key | Type | Default | Layers | Weaker (D93) |
|---|---|---|---|---|
| `$schema`, `version` | string, number | —, 1 | all | — |
| `profile` | `coach` · `guided` · `strict` | `strict` (D9) | all | order strict → guided → coach |
| `gates.<id>` | `off` · `warn` · `ask` · `deny` | from profile | all | order; floors locked (D41) |
| `git` | `human-only` · `read-only` · `agent` (D2) | `human-only` | all | order human-only → read-only → agent |
| `stack` | adapter id | detected | P L | any |
| `tests.command` | string | adapter, else asked once (D20) | P L | any (a wrong command could fake green) |
| `tests.critical` | globs (D79) | [] | all | remove |
| `tdd.enabled` | bool (D20) | true | P L | off |
| `files.source` · `.test` · `.exempt` | globs (D44) | adapter | P L | source: remove · test, exempt: add |
| `files.spikes` | globs (D82) | `spikes/**` | P L | — (exempt class, D82) |
| `files.public` | globs (D65) | adapter | P L | remove |
| `checks.lint` · `checks.typecheck` | command or false (D58) | adapter | P L | off, any |
| `debug.allow` | globs or patterns (D60) | [] | P L | add |
| `stepSize.maxHours` · `.maxTouches` · `.maxLines` | number (D61) | 4 · 8 · 400 | all | up |
| `review.mode` | `auto` · `always` · `self` (D63) | `auto` | all | order always → auto → self |
| `architecture.adapters` | globs (D74) | [] (advice only) | P L | any |
| `data.production` | strings (D65) | [] | all | remove |
| `production.hosts` · `.markerFile` | strings · path (D66) | [] · none | U, managed | remove |
| `budget.stepTokens` · `.sprintTokens` | number (D7) | 150k · 600k | all | up |
| `budget.warnAt` · `.windowCheckpoint` | fraction | 0.8 · 0.85 | all | up (the 100% floor is fixed) |
| `lanes.write` | number (D7) | 1 | all | — |
| `lanes.backends` | `claude` or `local` + endpoint (D70) | `claude` | U L | — |
| `agents.quietAfter` | minutes (D177) | 5 | all | — |
| `overnight.window` · `.deferWhile` · `.skipOnBattery` | string · strings · bool (D71) | `01:00–05:00` · [] · true | U L | — |
| `adoption.auditBudget` | number (§6) | 150k | all | — |
| `time.alerts` | bool (D53) | false | all | — |
| `learning.enabled` | bool (D47, D120) | true (off = no proposals; approved preferences still load) | U L | — |
| `statusline.hide` | chip ids (D37) | [] | U L | — (safety chips such as no-sandbox and degraded can't be hidden) |
| `channel` | `release` · `stable` · `dev` (D39) | `release` | L | — |
| `setup.experience` · `.explanations` | enums (D28) | asked at setup | U | — |

Not config, by design: the sandbox opt-out (a human-only command, recorded in local state, D41), overrides (§5.2),
learning thresholds and decay (D47), and the extension manifest's `prodSafe` (§8.2).

### 3.3 State and data (D152–D154, D156)
Only the engine writes these, one writing part per file (D150), atomically (temp file + rename) under a lock with
stale-lock recovery. Every file carries `v`; jsonl lines carry `v` each and are never rewritten. A newer build
migrates only after a backup at its first session (D126); an older build that meets newer data goes advisory
(§8.4).
`<home>` = `<Claude config dir>/rollcage/`, found from `transcript_path`, never a hard-coded `~/.claude` (D154).

| Data | Where | Written by | Kept |
|---|---|---|---|
| user config, profile (D47) | `<home>/config.json`, `<home>/profile.md` | setup, approved proposals | until `remove --everywhere` |
| settings backups | `<home>/backups/` | setup, init | until remove restores them |
| statusline stub | `<home>/statusline` | setup | until remove |
| usage snapshot (D148) | `<home>/usage-snapshot.json` | statusline run | overwritten each run; stale rule D156 |
| channel builds (§8.4) | `<home>/channels/<channel>/<build>/` | human promote | last 5 builds per channel |
| user extensions | `<home>/extensions/` | the human | until removed |
| caches (V8 snapshot, verified versions) | `${CLAUDE_PLUGIN_DATA}` | engine | rebuildable; lost on uninstall is fine |
| project config | `.rollcage/config.json` (committed) | the human, promote | the project's life |
| local config, `rollcage.lock` | `.rollcage/` (gitignored) | init, promote | the project's life |
| plan files (D151) | `.rollcage/plans/` (gitignored) | Claude Code plan mode | the project's life |
| project state | `.rollcage/state/project.json` | engine | migrated, never deleted |
| session state | `.rollcage/state/sessions/<id>.json` | engine | 30 days after the session ends |
| events, usage ledger | `.rollcage/state/events.jsonl`, `usage.jsonl` | engine | kept; roll over at 10 MB (D152) |
| pre-edit copies | `.rollcage/state/snapshots/<step>/` | PreToolUse | until the step is `[x]` and the next starts |
| migration backups | `.rollcage/state/backups/` | engine at an update | last 3 |
| lane state (D153) | the lane worktree's `.rollcage/state/` | that lane's session | folded in by integrate, gone with the worktree |
| agent status (D177) | `.rollcage/state/sessions/<id>/agents/<agentId>.json` | that agent's hooks only | with its session state (30 days) |

### 3.4 Machine-readable PLAN.md
Steps use this format (parser is tolerant and reports precise errors):

```markdown
### S2.3 — Reconcile mismatched assertions  `[ ]`
- Goal: one sentence
- Tests first: test names + one-line intent
- Touches: src/reconcile/**, test/reconcile/**
- Depends: S2.1
- Lenses: concerns from the review lenses and how each is covered
- Budget: attempts 3, tokens 150k
- Estimate: 2 h
- Done when: specific, checkable criteria, all verifiable before the commit (D118)
- After commit: human actions after the commit, e.g. push (optional, D118)
- Status log: (filled in during work)
```
Sprint headers show the sum of their step estimates: `## S2 — Core runtime  `[ ]`  · est. 9 h`. Plans never carry
calendar dates (D53). The parser reports a step without `Estimate:` as an error at plan approval.
Optional fields (D59, D61, D62, D64): `Kind: build | fix | refactor | spike | characterization` (default `build`;
`fix` needs a `Bug:` line), `Deps:` (packages the step may add), `Breaking:` (planned breaks + migration note),
`Assumption:` and `Finding:` (D82), `After commit:` (D118), `Removes:` (code the step deletes on purpose, so it
isn't counted as rework, D123), `Covers: R2, E5` (the requirements and edge cases the step delivers; required once
the plan has `R`/`E` ids, D138). A `spike` step needs `Assumption:` and, before `[x]`, a `Finding:` (one
paragraph).
At approval, a step over `stepSize.maxHours` or `stepSize.maxTouches` gets a "split?" warning (D61).
Status markers: `[ ]` not started → `[~]` in progress → `[x]` done (only when verified this session), `[!]` blocked
(one-line reason, stop and ask).
On screen the markers are coloured: green done, yellow in progress or needs attention, red blocked or critical,
grey not started (D56). The file itself stays plain text.

### 3.5 Coexisting with user customizations (D36, D37)
- **Write footprint.** Rollcage writes only the Claude Code settings keys it needs (with the rules below),
  `~/.claude/rollcage/` and the project's `.rollcage/`. It never writes shell rc files, `PS1`/`PROMPT_COMMAND`,
  terminal or font config, git config, environment exports, `LS_COLORS` or `theme`. Every settings write shows a
  diff and keeps a backup, and uninstall undoes it byte for byte.
- **Statusline composition.** If a statusLine already exists, setup doesn't replace it. It records it, and
  Rollcage's statusline *composes* it:
  - only a **user or managed** statusLine is composed, never a project-scoped one: a project command is project
    code, which Rollcage never runs (ADR 0004). A project-scoped statusLine is left alone and `doctor` reports it;
  - Claude Code's statusline stdin JSON is passed through unchanged; the user's output is printed **verbatim**
    (colours, line count) and Rollcage's chips follow it; when the line is too narrow, Rollcage's chips drop
    first;
  - the user command gets a timeout (~300 ms): on timeout its last cached output is shown dimmed; on error its
    line is dropped and `doctor` warns;
  - a recursion guard (an environment marker) stops a user statusline that itself calls Rollcage from looping;
  - in managed environments the administrator sets the composed command (D4); Rollcage never edits managed
    settings;
  - uninstall puts the original statusLine back.
- **Other settings** (spinnerVerbs, outputStyle) are set only when empty; otherwise setup shows what it would add
  and asks for an opt-in. Sandbox settings are merged, never overwritten (§4).
- **Hiding chips:** `statusline.hide: ["branch", …]` hides any chip by id (e.g. the branch chip when the shell
  prompt already shows git).

### 3.6 Version support and `doctor` (D98–D100)
- **Minimum version (D98).** The minimum Claude Code version is the oldest one we have recorded hook fixtures for
  (S0.2). It ships in `compat.json` at the plugin root, and a unit test fails when it differs from the oldest
  folder under `test/fixtures/hooks/`. It is raised only with a CHANGELOG entry and a minor version bump. Below the
  minimum Rollcage is **inactive and loud**: gates don't run, because their inputs can't be trusted; every
  SessionStart prints `[rollcage] inactive · version: Claude Code X is older than Y, update Claude Code` (red) and
  the statusline shows a red chip. It never stays silent and never pretends to protect.
- **Newer versions are verified (D99).** On a version newer than any fixture set, Rollcage runs normally and
  validates every hook input against the fixture schema. A statusline chip and one SessionStart line say
  `[rollcage] checking · version: verifying Claude Code X (newer than tested)`. Once the core events (SessionStart,
  UserPromptSubmit, PreToolUse, PostToolUse, Stop) have all validated with no mismatch, the version is recorded as
  verified on this machine (`${CLAUDE_PLUGIN_DATA}`) and the note goes away; rarer events are still validated the
  first time they appear. A mismatch → `[rollcage] failed · version: Claude Code X changed <field>`: enforcement
  gates fail safe, advisory ones fail open (§3.1), details in `doctor`. *Assumed, not asked:* the core-event set
  as the "verified" bar. How a hook learns the Claude Code version is proven in S0.2.
- **`doctor` (D100).** Quick checks (Q below) run at SessionStart; `/rollcage:doctor` runs all of them.
  **Quiet when clean:** at startup and in the background only findings that need action are shown, through the
  D48 channel, once; passing and info results appear only in `doctor` and `/rollcage:status`. Output lists
  findings first, in D42 form with Next and the human route, then one "N ok" line per group; `--all` lists every
  check. `doctor` is **read-only**: it never changes state, and each finding names the command or human step that
  fixes it. No report or JSON mode in v0.1.

| Group | Check | Q | Fix pointed to |
|---|---|---|---|
| Runtime | Claude Code version: below min / verifying / verified / mismatch (D98, D99) | Q | update Claude Code |
| Runtime | Node ≥ 20 | Q | install Node |
| Runtime | `<home>`, `${CLAUDE_PLUGIN_DATA}` and `.rollcage/` writable (D154) | Q | permissions |
| Runtime | Hooks firing: SessionStart heartbeat written this session | | managed-environment guide (ADR 0009) |
| Runtime | Managed policy blocks plugin hooks or statusline (`allowManagedHooksOnly`) | | administrator, ADR 0009 |
| Session safety | Live permission mode is `plan` at start, `defaultMode` set (D88) | Q | Shift+Tab, `/rollcage:init` |
| Session safety | Sandbox on, or the opt-out shown (D41) | Q | `/rollcage:customize` |
| Session safety | Session cwd = project root, no `/add-dir` into another project (D40) | Q | a new session there |
| Session safety | Production-host signal and which one fired (ADR 0013) | | — (info) |
| Config integrity | Config files parse against schema v1, `version` known (D94) | Q | edit the file / migration note |
| Config integrity | Weakened keys not promoted on this machine (D91) | Q | `/rollcage:promote` |
| Config integrity | `rollcage.lock` checksums match for config and extensions (D92) | Q | `/rollcage:promote` |
| Config integrity | Extensions: `apiVersion` known, tests passed at promote (D96) | | `/rollcage:promote` |
| Display + state | User statusline composed: timeouts and errors today, a project-scoped one left alone (§3.5) | | fix the script, `/rollcage:customize` |
| Display + state | State files' schema version known (§8.4) | | upgrade Rollcage |
| Display + state | Active channel and build (ADR 0011) | | — (info) |
| Display + state | Engine errors since the last `doctor` run (§3.1) | | bug report |

### 3.7 Install, setup, init, update, remove (D124–D127)
One path, the same for everyone. Each command shows a diff and keeps a backup before any settings write (D36).

1. **Install** (once per user): `/plugin marketplace add <repo>` → `/plugin install rollcage`. The plugin is
   dormant in every folder until a project is initialized (§3.1). Updates come only through Claude Code's own
   plugin update (D126).
2. **`/rollcage`** in a project folder. With no user setup on this machine it runs **setup** first, then **init**.
   Both stay available as `/rollcage:setup` and `/rollcage:init` for re-runs.
   - **setup** (once per user): Node ≥ 20 check (missing → the D98-style red line, nothing written), experience
     and explanation questions (D28), the one-screen tour (D67), and the statusline: the user's existing one is
     recorded for composing (§3.5) and `statusLine` points at the stable stub (D125).
   - **init** (per project, refused in a home or root folder): writes `.rollcage/` and the local settings below,
     then goes straight into `/plan` on a new project (D122) or the adoption audit on existing code (§6). PLAN.md,
     NOTES.md and `docs/adr/` are written from templates when the first plan is approved, not before.
3. **A teammate's clone** has the committed `.rollcage/config.json` but no local settings. SessionStart says once
   `[rollcage] needs your OK · setup: this machine isn't set up for this project, run /rollcage`; the hub runs
   setup if needed and the local half of init (no new plan: the project's PLAN.md is used). Weakening config values
   wait for promote on this machine (D91).
4. **Update**: after Claude Code updates the plugin, the first session on the new version shows its CHANGELOG
   lines once (D48 channel) and migrates state forward after a backup (§3.3 schema version). An update during a
   step takes effect at the next session.
5. **Remove** (human-only `/rollcage:remove`, this project or `--everywhere`): restores every backed-up settings
   key byte for byte, removes the stub, then names `/plugin uninstall` as the last step. Project files
   (`.rollcage/`, PLAN.md, NOTES.md, ADRs) stay unless the user asks to delete `.rollcage/`.

| Written | Where | Scope | By | Undone by remove |
|---|---|---|---|---|
| plugin files | Claude Code's plugin cache | user | `/plugin install` | `/plugin uninstall` |
| profile, user config, settings backups | `<Claude config dir>/rollcage/` | user | setup | yes (`--everywhere`) |
| statusline stub | `<Claude config dir>/rollcage/statusline` | user | setup | yes |
| `statusLine` | user `~/.claude/settings.json` | user | setup | restored |
| `sandbox`, `permissions.defaultMode: "plan"` | `.claude/settings.local.json` | this person, this project | init | restored |
| `plansDirectory`, `showClearContextOnPlanAccept` (D151) | `.claude/settings.local.json` | this person, this project | init | restored |
| config (committed), local config, state, its .gitignore | `.rollcage/` | project | init | kept unless asked |
| PLAN.md, NOTES.md, docs/adr/ | project | project | first approved plan | kept |

Never written: the shared `.claude/settings.json`, CLAUDE.md (D23), shell, git or terminal config (D36).

### 3.8 Contracts (D155)
Every file and message one part hands another, versioned. Fields are only added within a version; a newer major
makes the reader advisory (never a crash); each row gets a contract test with fixtures in `test/contracts/` (S1).

| Contract | From → to | Format | Version | On error |
|---|---|---|---|---|
| hook input | Claude Code → dispatcher | stdin JSON, per event | Claude Code version, checked against fixtures (D98, D99) | enforcement gates deny, advisory fail open (§3.1) |
| hook output | dispatcher → Claude Code | documented hook JSON; messages in D42 form | Claude Code's | engine error → "run /rollcage:doctor" |
| statusline input / output | Claude Code → statusline → terminal | stdin JSON → text lines (§3.5) | Claude Code's | amber "degraded" chip |
| usage snapshot | statusline → budget gates | `{v, at, model, rateLimits: {five_hour, seven_day} or null, sessions: {<id>: {cost, at}}}` | `v: 1` | missing or unreadable = stale (D156) |
| config | human / promote → config | JSON, schema v1 (§3.2) | `version` | unknown key ignored with a notice; bad file → doctor |
| `rollcage.lock` | promote → config, launcher | `{v, config: {key: sha256}, extensions: {name: sha256}}` | `v: 1` | mismatch → stricter value applies (D91) |
| state files | engine → engine | JSON / jsonl (§3.3) | `v` per file or line | newer → advisory; corrupt → moved to `<name>.corrupt-<time>`, rebuilt or warn, doctor (D162) |
| events | engine → extensions, mod | `{apiVersion, event, at, sessionId, agentId?, lane?, data}` (§8.1) | `apiVersion: 1` | a listener's error never affects the gate |
| extension I/O | engine ↔ extension | manifest + JSON in/out (§8.2, D95, D96) | `apiVersion: 1` | timeouts and fail-safe per §8.2 |
| channel manifest | promote → launcher | `{v, buildId, createdAt, files: {path: sha256}}` | `v: 1` | bad build → fall back to stable, then release (§8.4) |
| PLAN.md steps | the record → parser | markdown fields (§3.4) | additive fields only | precise parser errors at approval |
| subagent brief / return | main session ↔ agents | §9.2 fields | additive fields only | a return missing a field is sent back once |
| lane fold | lane state → integrate | lane `usage.jsonl` + `events.jsonl` lines, tagged by lane | `v` per line | already folded → refused (D153) |
| agent status (D177) | engine hooks → statusline, status command, mod | `{v, agentId, type, label, step, lane?, folder?, startedAt, lastEventAt, openCommandSince?, now: {tool, target} or null, filesChanged: [path], tokens: {input, output, cacheRead, cacheWrite}, offset, endedAt?, result?: done or no-finding}` | `v: 1` | missing or corrupt → entry shows `unknown`, tokens from the ledger (D162) |
| progress line (D157) | agent → status views | one appended line in `PROGRESS.md`: `HH:MM · doing · files` | additive | missing → no `says` line |
| lane list (D177) | Claude Code → status views | `claude agents --json` | Claude Code's | fails → lanes from worktree state only, "lane list unavailable" |


### 3.9 Security and privacy (D159, D165)
- **Guards against:** Claude's mistakes (cutting corners, misreporting, drifting from the plan) and instructions
  planted in what Claude reads (repo files, web pages, tool output, subagent returns, cross-session messages)
  that try to get past a gate.
- **Out of scope:** a person with a shell on the machine turning Rollcage off (`--bare`, `--safe-mode`,
  `--disable-slash-commands`, `/plugin disable`, editing settings), a compromised machine, Claude Code itself.
- **Promise:** floors hold while the plugin is active; Rollcage is not tamper-proof.
- **Controls:** approvals only by the human routes (D140); Claude's edits to state denied (D150); extensions
  pinned by hash (D91); deny > ask > allow across every hook, so another plugin's or a mod's allow can't undo a
  deny; doctor warns about other hooks on ExitPlanMode and AskUserQuestion.
- **Privacy:** local only, no network or telemetry; transcripts read for usage fields only (D50); logs never hold
  a secret's value or prompt text (gate messages give file and line); production data never goes into fixtures.
- docs/SECURITY.md and docs/PRIVACY.md (D170).

### 3.10 Failures and recovery (D158, D162)
| Part | How it fails | What the user sees | Recovery |
|---|---|---|---|
| launcher | channel build broken or checksum fails | amber, one notice | falls back to stable, then release (§8.4) |
| engine dispatcher | uncaught error, bad hook input | amber "degraded"; doctor named once | floors keep blocking (floor core); other gates warn (D158) |
| floor core | its own crash | the call is held | `/plugin disable` is the manual path (D116) |
| gates | an error inside one gate | that gate's warning | the gate fails open unless it's a floor |
| config | unreadable or invalid file | notice + doctor | moved aside, strict defaults apply |
| state store | corrupt file, full disk, lock held | amber chip ("degraded" / "disk full"), notice | corrupt file moved to `<name>.corrupt-<time>`, rebuilt if possible; temp + rename keeps the old file whole |
| statusline | slow or failing user statusline, bad input | cached output dimmed, or dropped | doctor reports it (§3.5) |
| usage ledger | transcript missing or unreadable | "no usage data" in reports | token budgets fall back (D141) |
| skills, rules, agents | not loaded, a return missing a field | the step report says so | the brief is sent back once (§9.2) |
| lane sessions | lane crash, rate limit | the lane's step parks `[!]` | others go on; integrate lists the worktree (D163) |
| extensions, mod | timeout, error | a notice | per §8.2; a mod's error never affects a gate |
| Node | missing or too old | `[rollcage · advisory]` | floors held by settings deny rules (S0.7) |

Drills, each an `E<n>` in docs/JOURNEYS.md and a test in S1 (§14): crashed hook, corrupt state, full disk, two
sessions in one project (the second reads and plans, but can't start or mark a step), no Node.

### 3.11 Targets (D160, D161)
| Target | Number |
|---|---|
| Rollcage overhead per step | ≤ 10% typical, ≤ 25% heavy (D160) |
| always-on context | ≤ 3k tokens |
| hook latency | p95 < 80 ms; floor core < 40 ms |
| statusline render | < 200 ms, cached value past that |
| `plugin/` size | ≤ 2 MB |
| install to first interview question (R3) | ≤ 5 minutes of the user's time |
| Pro defaults | 1 write lane; checkpoint at 85% of five-hour use; a batch stops before a step that won't fit the window |
| Max | 2 write lanes, by config |
| log files | roll at 10 MB (D152) |

### 3.12 Versions, releases and support (D166–D169)
- **Versions (D166):** plugin.json `version` is MAJOR.MINOR.PATCH, raised on every release. Patch: fixes only.
  Minor: new commands, gates or keys, or a stricter default, each with a CHANGELOG line. A removed or renamed
  command, config key or file format keeps working for at least one more minor, with a once-per-session D42
  deprecation notice naming the new name; config and state migrate after a backup. Same before 1.0. A floor is
  never loosened in a minor or a patch.
- **A broken release (D167):** fixed forward with a patch as soon as possible. Until then the CHANGELOG entry and
  the README troubleshooting section show how to pin the previous tag (command confirmed in S0.3b) or stop the
  plugin with `/plugin disable`. The owner's daily use on `dev`/`stable` (§8.4) is the pre-release check.
- **Release check (D169), owner-run before each tag:**
  1. tests and typecheck green on the CI matrix (D164)
  2. the bundle rebuilt from a clean checkout matches the committed `dist/` byte for byte
  3. `claude plugin validate --strict` and `claude plugin tag --dry-run`
  4. overhead inside D160 on the scripted step; no R/E id without a test (D171)
  5. tier-1 scenarios once on Claude (D77, started by the human), including first run and adoption counted
     against R3 (D173)
  6. CHANGELOG entry with migration notes (D64) and deprecations (D166); `compat.json` = oldest fixtures (D98)
  7. demo re-recorded if the UI changed (D103)
  8. the owner runs `claude plugin tag` and pushes (D2)
- **Bug reports (D168):** a GitHub issue form (generated from brand.json in S7) asks for the pasted output of
  `/rollcage:doctor --all`, which never holds a secret's value, prompt text or an absolute home path (tested).
  Security issues go through docs/SECURITY.md instead (D170).

### 3.13 Pre-mortem (D138)
"It shipped and failed: why?" Each cause becomes a spike, an edge case, a decision or an accepted risk.
Weighed against Rollcage's stakes (D175): the owner's personal tool and a public showcase.
| # | Cause | Becomes | Where |
|---|---|---|---|
| 1 | Gates feel like nagging; users uninstall after the first blocks | decision (existing) + accepted risk: strict stays the default | D9, D25, D67, D145 |
| 2 | Shell edits slip past test-first and test protection | decision | D172, R67, E158 |
| 3 | Scope runs past the 5-week baseline | n/a at these stakes (D175, owner): build MVP first (D174), the rest as needed; the baseline is retro evidence | D104, D174 |
| 4 | The first run confuses newcomers | decision + accepted risk | D173 |
| 5 | A gate blocks valid work on an unusual stack | decision (existing) + edge case | D25, D44, E157 |
| 6 | A plan is accepted without a human in some mode (`-p`, bypassPermissions, auto) | spike | S0.2, D140 |
| 7 | Claude Code changes hook inputs | decision (existing) | D98, D99, D171 |
| 8 | Fixture upkeep outpaces one maintainer as Claude Code ships often | accepted risk: fixtures per adopted minor only, live checks between | D99, D171 |
| 9 | Hooks too slow or overhead over target | spike + decision (existing) | S0.7, D160, D161 |
| 10 | An engine bug blocks all work | decision (existing) | D158, D167 |
| 11 | The revert-check copy is too big for the disk or too slow | edge case | S0.5, E156 |
| 12 | A local backend runs hooks differently | spike | S0.8, D70 |
| 13 | No sandbox on the user's platform | decision (existing) | D12, D164 |
| 14 | No plan-limit data (API-key users) or a limit hit mid-step | decision (existing) | D7, D156 |
| 15 | The model drifts from the markdown rules in long sessions | decision (existing) | D32, D139 |
| 16 | Learning slowly weakens the profile | decision (existing) | D81 |
| 17 | Another plugin or hook approves or edits around Rollcage | decision (existing) | D100, D140 |
| 18 | The README promises more safety than hooks give | decision (existing) | D30, D159 |
| 19 | A name or trademark complaint | accepted risk: the unofficial notice, rename in one file | D15, D35 |
| 20 | The owner is unavailable; issues pile up | accepted risk: the stated stance, best-effort security | D134, D170 |
| 21 | The Pro weekly cap slows the build | accepted risk: human tasks move forward, budget features dogfooded early | D14 |

## 4. Workflow and gates

Phases: `uninitialized → adopting? → planning → plan-approved → step-active(Sx.y) → step-review →
(next step | sprint-review) → retro → (next sprint | postmortem) → complete`. On a production host the only phase is `incident` (§4.3).

| Gate | When | Severity | Behaviour |
|---|---|---|---|
| plan-mode | user prompt with planning intent; Edit/Write/Bash while `planning` or on design docs | warn / ask / deny | D88: sessions start in plan mode. *switch:* a planning command or state (`/plan`, `/continue` or `/step` on a PLAN.md planning item, phase `planning`; never typed wording, D119) while `permission_mode` ≠ `plan` → Claude is told to call EnterPlanMode before any other tool; the human approves with one click; declined → `[rollcage] notice · plan-mode: this is planning, switch with Shift+Tab` (D106). *Enforce* outside plan mode: writes during `planning`, edits to DESIGN.md / PLAN.md / `docs/adr/` that aren't part of the approved step, and Bash commands that write them. The plan file is always writable (D38) |
| approval | `/approve`, question answers, ExitPlanMode | records only | records human approval with the plan hash and covered steps from the three §5.3 routes only: ExitPlanMode, dialog answers, `/approve` (D119) |
| scope | Edit/Write | warn / ask / deny | file outside the active step's `Touches:`. Next step: Claude proposes a one-line `Touches:` amendment with a reason and the human approves it (any §5.3 route) → plan hash updated. A one-time override also works |
| tdd-red-first | Edit/Write on source; at step end, any source file changed another way (D172) | warn / ask / deny | needs a new/changed test in this step **and** an observed failing run before production edits. Red = assertion failure or missing new symbol (D43). File classes from adapter defaults + config globs, unknown = source (D44). Exempt: refactor steps (green before and after), docs/config/generated files, `spike` steps, characterization steps (§6), human override |
| test-integrity | Edit on tests; at step end, any test file changed another way (D172) | **ask** / ask / deny | removing assertions, adding skip/only/xfail, deleting tests, loosening snapshots → needs the human (coach asks too, D41) |
| discrimination | step completion | warn / ask / deny | basic provider: **revert check** (new tests run against the pre-change source in a sandboxed scratch copy and must fail) + test-smell lint. **Per-test verdict:** each new test that passes on the old code is named; the step can't be `[x]` until each is fixed or accepted by the human with a reason. Pluggable providers: mutation tools per stack, external test tools |
| anti-loop | after tool runs | warn / ask / deny | same failure 3× → stop, mark `[!]`, report what was tried. "Same" = same test id or command + normalized error signature (paths, line numbers, timings stripped); a different error resets the count |
| sandbox | session start, entering a step | **floor** | no enabled sandbox → refuse to start building; `/rollcage:init` offers settings (merge only, diff shown, never overwrites an existing sandbox config). Bypass: explicit human opt-out, any platform (D41). Also (D40): working directory isn't the project root (the folder holding `.rollcage/`), or `/add-dir` / `--add-dir` reaches into another project (a folder with its own `.rollcage/`, `.git` or `CLAUDE.md`) → no step starts until resolved or overridden once, with how to open a separate session there. `/add-dir` to a non-project folder → notice |
| secrets | Write/Edit | **floor** | high-confidence secret patterns → deny. Bypass: `/rollcage:override secrets "reason"` covers one match in one file, once (no `--step` / `--project`); fixture allowlists go through `/rollcage:customize` + promote |
| budget | spawning agents, Stop | warn 80% · **floor** 100% | step/sprint token budget: warning at 80%, hard stop at 100% in every profile; continuing needs a human-approved new budget (same flow as a scope amendment). Every profile: at ~85% of the 5-hour window Claude checkpoints (state, status log) and stops cleanly (D7). Fan-out cap |
| plan-checkbox | step start, step end, commit block | **floor** | D51, D118 (no commit block while the step is `[~]`): entering a step sets its PLAN.md marker to `[~]`; the step can't be reported done and the next step can't start until the marker is `[x]` (or `[!]` with the reason) and the sprint header agrees. The engine compares PLAN.md with the step state. Bypass: one human override with a reason |
| docs | step end | warn / ask / deny | PLAN.md status/progress log + NOTES.md entry before `[x]` |
| postmortem | project complete, new sprint after the last one | **floor** | D49: after the last sprint's retro, the project can't be marked complete and no sprint can start until `/rollcage:postmortem` has written the postmortem and the human has approved it, and PLAN.md has been closed out (§4.4, D108). No bypass |
| report | step end | warn / ask / deny | report shape: built / tests + plain-English notes / how to try it / files / decisions / commit block. Missing parts → the Stop hook sends Claude back once to finish it; blocks `[x]`. D84: each item of the approved plan marked done / skipped (reason); a skipped item blocks `[x]` until accepted. Then "What we learned working together" (D46 amended) and an "Any feedback?" line (D87) |
| context | step end, high context | **floor** at step end | the next step can't start until `/clear` (D32). Mid-step "high context" prompt stays advisory. D116: `/continue` at a step boundary says `run /clear, then /continue` |
| time | step active, step end | **off by default** | D53, opt-in with `time.alerts: true`: notice when active time passes the estimate; at 150% needs your OK to re-estimate, split or carry on. Actual vs estimate always appears in the step report |
| static-checks | step end | warn / ask / deny | D58: a clean lint + typecheck run (adapter commands, Claude runs them in the sandbox) seen after the last edit. Only new problems count against the recorded baseline (re-baselined only at a retro). No tools → notice suggesting a step to add them |
| deps | Edit/Write on a manifest, install commands | **ask** / ask / deny | D59: a package not in the step's `Deps:` → needs your OK, shown with name, version, licence (lockfile), dev/runtime and Claude's reason |
| debug-leftovers | step end | warn / ask / deny | D60: adapter patterns on lines added this step. Allowed: `debug.allow`, an inline `keep: <reason>`, a TODO also recorded in NOTES.md or the plan |
| cleanup | step end | warn / ask / deny | D117: after the step skill's cleanup checklist (tidy pass, stray files, processes and resources, spikes and mockups): files the step created outside `Touches:` and the declared layout, and processes Rollcage recorded as started and still running. `keep: <reason>` in the report exempts a file. The report has a `Cleanup:` line |
| step-size | plan approval, step end | warn / ask / deny | D61: plan: > 4 h or > 8 `Touches:` → "split?". Step end: > 400 changed lines (tests, generated excluded; from snapshots) → accept or split |
| regression | Edit/Write on source in a `fix` step or after a bug is found; at step end, any source file changed another way (D172) | warn / ask / deny | D62: a repro test that names the bug, fails on the symptom first (D43), passes after; protected by test-integrity. Exempt: human override with a reason |
| review | step end | warn / ask / deny | D63, §4.2: reviewer or self-review against the step's lenses; findings fixed or accepted with a reason before `[x]` |
| breaking | step end | **ask** / ask / deny | D64: public-surface change not declared in `Breaking:` → needs your OK; any break needs a CHANGELOG entry with a migration note |
| data-safety | Bash, Edit/Write on migrations and test config | **ask** / ask / deny · **floor** for prod | D65: destructive data commands ask in every profile; a target in `data.production` is denied (one-time override per command); migrations need a rollback or an "irreversible because" note + backup step |
| prod-host | session start, Bash, extension load | **floor** | D66, §4.3: on a production host no step starts; only `/rollcage:incident "reason"` (human-only). No other bypass. D78: test commands denied there even in incident mode; extensions without `prodSafe: true` don't load |
| blast-radius | Edit/Write on source, step end | warn / ask / deny | D72: code used from outside the step's `Touches:` → names the dependents; their tests always run before `[x]` |
| architecture | Edit/Write on source | warn / ask / deny | D74: once `architecture.adapters` is declared, an I/O or third-party import outside the adapter folders, or the core importing an adapter → flagged. Undeclared → advice only |
| comments | step end | warn / ask / deny | D75: on lines added this step: restating code, AI narration, changelog comments, commented-out code. `keep: <reason>` exempts |
| code-standards | step end | warn / ask / deny | D76: swallowed errors, nondeterministic tests (sleeps, real network, real clock, unseeded random), hard-coded config or secrets in logs, dead code, unformatted files, files outside the declared layout (notice) |
| learning-integrity | proposal creation, loading the profile and learned rules, Edit/Write on them | **floor** | D81: a line outside the learning allowlist is neither loaded nor written; the message names the file and line. A line must sit in an allowlisted section and must not name a gate id, profile or severity, or match a disable pattern (skip / stop / disable / ignore / don't + an enforcement word: test, gate, review, approval, check). No override; enforcement changes go through `/rollcage:customize` + promote (D57) |
| spike-first | step start | warn / ask / deny | D82: a step whose `Depends:` names a spike can't start until that spike is `[x]` with a `Finding:`. A disproved assumption sets the dependents `[!]` and reopens planning in plan mode (D38). Source importing from `files.spikes` is flagged |
| design-ready | step-breakdown approval (plan approval when there are no spikes) | warn / ask / deny | D138: every D135 area closed or `n/a, why`; every journey walked (D136); a pre-mortem whose causes are each a spike, edge case, decision or accepted risk; every `R<n>` and `E<n>` in at least one step's `Covers:`, and every build step covers one. Names what is missing |
| self-protect | Edit/Write/Bash | **floor** | live Rollcage config/extensions/plugin files → deny. No override; human route: stage with `/rollcage:customize`, then `/rollcage:promote` |

**Severities** (D9, D41): `warn / ask / deny` = coach / guided / strict. A **floor** denies in every profile; its
bypass is narrower than a normal override (see each row). Floors exist where a mistake is costly or the gate guards
the guardrails themselves (ADR 0012). An **ask floor** asks in every profile (coach asks too) and denies in strict:
`test-integrity`, `deps`, `breaking`, destructive `data-safety`.

**Messages** (D42): every message starts with `[rollcage]` and one verb. A block, as the human sees it (styled per
§12; Claude gets the same text plain):
```
[rollcage] blocked · scope: src/x.ts is outside S2.3 Touches
  → Next: Claude proposes a Touches amendment for you to approve
  → Override (human): /rollcage:override scope "reason"
[rollcage] needs your OK · test-integrity: removes 2 assertions in parse.test.ts
[rollcage] warning · tdd-red-first: no failing test seen yet for S2.3
[rollcage] notice · /add-dir docs/shared is not a project, allowed
```
Whether each hook output channel shows ANSI colour is checked in S0.2/S0.4; a channel that strips it shows the
plain form.

### 4.1 Background results (D48)
Covers background test runs and revert checks, parallel lanes and subagents finishing, budget thresholds, a
channel build switch or fallback, `doctor` findings and an approval window expiring. Each result is appended to
`.rollcage/state/notices.jsonl` with a `shown` flag. Delivery, first that works:
1. **Statusline chip**, live: `✓ lane-2 done` (green), `✕ revert check: 2 tests` (red), amber for warnings. It
   stays until the user has had one prompt to see it, then clears.
2. **One-shot line** at the next prompt or tool call, when there is no Rollcage statusline (managed environment
   without one, editor surfaces, chip hidden); marked shown and never repeated:
   ```
   [rollcage] failed · revert check: parse_empty, parse_crlf pass on the old code
     → Next: /rollcage:why discrimination
   [rollcage] done · lane-2 finished S2.4 (3 files, tests green)
   ```
3. **Never lost:** `/rollcage:status` and the step report list every result, shown or not.

Quiet by default: failures and warnings always show; several successes collapse to
`[rollcage] done · 3 background results → /rollcage:status`. Failures also go to Claude as plain text so it
reacts instead of carrying on; successes only when they matter to the current step. Whether the statusline can
refresh on a background event, or only on the next message, is spike S0.4.

Every gate has an id, events, a severity per profile, a *why* and a *what to do next* message, tests and docs.

**Test tiers** (D79): during a step Claude runs `tests.critical` plus the tests of the touched and dependent areas
(D72); the full suite runs before `[x]`, so a faster loop never means a missed regression at the end.

### 4.2 Review lenses (D63)
- **Core**, always: correctness and edge cases · security (input, authz, secrets, injection) · error handling · test
  quality (discriminating, plain-English notes) · simplicity (no dead code, no speculative abstraction) ·
  readability (D75: names, layout, "why" comments where the code isn't obvious) · reuse (D73: shared only for the
  same knowledge; dependents covered).
- **Triggered** by `Touches:` and diff signals: performance (I/O or queries in loops, hot paths) · concurrency (async,
  locks, shared state) · data (migrations, schemas, deletes → D65) · API compatibility (public surface → D64) ·
  accessibility (UI files) · i18n (user-facing strings).
- At planning, each step's `Lenses:` line names the triggered lenses and how each is covered. At step end the
  reviewer subagent (read-only) checks the diff against them; with `review.mode: auto` (default) it runs only when a
  lens is triggered or the diff is over half `stepSize.maxLines`, otherwise Claude self-reviews against a checklist
  and the report says so.

### 4.3 Production hosts: incident mode (D66, ADR 0013)
- **Detection**, local only (no network, D18). Certain: hostname in `production.hosts`, the admin marker file
  (`production.markerFile`), a managed-settings flag. Uncertain: `NODE_ENV`/`APP_ENV`/`RAILS_ENV`/`ENV` =
  `production` → Rollcage asks once whether this machine is production and remembers the answer per machine.
- **On a prod host** no planning or building step can start (floor). `/rollcage:incident "reason"` (human-only)
  opens an incident session: read-only by default; every write or command that changes state asks, even in auto
  mode; red `PROD` chip all session.
- **Incident note** `.rollcage/incidents/<date>.md`: reason, timeline, commands run, what changed, follow-up
  `fix` steps. A fix found there goes back into the normal workflow on a dev machine with a regression test (D62).
- **No tests on prod** (D78): test commands are denied on a prod host in every profile, incident mode included.
  Extensions load there only with `prodSafe: true` in their manifest (default false).

### 4.4 Retro and postmortem (D49, D108)
One template for both. The engine fills the tables from the state store and the usage ledger; Claude writes the
text. A retro covers one sprint: `docs/retros/S<n>.md`, about half a page. The postmortem covers the project:
`docs/POSTMORTEM.md`, about one page (generated tables plus at most ~40 lines of text). Both are committed and
both end with "Any feedback?" (D87).

| # | Section | Retro (one sprint) | Postmortem (whole project) |
|---|---|---|---|
| 1 | Summary | 3 lines: what shipped, estimate vs actual, verdict | the same for the project |
| 2 | Plan vs outcome | against the interview's closing summary (§7 step 12): decisions held or reversed and why, risks caught early, spikes and assumptions that held or failed | the same across the whole plan |
| 3 | Estimate vs actual | table per step (D53, generated), plus the rework ratio, `[!]` replans and dev-time questions (D123) | table per sprint with the error and rework trends (generated) |
| 4 | Went well / went badly | up to 5 each, with evidence | patterns across sprints (below) |
| 5 | Usage | sprint table, work vs overhead by source (D50, generated) | the full `/rollcage:usage` summary |
| 6 | Learning | the human decides each item: practice candidates (promote, keep, drop), D47 proposals, questions parked during the sprint (D54), "Assumed, not asked" items (D85), baseline re-checks (D58) | what was promoted overall and what it changed |
| 7 | Carry forward | open issues for the next sprint, what to do differently | open issues, what to do differently next project |
| 8 | Future updates to consider | ideas routed during the sprint (D87), scope that was deferred | the list for the next version, from all sprints |

**Across sprints, not a copy.** The postmortem takes its numbers from the retros, but its text looks for what
only shows across sprints: the trend in estimate error, gates that blocked again and again, recurring rework,
decisions reversed late, interview questions that paid off. A section that only repeats a retro is rewritten. A high rework ratio is traced back to the planning
question that would have caught it (D123).
When there's no pattern, the section says so and names the data it checked.

**Close-out.** After the postmortem is approved, the final action is to update PLAN.md so it holds the final
state. Every marker is final (`[x]`, or `[!]` / dropped, with the reason), every sprint header shows its actual
hours, and a "Project complete" section before the progress log gives the outcome in 3 lines, links to
POSTMORTEM.md and the retros, and lists the future updates. Then comes the last progress-log line. The phase
becomes `complete` only after this (postmortem floor).

## 5. Human control

### 5.1 Human-only commands
`/rollcage:approve`, `:override`, `:promote` (incl. `--accept`, D57), `:integrate`, `:incident` (D66), `:remove` (D125), `:pause` (D146), and the setup choices that weaken enforcement.
They are skills with model invocation disabled, and the UserPromptSubmit hook confirms they came from the user.
Every session starts in plan mode (D88), so leaving it always takes a human plan approval.

### 5.2 Overrides
`/rollcage:override <gate> "<reason>"` covers the next blocked action. `--step` covers the current step,
`--project` changes config (through promote). Every override is logged and listed in the sprint report.

### 5.3 Approvals (D10, D34, D119)
Approval can only come from things the model cannot produce, and never from reading the user's wording:
1. **ExitPlanMode acceptance** in the UI.
2. **Answers in Claude Code's question dialogs** (PostToolUse on AskUserQuestion), e.g. a `[rollcage]` question
   with the pending item's steps as options.
3. **`/approve`** (human-only command, §5.1), optionally with step ids: `/approve S2.3 S2.4`.
An approval stores the plan hash and the covered steps. Changing a step's `Touches:` or scope needs a new approval.
Pending approvals (a plan, a `Touches:` amendment, a new budget, a D84 skipped item, a D61 size OK, a D57 accept)
are always asked as a dialog, so the user never has to know a command to approve. Typed "go ahead" approves
nothing; Claude raises the dialog instead. (The approval word and the conversational phrase list, D27 and D89,
were removed by D119.)

### 5.4 Commands first (D114, D119)
Commands are the only way in. Bare `/rollcage` is the hub: with no initialized project it runs setup/init; in a
project it prints one status line and asks a `[rollcage]` menu question (Continue · Step · Status · Plan · Doctor ·
Customize · Help). Everyday commands have bare names, used when no other command has the name; `/rollcage:<name>`
always works and `doctor` warns on a collision:
- `/plan`: planning, in plan mode (D38, D106).
- `/step`: development's counterpart. Starts the next approved step: marker `[~]`, the D97 opener, then the step
  card (Goal, Touches, Done when, last test result, files changed since the step started, usage left). With a
  spike group or independent steps it proposes subagent lanes (D121).
- `/continue`: resumes from disk in any state (D116).
- `/status`, `/doctor`, `/later`.
Nothing is detected from free text: no planning-intent wording, no typed approvals (D119). The user is steered by
the plan's own prompts (every report ends with the next command) and by plan mode.

### 5.5 Pause (D146)
`/rollcage:pause "reason"` (human-only) turns off every gate except the floors in this project, for throwaway
experimenting. It is refused while a step is `[~]`. It lasts until `/rollcage:resume` or the end of the session
(`/clear` keeps it). An amber `paused` chip shows the whole time. At resume, Rollcage lists the files changed during
the pause as unchecked, and the next step's report names any of them it touches. Every pause, with its reason and
length, goes in the sprint report.

## 6. Adoption mode (existing projects)
Running `/rollcage:init` in a project that already has code:
1. **Stops feature work**: phase `adopting`, only plan/report files are writable.
2. **Estimates, then asks** (D55): files are counted first (Glob only, no explorer cost); the human sees a token
   estimate and the cap (default 150k, `adoption.auditBudget`) and approves. Repos larger than the cap allows are
   sampled, and `docs/ADOPTION.md` lists what was skipped.
3. **Audits the repo** with explorer agents (small model, read-only) against the checklist (§6.1) →
   `docs/ADOPTION.md`: one row per check with result, evidence and tier.
4. Drafts **Sprint 0 "bring up to standards"** as a PLAN.md checklist: critical items first (§6.1), then checklist
   order (safety → tests → docs → hygiene), each step with an estimate (D53). At approval the human confirms or
   demotes each critical item and may reorder.
5. Remediation adds **characterization tests** for existing untested code. They pass by design, so they are
   exempt from red-first, but they must pass the discrimination check.
6. Existing failing tests are recorded as a baseline: they don't block, but new work can't add failures.
7. At the Sprint 0 retro, the checks for items marked fixed run again (only those); ADOPTION.md gets a
   before/after table. A full re-audit runs only on request.

Feature work resumes once Sprint 0 is approved, or after a recorded human **"adopt as-is"** (reason required).
After adopt-as-is, open critical items stay in an amber `adopt` chip and in every sprint report until fixed; the
secrets and sandbox floors apply regardless.

### 6.1 Audit checklist
| # | Check | How | Critical when |
|---|---|---|---|
| **Safety** | | | |
| A1 | Sandbox enabled, session at project root | same check as the sandbox gate | no sandbox |
| A2 | Secrets in the working tree | secrets-gate patterns | any match |
| A3 | Secrets in git history | Claude can't run git (D2): ADOPTION.md gives the human a scanner command; the result is recorded, "not checked" until then | any finding |
| A4 | `.gitignore` covers env files, build output, `.rollcage/state/` | read | — |
| A5 | Existing Claude setup: CLAUDE.md, `.claude/rules`, settings, hooks, statusLine that conflict or overlap with Rollcage | read; reported, never changed without opt-in (D36) | — |
| A6 | Running on a production host | prod-host detection (§4.3) | yes |
| **Tests** | | | |
| B1 | Stack and test command | stack adapter, else asked once | — |
| B2 | Test baseline: pass / fail / none | test-runner subagent in the sandbox (ADR 0004) | failing tests |
| B3 | Untested critical code | rubric §6.2 + human confirmation | confirmed items |
| B4 | Untested code, everything else | test map per module | — |
| B5 | Coverage | used if already configured (run in the sandbox); if not, Sprint 0 recommends the stack's coverage tool as a step (new dependency → approval) | — |
| B6 | Test-quality smells | the discrimination gate's smell lint | — |
| B7 | CI exists and runs the tests | read CI config | — |
| **Docs** | | | |
| C1 | README says how to run and how to test | read | — |
| C2 | Plan, notes and ADR files | templates offered | — |
| **Hygiene** | | | |
| D1 | Dependencies: lockfile committed, unpinned or abandoned-looking versions | read only, no network | — |
| D2 | Lint and typecheck configured | stack adapter detection | — |

"Untested" = the adapter's static test map (a test imports the file or follows the naming convention), plus
coverage data when the project already has coverage set up. A static map can't see indirect coverage;
ADOPTION.md says so.

### 6.2 Critical untested code rubric
Code is a **candidate** when it is untested and matches at least one category: auth & permissions · money
(payments, billing, prices) · data deletion & migrations · secrets & crypto · parsing outside input (requests,
uploads, CLI args, deserialization) · public entry points (routes, CLI commands, exported API).
Each candidate lists its path, category and evidence (name, import or path pattern). Only candidates the human
confirms count as critical. Heuristics miss oddly named code; ADOPTION.md says so.

## 7. The design interview (`/rollcage:plan`)
The standard way Rollcage plans anything non-trivial. It runs in plan mode.

**No surprises, visible value (D67).** `/rollcage:setup` shows a one-screen tour of the workflow (interview →
approve → small tested steps → retro) and why planning comes first. A full interview runs only for a new project,
a feature of more than one step, a change to a recorded decision, or adoption; a small change gets a one-step plan
with stated assumptions and approval in one dialog; every gate still applies (D145). Rollcage says which case it chose and why, and the user can switch. Every
interview opens with a preview; the depth (quick: 1 round · standard · thorough) is suggested from the work's size:
```
[rollcage] notice · plan: standard interview, ~3 rounds, ~10 questions, ~15 min, ~40k tokens
  → It asks about choices that would cause redesigns later. Change depth: quick · thorough
```
1. **Problem, solution, name first (D122).** Round 1, question 1 is always "What problem are you trying to solve?
   What solution do you want to build?". On a new or barebones project the next question settles the **name**,
   before any architecture: a few options with a check against existing projects, and the single-source name
   pattern (D35) offered so a later rename stays cheap. An existing project's name is shown as "assumed: <name>".
2. **Coverage (D135, D127).** Before the design closes, the interview has covered 12 areas: problem and users,
   journeys, parts and boundaries, contracts, data and state, edge cases, failures and recovery, security and
   privacy, targets (as numbers), lifecycle, testing, operations. Lifecycle means how the product is installed, set
   up, updated and removed. One not answered is an open question; one that doesn't apply is listed as
   `assumed: n/a, <why>`. The closing summary lists the four with their answers.
3. **Explore first, ask second.** Read the brief, code, configs and constraints. Open with "findings that shape
   the design": the things that would cause redesigns later. The first round also asks what the user already
   knows they'll want later, so it's planned now (D54). Every open question settled here is one a subagent won't
   hit during development (D121); the rework ratio (D123) shows how well this worked.
4. **Rounds of at most four questions.** Every option states its tradeoff; the recommended option comes first and is
   marked; the user can always answer in their own words. Rounds go top-down in fixed layers (D137): problem, users, name → journeys → parts and
   boundaries → contracts and data → edge cases, failures, security, targets → lifecycle, testing, operations →
   details. A layer closes before the next opens; inside a layer, order by blast radius. A detail raised early is
   noted in one line under its layer; one that could change a higher layer becomes a spike.
   Each round shows "Round n of ~N". Questions the repo, config or the user's profile (D47) already answer are
   skipped and listed as "assumed: …".
   Every round offers **"use the recommended answers for the rest"**: those are recorded as defaults and listed
   for review at the first retro.
   The last question of every round is the fixed **Feedback or side notes?** question (D90), so a round has at
   most 3 design questions.
5. **Feedback** (D52, D90): through the round's last question, "Feedback or side notes?"; after the last round it
   is asked with the closing summary. **Before the first round** (and before every step, D97) one fixed question:
   "Before we start: are there any other changes or considerations to handle before or after this task?"
   Options **Continue** / **Exit**; anything to handle goes in Other, starting with `before:` (handled first) or
   `after:` (noted for the step end) (D107), so tangents come out before the user is committed to a session. No
   option ever needs typed text: text always goes in Other. `/continue` resumes from any state (D116): it
   rebuilds from disk, gives the recap (D83), asks the opener and switches into plan mode when the item is planning
   (D106). Mid-step it resumes in place; at a step boundary it asks for `/clear` first.
6. **Answer the user's questions in plain language** inside the plan.
7. **Decision log**: numbered decisions with status and a one-line why. Free-text answers are recorded faithfully;
   conflicts with earlier decisions are surfaced, not silently resolved. Assumptions Claude made are marked
   "Assumed, not asked" (D85).
8. **Living plan file** updated after every round, with a shrinking open-questions list and the interview status
   for resuming (D83).
9. **Honest pushback** when an answer creates a risk, with options.
9b. **Walk every journey (D136).** Before approval Claude walks each journey through the parts: which part acts,
   which contract carries it, what data changes, what can go wrong. Each step's edge cases, business logic
   (limits, empty, duplicate, out of order, concurrent, partial, permissions, time zones, rounding, units) and
   general (bad input, network or disk failure, interruption, scale, platform), get an `E<n>` with the decided
   behaviour; every gap is a question for the next round.
10. **Risky assumptions → spikes** (D82). The plan lists what it takes on trust; each item becomes a spike at the
   start of the plan, and the build steps that rely on it list it in `Depends:`. None → `No spikes: <why>`.
   Build steps that depend on a spike are not written yet: they come after the findings (D104).
11. A **plan-critic** pass (strong model, brief, read-only) before approval.
12. A **closing summary**: decisions made, risks caught early ("X would have caused rework in S3"), assumptions to
   watch, and the spikes with their assumptions. Retros and the postmortem compare what happened with it (held / reversed), so the value of planning
   is visible, and D47 learns which questions matter.
13. On approval (only when no open questions remain, D54): `docs/DESIGN.md`, `docs/PLAN.md`, `docs/adr/`,
   `NOTES.md`; then a "⟲ clear" prompt. The plan holds the final text, so this is the only approval (D86); then
   "Any feedback?" (D87). With spikes: the approved plan starts with the spikes. After their findings, Rollcage
   writes the steps in the §3.4 format, with estimates and `Covers:`, from the full plan, runs a
   pre-mortem ("it shipped and failed: why?") and the `design-ready` check (D138), and asks for a second approval
   of the steps (D104). A plan with `No spikes:` writes its steps at once (one approval).
`/rollcage:plan --quick` (the quick depth) does one round without ADRs for small features.
During development there are no interview rounds (D54): non-blocking questions are parked in the step report for
the retro.

**Ideas (D87, reverses D68).** A new idea is settled while it's fresh, never parked. Raised mid-step, it gets one
line and goes into the step report; the step carries on:
```
[rollcage] notice · idea noted: "support monorepos" → handled after S2.3
```
After the step it is settled in plan mode: a small idea is decided at once, a larger one becomes a new item or step
in the sprint plan. An idea that changes the active step sets it `[!]` and reopens planning. Instead of more
questions, an "Any feedback?" line ends every step report, retro and postmortem, and follows plan approval. In an
interview, ideas come through the Feedback or side notes question (D90).

**Later notes (D115).** During a long run, `/later <text>` or a message starting `later:` is saved without
reaching the model, so the run isn't steered:
```
[rollcage] notice · saved for step end: "check the Windows path case"
```
Notes and mid-step ideas share `.rollcage/later.md` (survives `/clear`) and the `later N` chip; the step report
settles each one by the routing above.

## 8. Hackability

### 8.1 Events (versioned, `apiVersion: 1`)
`session.start`, `phase.changed`, `plan.approved`, `step.started`, `test.red`, `test.green`, `gate.decided`,
`budget.warn`, `step.done`, `sprint.done`, `promote.*`, `usage.recorded`.

### 8.2 Extensions
Folders in `~/.claude/rollcage/extensions/` (user) or `.rollcage/extensions/` (project), each with an
`extension.json`, an optional executable in any language (JSON on stdin → JSON on stdout, same shape as Claude
Code hooks) and **its own tests**. Interfaces frozen in v1: `Gate`, `StackAdapter`, `TestProvider`, `StatusChip`.

**Manifest v1** (D96):
```json
{ "name": "jest-mutation", "version": "1.0.0", "apiVersion": 1,
  "description": "Mutation-based discrimination for Jest",
  "exec": ["node", "main.js"],
  "events": ["step.done"],
  "contributes": { "gates": [], "adapters": [], "testProviders": [{ "id": "stryker", "ops": ["discriminate"] }],
                   "skills": [], "chips": [] },
  "tests": { "argv": ["node", "--test"] },
  "prodSafe": false }
```
`exec` is an argv relative to the extension folder (absent = markdown-only). `events` are §8.1 events;
`contributes` lists what the extension adds. `prodSafe` (default false) lets it load on a production host (D78).
- **Run boundary** (D92, ADR 0018): the executable runs from a hook only when it has been promoted on this machine
  and its `rollcage.lock` checksum matches. It never runs tests or builds; a run it needs is returned as a `run`
  command (§8.2.1) for Claude's sandboxed Bash. Promoted code counts as human-approved, not as project code.
- **Timeouts** (fixed, not config): 500 ms on tool-path hooks (PreToolUse, PostToolUse), 5 s at step end, Stop and
  background events. On a timeout or error, enforcement gates fail safe (deny), advisory ones fail open, and the
  statusline chip turns amber.
- **Severities:** extension gates follow the profile and `gates.<id>`; they can never be floors (ADR 0012).
- **Tests:** an extension with `exec` needs `tests`. Claude runs them in the sandbox at promote, and they must
  pass. A markdown-only extension needs the tier-0 lint (D77) instead.
- **Versioning:** `apiVersion: 1` is frozen; additive optional fields only. An unknown `apiVersion` disables the
  extension with a notice.

### 8.2.1 `TestProvider` (D8, D95)
Transport, same as every extension: `{apiVersion, op, phase, project: {root, stack}, input}` on stdin →
`{ok: true, output}` or `{ok: false, error}` on stdout. Every op is optional.

| Op | Input → output |
|---|---|
| `detect` | `{files}` → `{applies, confidence, stack?}` (read-only, runs in the hook) |
| `map` | `{changed}` → `{tests: [{file, id?}]}`: area → tests for D72 and D79 |
| `generate` | `{step, targets}` → `{run}`; then `phase: "result"` → `{created: [files], notes}` |
| `discriminate` | `{newTests, baseline}` → `{run}`; then `phase: "result"` → `{verdicts: [{test, discriminates, why}]}` |
| `report` | `{stdout, exitCode}` → `{passed, failed, skipped, failures: [{id, message}], notes: [{id, plainEnglish}]}` |

`run = {argv, cwd, timeoutMs, env?}`. Two phases (D95): the op returns `run`, Claude executes it with sandboxed
Bash, the hook observes the output and calls the op again with `phase: "result"` (ADR 0004). Files a provider
creates go through the normal gates (red-first, test-integrity, scope). Built-in adapters use the same shape.

### 8.3 Self-modding
`/rollcage:customize "…"` (D45) → Claude writes the extension or config change into the stage
(`~/.claude/rollcage/stage/`) with tests → the human runs `/rollcage:promote` → diff + extension tests → live.
`rollcage.lock` pins extension checksums; a changed checksum disables the extension until it is promoted again.
Text in a repo can never change gates; only human-promoted config can. The committed project config is no
exception: its weakening values are pinned per machine through the same promote flow and lock (D91).
**Standards-impact check** (D57, ADR 0014): at stage and at promote, each change is compared with the core
standards. Weakening a floor is refused; any other weakening is confirmed one by one, with a reason:
```
[rollcage] needs your OK · promote: 2 standards weakened
  ⚠ tdd-red-first: src/legacy/** becomes exempt
  ⚠ step-size: maxLines 400 → 1200
  ✕ secrets: refused, floors can't be weakened (ADR 0012)
  → Accept each: /rollcage:promote --accept tdd-red-first "reason"
```
`--accept-all "reason"` exists for many changes with one umbrella reason; it isn't recommended and says so.
Accepted weakenings stay listed in `/rollcage:status` and every sprint report until reverted. Changes that only
strengthen standards promote as before.

### 8.4 Developing Rollcage while using it (D39, ADR 0011)
Two windows: a **product window** (another project, built with Rollcage enforcing) and the **Rollcage window**
(this repo). Changes made in the Rollcage window should reach the product window in near real time, but only after
a human promotes them.
- **Channels:** `release` (the installed plugin), `stable` (last-known-good promoted build), `dev` (newest promoted
  build). Each project picks one with `channel` in `.rollcage/config.local.json`. The product window uses `dev`;
  the Rollcage repo uses `stable`, so a broken dev build can't lock out its own fix.
- **Flow:** the Rollcage window builds `dist/engine.js` + markdown and runs the tests → the human runs
  `/rollcage:promote dev` (human-only, D19) → the build is copied to a channel folder Claude can't write
  (`~/.claude/rollcage/channels/dev/<build-id>/`, with a manifest + checksums) and a `current` pointer flips
  atomically. A dev build that has proven itself is promoted to `stable`; `/rollcage:promote rollback` flips the
  pointer back.
- **What goes live when:** the engine (gates, statusline, config) runs as a fresh process per hook, so a new build
  applies at the **next tool call or statusline refresh**, with no restart. Rules injected at SessionStart apply
  after the next `/clear`. Skills, agents and the output style need a plugin reload or a new session (spike S0.3b).
  `hooks.json` subscribes to every event once and the dispatcher routes internally, so adding gates never needs a
  `hooks.json` change.
- **Loading:** the plugin's hook entry is a tiny, stable **launcher**: read the project's channel → resolve
  `current` → run that engine. It only reads channel folders written by the human promote flow and verifies them
  against the manifest checksum. A missing or bad build falls back to `stable`, then `release`, and the statusline
  goes amber. (Spike first, S0.3b: whether `--plugin-dir` hooks run under `allowManagedHooksOnly`; if they do, the
  product window can use `claude --plugin-dir <channel>` instead.)
- **Visibility:** a channel chip (`dev 3f2a · 2m`) in the product window's statusline. After a switch, a one-line
  notice at the next prompt: "Rollcage dev build 3f2a is live: <changelog line>".
- **State safety:** state files carry a schema version; a dev build never migrates state in place without a
  backup, and an older build reading newer state goes advisory instead of crashing.
- **Kill switch:** `/rollcage:promote rollback` or `channel: stable`; `claude --no-plugins` as a last resort.
- Each window stays in its own sandboxed session (D40); the channel folder is the only thing they share.

## 9. Parallel work with subagents
A subagent is a separate Claude with its own clean context, a narrow job, limited tools and its own model. It
returns only a summary. It keeps the main context small and lets independent jobs run at once, but it spends the
same usage limits (agent teams roughly 7× tokens).

| Agent | Model | Tools | Job |
|---|---|---|---|
| explorer | small | read-only | "where is X / how does Y work" |
| test-runner | small | test commands, read | run tests, return counts + failures only |
| reviewer | standard | read-only | diff vs Done-when + review lenses |
| plan-critic | strongest, briefly | read-only | missing edge cases, contradictions, untestable criteria |
| builder | standard | write | one step in place, in the background (D132); parallel write lanes are lane sessions (D147) |

**Lane planner** (`/rollcage:sprint parallel`): steps with no dependency path between them and non-overlapping
`Touches:` become lanes → the user sees the lanes and a cost estimate → approval → Rollcage prints the `git worktree add`
commands, the human runs them, Rollcage copies the local settings in and starts one Claude Code session per lane
(D147, ADR 0020), with every gate applied → green lanes → the human runs `/rollcage:integrate`
(prints merge commands for `git: human-only`, merges for `git: agent`) → the full suite runs on the result.
Each lane keeps its state in its own worktree; integrate folds usage and events into the main project (D153).
Default cap: 1 write lane on Pro, more on higher plans.
**Lane safety (D163):** lanes with overlapping `Touches:`, or naming the same shared resource `res:<name>` (a port,
a test database, `.env`), run in sequence. After integrate the full suite runs on the main tree before any lane
step is `[x]`; merges go in plan order. A failed lane parks only its step `[!]`; integrate lists leftover
worktrees with the human's remove command. A wave starts only if its estimates fit the five-hour window left
minus the checkpoint margin; at a rate limit lanes stop at their next tool boundary and wait for `resets_at`.

### 9.1 Local-model lanes and the overnight queue (D70, D71, ADR 0016)
- **Backends.** A lane is always a Claude Code session (`claude -p` in its own worktree), so every hook and gate
  applies whatever model answers. `lanes.backends` names the endpoints: `claude` (default) and `local` (any
  Anthropic-compatible endpoint, e.g. a local server or proxy). A model run outside Claude Code is never used: it
  would bypass enforcement.
- **What goes local.** Only steps marked `Kind: routine` at planning (repetitive, well specified, low risk); the
  plan shows the backend per lane with its estimate. Gates verify the output the same way for every backend.
- **Small-model ready from day one.** Skills and gate messages are short and one step at a time; no rule depends
  on a particular Claude model; the ledger records the backend per lane (local: time, no billed tokens).
- **Overnight queue.** Approved `routine` steps and the self-test scenarios (D77) run in `overnight.window` on a
  local backend only. Before starting and between items, the runner checks `overnight.deferWhile` (lock files or
  process names, checked, never executed) and battery; busy → wait, window over → skip. Results wait for
  `/rollcage:integrate`; skipped or failed runs show once at the next session (D48). The user installs the
  schedule (setup prints an example timer); Rollcage never installs system jobs.
- Unverified until spike S0.8: that hooks fire unchanged with a local endpoint, and how well a small model handles
  one routine step.

### 9.2 Subagent briefs: spikes and steps (D121)
The way Rollcage itself was built (the S0 spike wave is the reference run): a step written in the §3.4 format is a
complete brief, so it can go to a subagent with nothing else to read.
- **Brief in:** Goal, Assumption (spikes), Tests first, Touches (a spike's is only `spikes/<id>/`), Done when,
  Budget, and the return contract. The relevant DESIGN sections are named, never pasted. Each agent appends one
  progress line per milestone to `PROGRESS.md` in its folder, so its status can be shown with its tokens (D157, §9.3).
- **Return out**, fixed and short: `Finding` (one paragraph; for build steps: what was built), evidence (numbers,
  commands run, counts + first failure only), files touched, open questions, an ADR draft if the design changes.
- **Ownership:** each agent writes only inside its own folder or `Touches:` (scope gate on the agent id). Only the
  main session edits PLAN.md, DESIGN, ADRs and NOTES, so parallel agents never collide on the record.
- **Fan-out:** `/step` on a group of spikes, or on steps with no dependency path between them and non-overlapping
  `Touches:`, proposes one agent per item with a cost estimate and the usage left in the 5-hour and weekly windows;
  the human approves (dialog). Spikes fan out freely (they write only their folder); write lanes for build steps
  follow §9 (worktrees, the `lanes.write` cap).
- **Human parts:** anything only a person can do (an interactive session, root, judging a screen) goes into one
  generated owner checklist, so the human does it in one sitting.
- **Throwaway:** spike agents delete their code once `FINDING.md` is written (cleanup gate, D117); the main
  session folds the finding into PLAN.md and any ADR.
- **Testing:** test-runner and reviewer agents (§9) run during and after each step; their returns are counts and
  findings, never full logs.

### 9.3 Agent and lane status view (D177)
What each running agent is doing, at a glance, like Claude Code's running subagent list with tokens underneath.
- **Captured by the engine's hooks, never by Claude** (D150): one file per agent (§3.3, contract §3.8).
  SubagentStart creates it (type, label from the Agent call's `description`/`name`, step, start time). Every
  PreToolUse and PostToolUse fired inside the agent (`agent_id` in the input) sets `now` (the tool and its target:
  the file path, or the command's first 60 characters), `lastEventAt`, the open-command time, adds to
  `filesChanged`, and adds tokens read from its `subagents/agent<id>.jsonl` from a saved byte offset, deduped by
  `message.id` (D50). SubagentStop marks it done with its final tokens; the usage ledger stays the record of
  totals. Each agent's hooks write only its own file, so parallel agents never wait on one lock.
- **`says`:** the agent's own latest `PROGRESS.md` line (D157), read from the folder its brief names. Missing is
  fine; `now` comes from the hooks and is always true.
- **Lanes** (D147, D153): `claude agents --json` lists lane sessions; each lane is a node in the tree with its own
  agents, read from its worktree's `.rollcage/state/`. Local lanes are marked `local · free` (D131).
- **Views, read-only, no model tokens:** the `agents` statusline chip while any agent runs (`agents 3 · 1 quiet ·
  118k`, hideable by id, §12); the full tree from `/rollcage:status`, answered by the UserPromptSubmit hook with no
  model turn the way `/later` is (D115; S0.2 confirms), or by a mod command where mods run; a live mod pane with
  the same tree (D139). Without mods everything works the same, plainer. Init writes `refreshInterval: 2` with the
  statusline, since its triggers go quiet while the main session waits on background agents.
- **Quiet:** an agent with no tool call for `agents.quietAfter` minutes (default 5) shows amber `quiet Nm`; with a
  command still open it reads `running command Nm`. Rollcage never stops an agent on a timer (R25).
- **Kept:** the tree shows running agents and the current step's finished ones (`done`, or `ended · no finding`
  when an agent vanished with no SubagentStop, E161); files go with session state (D152).
- Mockup:
  ```
  [rollcage] agents · 3 running · 1 done · 118k tokens
  ├ ● S2.3 builder       running 6m · 41k
  │   now    Edit src/gates/scope.ts
  │   says   red test seen failing, writing the gate
  │   files  3 changed
  ├ ● S2.4 test-runner   running 2m · 9k
  │   now    Bash npm test -- scope
  ├ ◌ S2.5 reviewer      quiet 7m · 22k
  └ ✓ S0.6 docs          done 12m ago · 46k
  ```

## 10. Usage and token tracking
- Statusline: cost (list-price estimate, labelled as such), context %, cache state, 5-hour and 7-day plan limits.
- Ledger: Stop/SubagentStop hooks append totals per session/step/agent to `usage.jsonl` using documented fields
  only. `/rollcage:usage` shows per-step/sprint/agent tables and the most expensive steps.
- Budget-aware autonomy: estimate before fan-out, model per agent, budget gate, stop at a clean checkpoint when
  the 5-hour window passes ~85%.
- Everything stays local. **No telemetry.**
- Live plan limits come from the statusline input only, so the statusline run saves them to the per-user usage
  snapshot for the budget gates (D148). Stale after 5 minutes or past `resets_at` (D156).
- By source (D50): every ledger entry is tagged `work` or one of Rollcage's overhead sources (`rules`,
  `hook-context`, `skills`, `gate-rework`, `reports`). `/rollcage:usage`, each retro and the postmortem (D49)
  show the overhead as tokens and % of total, cached vs uncached. Attribution is approximate.
- Time (D53): active time per step from session timestamps (idle gaps > 15 min removed), shown against
  `Estimate:` in the step report, retro and postmortem. Local only.

### 10.1 Cost model: what a user can expect (estimate, measured in S0.7)
| Source | Size | When |
|---|---|---|
| Always-on context (core.md, output style, skill + agent descriptions) | ~3k tokens | every turn; cached after the first, billed mostly at cache-read rate |
| Skills loaded (plan, step, report) | ~1–3k each | stay in context once loaded |
| Gate messages | ~50–150 tokens each | ~10–30 per step |
| Reports (step, retro, postmortem) | ~1–2k output | once each |
| Gate rework | 0–5 extra turns per step | the main variable |
| Hooks + scripts (revert check, test runs) | 0 model tokens | run locally |

Likely increase in tokens per step vs plain Claude Code: **low ~5%** (few blocks), **typical ~10–15%**, **heavy
~25–30%** (strict profile, many blocks and rework). Offsets, not yet measured: `/clear` between steps keeps context
small; fewer failed attempts mean less rework. Design interviews are work the user chooses, not overhead.
**Target (D160):** typical ≤ 10%, heavy ≤ 25%, always-on ≤ 3k tokens; a release over target fails the release check. Dollar
figures come only from the statusline's list-price estimate.

## 11. Memory and learning
- Per project: approved standards in `.rollcage/rules.md`, always loaded with core.md (D128); Claude Code's
  auto memory only for personal notes.
- Across projects: `~/.claude/rules/rollcage-lessons.md` (native global rules), capped (~60 lines): engineering
  lessons, "what to do". The sprint retro proposes lessons in the same list as profile proposals (§11.2), each
  labelled with its file; the human approves them.

### 11.1 Learning from building Rollcage (D46)
How the owner and Claude work together on this repo is evidence for Rollcage's standards.
- **Owner requests (D105):** a workflow change the owner asks for while building Rollcage becomes Rollcage's
  default for users, decided in the same step (private system setup excluded). Only observed lessons wait for the
  retro.
- **Blueprint:** the session is the design too (D46 amended): lessons are surfaced in every step report ("What we
  learned working together"), not only at retros. Workflow changes the owner asks for are mirrored without
  asking and listed under "Mirrored into Rollcage" (D105 amended).
- **Capture:** a lesson that might generalize gets a `→ practice candidate:` line in its NOTES.md entry and a row
  in `docs/PRACTICES.md` (candidate, where it came from, universal or personal).
- **Review:** every sprint retro goes through the open candidates: promote, keep watching, or drop.
- **Promote:** an approved decision (D-number when it changes the design). It lands in the core rules, a skill
  or a gate, with a test when a gate can check it. Personal taste goes to config or setup questions instead.

### 11.2 Adapting to each user (D47, D81, D120)
Rollcage runs the same loop for its users. It can tune how Rollcage talks and works with you, never what it
enforces. No keyword detection, counters or timers: Claude judges from the record, the human decides.
1. **Read the record.** At each step report and each retro, Claude looks at what actually happened: overrides,
   dialog answers, "recommended for the rest" picks, free-text answers that changed a recommendation, later notes,
   and the feedback given on reports. Each step report shows what it noticed ("noticed: …", D46 amended).
2. **Propose with evidence.** A preference the user stated outright is offered in that step's report; a pattern
   seen across steps is proposed at the retro, one block per proposal:
   ```
   [rollcage] notice · learning: 2 proposals
   1. Interview depth → quick by default
      Where: profile.md · Workflow habits
      Why:   chose "recommended for the rest" at round 1 in 4 of the last 5 interviews
      → approve · decline · not yet
   2. Remove: "explain tradeoffs at length"
      Where: profile.md · Explanations
      Why:   skipped the explanations in 3 reports this sprint
      → remove · keep
   ```
3. **Apply only on approval**, to `~/.claude/rollcage/profile.md` or to project rules, within the D36 write
   footprint. The profile has fixed sections (Explanations, Tone, Message density, Workflow habits), one line per
   preference with its date, at most 50 lines; at the cap the retro asks which line to drop. Project rules win over
   the profile; the set-aside preference is noted once per session. The profile is loaded **whole**, never
   summarised or indexed by topic: a summary keeps the topic and drops the rule, so a learned line would drift
   (P48, found while building Rollcage, S0.1b).
4. **Forget.** When the record shows a preference being gone against, or at the cap, the retro proposes removal.
   `/rollcage:why` names the preference that shaped a message, `/rollcage:status` lists them, each can be undone.
5. **Integrity** (D81, ADR 0017). Only the areas above can be learned. A preference about gates, tests, approvals,
   standards or severity ("stop running the tests", "skip the review") is never proposed; Rollcage answers once
   with `→ to change enforcement: /rollcage:customize` (D57, floors locked). The `learning-integrity` floor checks
   every profile and learned-rule line on load and on write, so a hand-edited line outside the allowlist is ignored
   and reported with its line number. The profile only shapes what Claude reads, never what the engine enforces;
   the floor is the second line of defence.

## 12. Visual identity
One system across statusline, banner, output style, README and social card. Colour is never the only signal:
every chip and message carries its verb or text, and `NO_COLOR` is respected (D164).
- **Mark (D109):** no glyph. The gradient `[rollcage]` tag is the only mark, and it is the "alive" indicator: full
  gradient while enforcing, amber `[rollcage · advisory]` when degraded or advisory, grey `[rollcage · off]` when
  dormant. While a gate or check runs, the gradient shimmers across the word if S0.4 shows the statusline can
  refresh fast enough; otherwise it stays static and the result chips show the outcome. Nothing resembles Claude's
  or Anthropic's marks (D69).
- **Wordmark:** per-letter 24-bit gradient violet `#A78BFA` → blue `#60A5FA` → green `#34D399`. Fallbacks: 256
  colours → 16 colours → `NO_COLOR` → ASCII (`[rollcage]`, `[rollcage · advisory]`, `[rollcage · off]`: the words carry the state).
- **Chips:** phase violet, test summary `✓ 12 passed` green / `✕ 1 failed` red (non-zero parts only, D111), sandbox green/amber, budget green→amber→red at 60/85%, `later N` neutral when notes are waiting (D115), `agents 3 · 1 quiet · 118k` neutral while agents run, the quiet part amber (D177, tree in §9.3), neutral
  dim grey. Contrast checked on dark and light themes.
- **Statusline** (signed off 2026-12-11, D111; two lines when wide, one when narrow; chips drop by priority):
  ```
  [rollcage] ● BUILD S2.3 · ✓ 12 passed ✕ 1 failed · ⛨ sandbox · ⎇ lane-2
  sonnet·high  $0.42 est · ctx 38% · 5h ▰▰▰▱▱ 41% · 7d ▰▱▱▱▱ 12%
  ```
- **Composed with a user statusline** (D37, §3.5): the user's line is printed first, verbatim; Rollcage's chips
  follow and drop first when narrow. With `statusline.hide: ["branch"]`:
  ```
  ~/proj  main ✓  12:04                                    ← user's own statusline, untouched
  [rollcage] ● BUILD S2.3 · ✓ 12 passed · ⛨ sandbox · dev 3f2a · 2m
  ```
- **Result chips** (D48): `✓ … done` green `#34D399`, `✕ …` red `#F87171`, warnings amber; message verbs **done**
  green and **failed** red.
- **Channel chip** (D39): `dev 3f2a · 2m` (channel, build id, age) when a project runs a non-`release` channel;
  amber when the launcher fell back.
- *Proposed, not decided:* `palette: theme` option that maps chip colours onto the user's terminal palette
  (16-colour) instead of 24-bit brand colours.
- **Messages** (D42): `[rollcage]` tag in the wordmark gradient with dim brackets; verb colours blocked red
  `#F87171`, needs your OK violet `#A78BFA`, warning amber `#FBBF24`, notice dim grey; bold gate id, blue `→`,
  green commands. Same fallback ladder; the model always gets plain text.
- **Session banner (D112):** one line at session start:
  `[rollcage] v0.1.0 · guided · sandbox on · next S2.3 statusline chips → /continue`.
- **Branded prompts (D110):** every question Rollcage's skills or hooks ask starts with `[rollcage] ` (the
  question window can't be coloured; its header chip keeps the topic); every plan file and step report Rollcage
  writes is headed `# [rollcage] …`. Claude's ordinary chat text is not tagged.
- `rollcage` output style for consistent report blocks; optional spinner verbs via setup, **only when the user has
  none** (D36).

### 12.1 README and demo (D101–D103)
The README is a short landing page (~150 lines); details live in `docs/`. Sections in order:

| # | Section | Content | Source |
|---|---|---|---|
| 1 | Header | hero SVG (wordmark over a statusline strip, D113), tagline "Build it right, whoever you are.", "A plugin for Claude Code · unofficial, not affiliated with Anthropic", badges (CI, release, license); rendered from brand.json | D35, ADR 0015 |
| 2 | Why | two goals in ≤ 5 lines: good engineering for any skill level, then a streamlined process | D80 |
| 3 | Demo | GIF + caption (versions, "real session, sped up, cuts marked"), link to docs/DEMO.md | D103 |
| 4 | Install in 30 seconds | marketplace add → plugin install → `/rollcage:setup`; requirements: Claude Code ≥ `compat.json` minimum, Node ≥ 20, sandbox recommended; one line + link for managed environments | ADR 0001, D98, ADR 0009 |
| 5 | How a step works | interview → approve → test-first steps → report → `/clear` → `/continue` ("after `/clear`, `/continue` is enough: Rollcage rebuilds where you are from disk", D114, D116); human-only commands in one line | §4, D32, D19 |
| 6 | What it enforces | table of ~8 headline gates (approval, red-first, test-integrity, secrets, sandbox, plan-checkbox, budget, deps) with what each does; profiles coach / guided / strict and floors in one line each; one example block message in D42 form | §4, D9, D41, D42 |
| 7 | Honest limits | guardrails for a cooperating agent, not a security boundary; token overhead (§10.1, measured from S0.7); depends on Claude Code's hook schema (D98, D99); managed environments need an admin; first-class stacks Node/TS, Python, PHP, others generic | §1, §10.1, D20 |
| 8 | Built with itself | generated stats block (D102); dogfooding from S2 (D29); "the way we worked together became part of the design" (D46); links to DESIGN, NOTES, PRACTICES, ADRs | P33, D102 |
| 9 | Customize and extend | `/rollcage:customize`, config, extensions, test providers → docs/CONFIG.md, docs/EXTENDING.md | §8 |
| 10 | Docs, contributing, license | index of docs/ (ARCHITECTURE, CONFIG, EXTENDING, SECURITY, CONTRIBUTING, RENAME, CHANGELOG), license, non-affiliation repeated | S7 |

S0.1's "coming soon" README uses sections 1, 2, 7 and 10 only.

**Stats block (D102).** The README render counts the §2 decision log ("N decisions, M amended or reversed, all
before the first line of code"); the "before code" number is frozen at S0.1, later counts are shown as such.
From S1 on it also shows the rework ratio over the build (D123) and the estimate vs actual hours (D53). A
tier 0 check fails when the committed README differs from a fresh render.

**Demo (D103).** One feature from start to end, recorded for real and trimmed. Setup, storyboard and cutting rules
are in `docs/DEMO.md`, the runbook used every time the demo is re-recorded.

## 13. Edge-case register
Moved to docs/JOURNEYS.md as `E<n>` ids with decided behaviour, under each journey and in its last section,
"Cross-cutting edge cases" (D136).

## 14. Testing Rollcage
Test-first with vitest:
1. unit: gates, parser, config, state, UI rendering
2. hook contract tests: recorded real hook inputs per Claude Code version
3. end-to-end on fixture projects (tiny repos per first-class stack)
4. `claude plugin eval` scenario evals (manual/weekly, budget-capped)
5. CI matrix on GitHub Actions, Linux/macOS/Windows × Node 20/22/24; CI also fails if `dist/` is stale or a brand string leaks
6. **footprint test** (D36): a fixture HOME with a shell rc, git config and a user statusLine → install + setup
   write only inside the D36 allowlist, and `/rollcage:remove` leaves every file byte-identical; with the plugin gone the stub prints the user's
   original statusline (D125)
7. statusline **compose** unit tests: verbatim output, timeout → cached dimmed, error → dropped, multi-line,
   recursion guard, `hide`
8. **launcher** tests (D39): channel resolution, checksum failure → fallback `stable` → `release`, rollback
9. **Self-tests from markdown, no install** (D77): tier 0 markdown lint on every change (free; includes section,
   D- and P-number references resolving, every always-loaded rule citing a recorded decision under a size cap
   (D128), and the README rendered and current, D101, D102); tier 1
   plain-English scenarios in `test/scenarios/*.md`, run with `claude -p --plugin-dir .` on a temp fixture copy,
   asserting on hook decisions, N runs each, transcripts kept. Overnight on the local backend (D71); once on Claude
   before each release, started by the human.
10. **learning-integrity** tests (D81): the allowlist parser on fixture profiles (valid, outside a section,
   disable patterns, 51 lines); enforcement-shaped preferences are never proposed; a hand-edited bad line is
   ignored and reported; decay timings with a fake clock.
11. **spike-first** tests (D82): the gate blocks a dependent step until the spike is `[x]` with a `Finding:`; the
   `Finding:` parser; an import from `spikes/` is flagged.
12. **config + extension** tests (D91–D96): every schema key has an enforcement tag; a weakening project value is
   ignored until promoted and a strengthening one applies at once; an unpinned or changed extension never runs;
   timeouts fail safe or open by gate kind; an extension gate can't become a floor; the `TestProvider` two-phase
   round trip on a fixture provider.
13. **failure drills** (D162): crashed hook (only floors block), corrupt state (moved aside, rebuilt or warn),
   full disk (old file whole, floors deny), two sessions in one project (the second can't start a step), no Node
   (advisory, deny rules hold); CI runs on Linux, macOS, WSL2 and Windows (D164).
14. **traceability and fixture refresh** (D171): each test names the R/E ids it covers (`covers: R12, E40`);
   a coverage test lists ids no test names, a warning from S1 and a failure in the release check (§3.12); hook
   fixtures recorded again for each new Claude Code minor the owner moves to, in a new folder, old ones kept
   until the minimum goes up (D98).
Dogfooding from Sprint 2.
Approval paths are tested with `claude -p` runs and the recorded fixtures; the Agent SDK is added (dev only) only if
S0.2 shows a path can't be tested that way, asked first (D149).

## 15. Open questions (settle before Sprint 0 starts)
- ~~Gate-by-gate walkthrough: exact wording, severity per profile, exemptions~~ settled 2026-12-10 (D41–D45, §4)
- ~~Adoption audit checklist: what counts as "critical untested code"; how the gap list is scored~~ settled
  2026-12-10 (D55, §6)
- ~~Engineering standards: severities and details for static checks, new dependencies, debug leftovers, step size,
  regression tests for bugs, review lenses, breaking changes, data safety~~ settled 2026-12-10 (D57–D66, §4.2–4.3)
- ~~Adaptive learning (D47): exact signals and thresholds, profile format and cap, how proposals are shown, how
  personal and project preferences combine~~ settled 2026-12-10 (D47, D81, §11.2)
- ~~Conversational-approval phrase list + negation rules, with test cases from real messages~~ settled 2026-12-10
  (D89, §5.3.1, docs/APPROVAL-CASES.md); all removed 2026-12-11 by D119
- ~~Minimum Claude Code version policy + full `doctor` checklist~~ settled 2026-12-11 (D98–D100, §3.6)
- ~~Config schema v1 (every key, defaults, which keys count as enforcement)~~ settled 2026-12-11 (D91, D93, D94,
  §3.2)
- ~~Extension manifest v1 + `TestProvider` signatures~~ settled 2026-12-11 (D92, D95, D96, §8.2, ADR 0018)
- ~~Statusline/banner mockup sign-off, hero SVG and the new glyph (D69)~~ settled 2026-12-11 (D109–D113, §12)
- ~~README outline + demo recording script~~ settled 2026-12-11 (D101–D103, §12.1, docs/DEMO.md)
- ~~Postmortem template (D49): exact sections and length~~ settled 2026-12-11 (D108, §4.4)
- ~~Owner side notes: command-first, later notes, `/clear` + `/continue`, cleanup standard~~ settled 2026-12-11
  (D114–D117, §4, §5.4, §7)
