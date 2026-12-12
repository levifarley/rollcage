# Journeys

Every path a user takes through Rollcage, from install to removal (D135 area 2, D136, D144). Each journey has a
trigger, its steps in the user's words, the requirements `R<n>` it creates (build steps name them in `Covers:`,
D138) and its edge cases `E<n>`, each as "case → decided behaviour" (layer 5, D136); cases that belong to no
single journey are in the last section. Layer 3 adds a `Parts:` line (the parts in DESIGN §3.0, in the order
they act); layer 4 adds a `Data:` line (the files from DESIGN §3.3 each journey reads or writes).
R and E ids are never reused; a dropped one keeps its id with "dropped" and the reason.

## J1 · Install
Trigger: a developer wants Rollcage on this machine.
1. `/plugin marketplace add <owner>/<repo>`, then `/plugin install rollcage@<marketplace>` (D5; the only channel).
2. The first session after install shows one line: run `/rollcage` in a project to start.
3. In any folder without `.rollcage/`, Rollcage stays silent and changes nothing.
Parts: human → launcher → engine dispatcher (dormant) → statusline.
Data: none: the plugin cache only (R1).
- R1 Installing writes only the plugin cache; nothing changes in any folder until `/rollcage` runs there.
- R2 The first session after install says once how to start.
- E1 managed machine blocks plugin hooks → doctor names the admin setting (`enabledPlugins` force-enable, S0.3); Rollcage stays advisory
- E2 Claude Code below the minimum version → advisory only; doctor names the version to update to (D98)
- E3 Node missing → advisory mode; the floors hold through settings deny rules (D162, S0.7)

## J2 · First run on a new project
Trigger: `/rollcage` in an empty or barebones folder.
1. Setup runs if this machine has none: Node check, experience and explanation questions, the tour, the
   statusline (diff shown, old one backed up and composed).
2. Init refuses a home or root folder, else shows a diff and writes `.rollcage/` and `.claude/settings.local.json`
   (sandbox, plan mode by default); doctor validates them.
3. The interview starts in plan mode (J5). PLAN.md, NOTES.md and `docs/adr/` are written when the first plan is
   approved.
Parts: skills (hub, setup, init) → human (dialogs) → config → state store → statusline → templates.
Data: writes `<home>/config.json`, settings backups and the stub; `.rollcage/` config, state and .gitignore; local settings (D151).
- R3 One command takes a new user from nothing to the first interview question.
- R4 Every settings write is shown as a diff and backed up first.
- R5 Setup runs once per machine and init once per project; both can be re-run.
- R6 Init refuses a home or root folder and a folder inside another project.
- E4 not a git repo → works; lanes are off, history checks are skipped, one notice
- E5 platform without a sandbox → the sandbox floor needs the explicit human opt-out; amber "no sandbox" chip (D12, D41)
- E6 user statusline already set → composed; the original is backed up and shown in the diff (D37, D125)
- E7 setup stopped halfway → each write is backed up first; a re-run carries on from the first unfinished part
- E8 plan-mode switch declined → "Switch with Shift+Tab" and stop; nothing is planned outside plan mode (D129)

## J3 · First run on existing code (adoption)
Trigger: `/rollcage` in a folder that already has code.
1. Init sees code: phase `adopting`, only plan and report files are writable.
2. Files are counted; the token estimate and cap are shown; the user approves in a dialog.
3. Read-only explorers audit the repo into `docs/ADOPTION.md`.
4. A Sprint 0 "bring up to standards" is drafted; the user confirms or demotes each critical item, or records
   "adopt as-is" with a reason.
5. Sprint 0 adds characterization tests; existing failures become the baseline.
Parts: skills (init, audit) → agents (explorers) → gates (adoption phase) → the record.
Data: writes project state (adoption phase) and events; reads the code, read-only.
- R7 Feature work waits until Sprint 0 is approved or "adopt as-is" is recorded with a reason.
- R8 The audit's cost is shown and approved before it runs; a repo over the cap is sampled and the skipped parts
  listed.
- R9 Existing failing tests are a baseline: they don't block, but new work can't add failures.
- R10 Open critical items stay visible (`adopt` chip, sprint reports) until fixed.
- E9 monorepo with several stacks → one adapter per detected folder; init asks to confirm (D20)
- E10 no tests at all → init bootstraps a framework; the critical-untested rubric ranks what to test first (§6.2)
- E11 huge repo → the audit cap samples it and lists the skipped parts (D53)
- E12 existing CLAUDE.md or hooks → left alone; Rollcage adds only its own files and settings keys, shown as a diff (D36)
- E13 legacy state from a renamed install → found through `legacyNames` in brand.json and migrated with a backup (D35)

## J4 · Teammate's clone
Trigger: opening a clone whose `.rollcage/config.json` is committed but this machine has no local settings.
1. The session says once: this machine isn't set up for this project, run `/rollcage`.
2. `/rollcage` runs setup if needed and the local half of init, using the project's PLAN.md.
Parts: engine dispatcher (SessionStart) → skills (hub) → config (pin) → human (promote).
Data: reads the committed config; writes local config, `rollcage.lock` and local settings.
- R11 A clone is ready with one command and no new plan.
- R12 Weakening config values from the repo wait for promote on this machine (D91).
- E14 two people editing PLAN.md → conflict markers block approval until resolved; no team features yet (D142)
- E15 config written by a newer version → advisory; doctor says to update (D155)

## J5 · Plan a feature
Trigger: `/plan`, or init on a new project.
1. Claude switches to plan mode (one click), asks the opener, then shows the preview: depth, rounds, time, tokens.
2. Rounds of at most 3 design questions plus the feedback question, top-down by layer; the plan file is updated
   after every round.
3. Journeys walked, edge cases decided, risky assumptions turned into spikes, a plan-critic pass.
4. The user approves with ExitPlanMode; DESIGN, PLAN, ADRs and NOTES are written; a `/clear` prompt follows.
5. With spikes: the spikes run (J9), then the steps are written with `Covers:`, a pre-mortem and the
   `design-ready` check, and the user approves the steps.
Parts: skills (plan) → rules → agents (plan-critic) → human (dialogs, ExitPlanMode) → gates (approval) → the record.
Data: writes `.rollcage/plans/`, project state (approval, plan hash, D140) and events.
- R13 Every question is a dialog: recommended option first, each option with its tradeoff, no option needs typing.
- R14 The interview is previewed (rounds, time, tokens) and its depth can be changed.
- R15 Approval comes only from ExitPlanMode, a dialog answer or `/approve`, and stores the plan hash.
- R16 An interview can stop between rounds and resume from the plan file.
- R17 Steps can't be approved until `design-ready` passes.
- R58 Plan files stay in the project, gitignored, and `/continue` reads them there (D151).
- E16 user leaves mid-round → the dialog waits, with no timeout (D140)
- E17 usage limit mid-round → answers are in the plan file after each round; `/continue` recaps and asks only the missing ones (D83)
- E18 an answer conflicts with a recorded decision → flagged in the next round (D90)
- E19 plan file edited by hand after approval → its hash differs from the approved one, so approval is asked again (D140)
- E20 ExitPlanMode rejected with feedback → the feedback counts as answers; the plan is revised and offered again

## J6 · One step
Trigger: `/step`.
1. The marker goes `[~]`; the opener; the step card (Goal, Touches, Done when, last test result, usage left).
2. A failing test is written and its run seen failing for the right reason.
3. The code is written; scope, deps, secrets, data-safety and blast-radius gates act as it goes.
4. Step end: tests, static checks, revert check, review, cleanup, docs.
5. The report: what changed, each plan item done or skipped, what we learned, the commit message, "Any
   feedback?", the next command.
6. The user commits, runs `/clear`, then `/step` again.
Parts: skills (step) → gates → agents (test-runner, reviewer) → state store → usage ledger → statusline → the record.
Data: writes pre-edit copies, session state, events, the usage ledger and the step's agent status files (D177);
reads the usage snapshot.
- R18 The current step, last test result and usage left are always visible.
- R19 No production edit happens before an observed failing test (D44's exempt files aside).
- R20 Every block says why and what to do next.
- R21 A step is `[x]` only when every Done when item is shown true in this session.
- R22 The report gives a commit message and never runs git.
- R23 The next step can't start before `/clear`.
- R56 Claude's edits to Rollcage's state files are denied; state changes only when a hook records them (D150).
- R59 Pre-edit copies are deleted when their step is done; the event and usage logs are kept (D152).
- R63 A budget gate never allows on a stale snapshot below its threshold; it asks (D156).
- R67 Every source or test file changed during a step, by any tool, has passed the edit checks before `[x]` (D172).
- R68 While a step's agent runs, its entry (state, time running, tokens so far, current tool and target, files
  changed, latest progress line) shows in the `agents` chip and `/rollcage:status` (D177).
- E21 flaky test → re-run once and flagged, never "fixed" by retrying
- E22 slow suite → focused runs during the step, the full run before `[x]`
- E23 test needs the network → sandbox domains listed in config, asked once
- E24 file outside Touches → the scope gate asks or denies by profile; dependents' tests run before `[x]` (D72)
- E25 Ctrl+C or a crash mid-step → the step stays `[~]`; state writes are atomic; `/continue` resumes from the last checkpoint
- E26 two sessions in one project → the second can read and plan but can't start or mark a step (D162)
- E27 85% of the 5-hour window → checkpoint, stop at the next safe point, resume after `resets_at` (D7)
- E28 budget at 100% → floor: denied until the window resets or the human raises the budget (D41)
- E156 the revert-check copy is bigger than 2 GB or than the free disk space → asks first and shows the size;
  skipping is a one-time override listed in the report (D25)
- E157 the generic adapter can't tell an assertion failure from a crash → asks the human whether the red run is
  the right failure, instead of denying (D43)
- E158 a test file deleted or renamed through Bash → counted as changed; test-integrity asks at step end (D172)
- E159 an agent never writes PROGRESS.md → its `says` line is left out; `now` still shows from the hooks (D177)
- E160 an agent makes no tool call for 5 min and has no open command → amber `quiet Nm` on the chip and the tree;
  it is never stopped (D177)

## J7 · Unattended batch
Trigger: the user approves several steps, or a queue, as one batch and walks away.
1. One dialog names the batch's steps.
2. Each step runs as a fresh background subagent (clean context, D121) with every gate; the main session
   moves on at each step boundary, after a usage-limit auto-continue too.
3. A step that needs a new approval parks as `[!]`; the run goes on with the next independent step.
4. On return: one batch report with what ran, what parked and why, and usage.
Parts: human (batch dialog) → agents (builder, fresh per step) → gates → state store → the record.
Data: as J6, per step (agent status files included); project state (batch approval).
- R24 A batch approval names its steps; nothing outside them runs.
- R25 Nothing is ever approved by a timeout or an unanswered dialog.
- R26 Parked steps are listed with the reason and the dialog that clears each.
- R69 The batch's agents are all in one `/rollcage:status` tree, running, done and parked, with their tokens;
  nothing is stopped by a timer (D177).
- E29 every remaining step depends on a parked one → the batch stops and lists every parked step (D140)
- E30 weekly limit reached → the batch stops at a step boundary and reports; it resumes in the next window
- E31 laptop sleeps mid-step → the idle gap is removed from the step's time (D55)
- E161 an agent ends with no SubagentStop (crash, killed) → once Stop's `background_tasks` no longer lists it, its
  entry reads `ended · no finding` (E149, D177)

## J8 · Resume
Trigger: `/continue` after `/clear`, a crash, a closed laptop or a usage-limit stop.
1. Plan mode if the item is planning; a recap; the opener.
2. Mid-step it resumes in place; at a step boundary it asks for `/clear` first.
Parts: skills (continue) → state store → the record.
Data: reads project state, the newest plan file in `.rollcage/plans/` and NOTES.
- R27 All state is on disk; `/continue` rebuilds from disk alone.
- R28 The recap fits in a few lines: the item, what's settled, what's open, its Done when.
- R29 A usage-limit stop leaves a checkpoint that says where to resume and when the limit resets.
- E32 corrupt state file → moved to `<name>.corrupt-<time>` and rebuilt if it can be, else the gate warns and doctor names it (D162)
- E33 plan or code edited by hand while away → the recap shows what changed since the checkpoint; an edited plan needs approval again
- E34 plugin updated while away → the recap names the new version; state is migrated with a backup (D126)

## J9 · Parallel lanes
Trigger: `/step` on spikes or independent steps.
1. The proposal: the lanes, a cost estimate and usage left in both windows; the user approves in a dialog.
2. Read-only and single-step work runs as background subagents; parallel write lanes run as separate sessions in
   worktrees the user creates from printed commands (D147); the user is told "no git until I say they're done";
   human-only parts are guided in chat, one action per turn (D179).
3. Each returns a short finding; the main session merges them into the record.
4. For build lanes the user runs `/rollcage:integrate` (merge commands printed); the full suite runs after.
Parts: human (dialog, worktree commands) → agents or lane sessions → gates → the record → human (integrate).
Data: lane state in each worktree, agent status files included; integrate folds it into the main logs (D153);
the status views read lane state in place (D177).
- R30 Lanes are proposed only for steps with no dependency and no overlapping `Touches:`, with the cost first.
- R31 The user is told when git is safe again.
- R32 When a lane session can't start (no worktree, local settings not copied, background sessions unavailable),
  lanes run one after another and say so (D147).
- R73 A step's human part runs as a guided walkthrough (D179): Rollcage writes the step's guided-run script (each
  check: what it answers, what Claude sets up, one paste-ready line, what to type, the question, how Claude
  verifies, where it records) and walks the user through it in chat one check per turn; each check is headed "Check N/total" and starts by clearing the test window; the user
  only pastes, types and pastes the screen back (or says exactly what they saw where a screen can't show it); Claude records, ticks and resumes at the first unticked check after `/clear`.
- R33 The full suite runs after integrate.
- R57 A lane starts only with the project's local settings in its worktree (D147).
- R60 A lane writes state only inside its worktree; integrate folds it in once (D153).
- R70 Each lane is a node in the same status tree with its own agents, read from its worktree's state (D177).
- R71 The status views only read state and use no model tokens; recording costs one small write per tool call,
  inside the D160 and D161 targets (D177).
- E35 overlap found mid-run → the scope gate denies the lane's edit outside its Touches and the step parks `[!]` (D163)
- E36 shared ports or databases → steps naming the same `res:<name>` run in sequence (D163)
- E37 one lane fails → only its step parks `[!]`; the others go on; integrate lists the leftover worktree (D163)
- E38 rate limit → lanes stop at their next tool boundary and wait for `resets_at`, with no polling (D163)
- E39 merge conflict → integrate stops and names the files; the human resolves them
- E163 `claude agents --json` fails → lanes are listed from worktree state only, marked "lane list unavailable" (D177)

## J10 · Local lanes and the overnight queue
Trigger: steps marked `Kind: routine` and a local backend in config.
1. The user installs the timer setup prints; Rollcage never installs it.
2. In the window, the runner checks `overnight.deferWhile` and battery, then runs the routine steps locally.
3. The next session shows the results once; the user runs `/rollcage:integrate`.
Parts: human (timer) → lane sessions (local backend) → gates → state store → human (integrate).
Data: as J9; reads user config (overnight window).
- R34 Only `routine` steps go local, and every gate applies to them.
- R35 Rollcage never installs system jobs.
- R36 Skipped or failed runs are shown once at the next session.
- R72 Local lanes show in the same status tree as Claude lanes, marked `local · free` (D131, D177).
- E40 model too weak → the anti-loop gate parks the step for the human
- E41 local endpoint down or too slow → the lane fails, shown once, never retried on Claude without the human
- E42 machine asleep during the window → the lost time isn't made up; the remaining steps run in the next window
- E43 hooks don't fire on the local backend → local lanes are re-planned before S1 (S0.8)

## J11 · Retro
Trigger: the sprint's last step is `[x]`.
1. The engine fills the tables; Claude writes the text into `docs/retros/S<n>.md`.
2. The user decides each learning item in a dialog: promote, keep watching or drop.
3. The next sprint opens.
Parts: skills (retro) → state store + usage ledger → the record → human (dialogs).
Data: reads the usage ledger and events, rolled files included.
- R37 The user decides every practice candidate and learning proposal.
- R38 The retro's numbers come from the state store and the ledger, not from Claude.
- E44 sprint stopped halfway → the retro covers the `[x]` steps and lists the rest
- E45 no usage data → the retro says so and uses the per-step token budgets (D141)

## J12 · Postmortem and close-out
Trigger: the last sprint's retro is done.
1. `/rollcage:postmortem` writes `docs/POSTMORTEM.md`; the user approves it.
2. PLAN.md is closed out (final markers, actual hours, "Project complete").
Parts: skills (postmortem) → usage ledger → the record → human.
Data: reads the usage ledger and events, rolled files included.
- R39 The project can't be marked complete without an approved postmortem and a closed-out PLAN.md.
- E46 project abandoned without a last sprint → the postmortem can run at any time on the `[x]` steps

## J13 · Loosen a rule
Trigger: a gate blocks something the user wants.
1. The block names the override command.
2. `/rollcage:override <gate> "reason"`: once, `--step`, or `--project` through promote.
3. Lasting changes go through `/rollcage:customize` and promote; the user reviews the diff.
Parts: gates (block message) → skills (override, customize) → human → config.
Data: writes project or local config and `rollcage.lock`.
- R40 Every loosening is human-only, logged and listed in the sprint report.
- R41 No profile turns a floor off; only a named override does.
- R42 Claude can't run a human-only command.
- E47 an override reason left empty → refused
- E48 an override on a floor with no bypass → refused; the manual path is named (D116)

## J14 · Update
Trigger: Claude Code updates the plugin.
1. The first session on the new version shows its CHANGELOG lines once.
2. State is backed up, then migrated forward.
Parts: launcher → engine dispatcher → state store (backup, migrate).
Data: writes migration backups, then migrated state; reads the channel manifest.
- R43 An update during a step takes effect at the next session.
- R44 A migration backs up first; if it fails, the old state stays and the user is told.
- R61 Every Rollcage file and message carries a version; newer data makes Rollcage advisory, never crash (D155).
- E49 downgrade → the older engine reads newer state as advisory (D155); doctor says to update
- E50 two projects on different state versions → each migrates on its own first use, with a backup
- R64 A removed or renamed command, key or format still works for at least one minor release and warns once per session, naming the new name (D166).
- R65 A broken release can be left at once: pin the previous tag or /plugin disable, as the CHANGELOG says (D167).
- E153 config uses a key removed after its deprecation release → the unknown-key notice names the CHANGELOG migration note (§3.8)
- E154 user pins an older tag while state is newer → advisory, as E49; doctor says which version wrote it

## J15 · Remove
Trigger: `/rollcage:remove` (this project or `--everywhere`).
1. Every backed-up setting is restored byte for byte; the stub is removed.
2. `/plugin uninstall` is named as the last step; project files stay unless the user asks.
Parts: skills (remove) → human → config + state store → launcher (stub).
Data: reads settings backups, restores settings, removes the stub; `.rollcage/` kept unless asked.
- R45 Remove restores every setting it changed, byte for byte.
- R46 Uninstalling without remove leaves a working statusline (the stub falls back, D125).
- R62 Uninstalling without remove loses no settings backup and leaves a working statusline (D154).
- E51 settings changed by the user since setup → only Rollcage's keys are touched; a key the user changed is asked about
- E52 backup missing → Rollcage's keys are deleted and what couldn't be restored is reported

## J16 · Incident on a production machine
Trigger: a session on a machine detected as production.
1. No step starts; only `/rollcage:incident "reason"` opens a session (read-only by default, red `PROD` chip).
2. Every state-changing action asks, even in auto mode; tests never run; the incident note is written.
3. The fix goes back to a dev machine as a `fix` step (J17).
Parts: gates (prod-host) → skills (incident) → human → the record.
Data: reads user config (`production.hosts`); writes events.
- R47 On a production machine no step starts; only a human incident session runs.
- R48 In an incident every state-changing action asks, tests never run and a note records what was done.
- R49 A fix found in an incident returns to the normal workflow with a regression test.
- E53 production detected only from an env variable → asked once, remembered (D66)
- E54 incident ends without a note → asked at the next session start

## J17 · Fix a bug
Trigger: the user reports a bug.
1. A one-step `fix` plan (J18 rules) is approved.
2. A test that names the bug fails on the symptom, then passes after the fix.
Parts: as J6, after one human dialog.
Data: as J6.
- R50 A fix needs a repro test seen failing on the symptom before the fix.
- E55 bug can't be reproduced → the test-first override, with a reason
- E56 the repro needs production data → a synthetic fixture; production data never goes into fixtures (D165)

## J18 · Small change
Trigger: a change of one step, such as a rename or a typo (D145).
1. A one-step plan with its assumptions, approved in one dialog.
2. The step runs as in J6, every gate included.
Parts: as J6, after one human dialog.
Data: as J6.
- R51 A small change costs one dialog and keeps every gate.
- E57 the change turns out larger than one step → split into steps; planning reopens (D61)

## J19 · Something is broken
Trigger: a hook crashes, the statusline is wrong, or a gate seems stuck.
1. The message says what failed and suggests `/doctor`.
2. `/doctor` checks version, Node, settings, command collisions, timeouts and other approvers, each with its fix.
Parts: engine dispatcher (error) → skills (doctor) → config + state store (read-only).
Data: reads everything, writes nothing (doctor is read-only).
- R52 A failed hook tells the user what failed and how to fix it; it never fails silently.
- R53 `/doctor` names every problem it finds with its fix.
- E58 Node removed after setup → advisory mode; the floors hold through deny rules (D162)
- E59 corrupt config → moved aside, strict defaults apply, doctor names the file (D158)
- E60 full disk → atomic writes keep the old file whole; amber "disk full" chip; floors still deny (D162)
- R66 /rollcage:doctor --all output is safe to paste into an issue: no secret values, prompt text or home paths (D168).
- E155 doctor itself crashes → it prints the error and the issue-form link; the form accepts that instead of the output

## J20 · Pause
Trigger: the user wants an hour of throwaway experimenting (D146).
1. `/rollcage:pause "reason"` at a step boundary; an amber `paused` chip shows.
2. The floors keep running; everything else is off.
3. `/rollcage:resume` (or a new session) turns the checks back on and lists the files changed while paused.
Parts: skills (pause, resume) → human → gates (floors only) → statusline → state store.
Data: writes project state (pause and reason) and events.
- R54 Pause is human-only, refused mid-step, and keeps the floors on.
- R55 At resume, the files changed while paused are listed as unchecked and named by the next step that touches them.
- E61 pause forgotten for days → the pause ends with its session (D146); the next session starts unpaused
- E62 paused session ends in a crash → the same: the next session starts unpaused, and the files changed are listed at the next step (R55)

## Cross-cutting edge cases
Cases that belong to no single journey (the former DESIGN §13, D136).

### Repos and platforms
- E63 git-denied environment → agents never run git anyway; the human does all git (D121, S0.6)
- E64 test command that needs a service (database, server) → started by the human or the test command; its ports are a `res:<name>` (D163)
- E65 generated or vendored files → the exempt class, from adapter patterns and `linguist-generated`/`linguist-vendored` (D44)
- E66 binary files → exempt from content gates; a new binary over 5 MB warns
- E67 CRLF, Windows paths, case-insensitive file systems → paths normalised to `/`, compared case-folded where needed; diffs ignore line endings (D164)
- E68 parallel subagents writing state → one writer per file and the §3.3 lock; entries keyed by agent id (D150)
- E69 Claude Code changes its hook JSON → fixture contract tests, doctor and the minimum version (§3.6)
- E70 plugin update mid-session or mid-step → applies at the next session (D126)
- E71 compaction or `/clear` → state is on disk and re-injected at SessionStart
- E72 init in a home or root folder → refused (R6)
- E73 uninstall without `/rollcage:remove` → the statusline stub falls back to the user's original (D125)
- E74 teammate clone without local settings → `/rollcage` runs init for that teammate (D124)

### Rollcage itself broken (D158, D162)
- E75 an engine error during a hook → only the floor core blocks; other gates warn; amber "degraded" chip; doctor named once per session (D158)
- E76 the floor core itself fails → `onFailure: "block"` holds the call; the manual path is `/plugin disable` (D116, D158)

### User customizations and dev loop (D36–D40)
- E77 slow user statusline → its cached output, dimmed
- E78 failing user statusline → dropped, doctor reports it
- E79 multi-line user statusline → lines kept verbatim
- E80 project-scoped statusLine → never run, reported
- E81 a shell prompt that already shows git → `statusline.hide`
- E82 existing spinnerVerbs or outputStyle → left alone; Rollcage's are opt-in
- E83 planning started outside plan mode → switch, then gate
- E84 a planning item started with `/step` or `/continue` outside plan mode → switch: the item, not the wording, makes it planning (D119)
- E85 design-doc edits through Bash → the plan-mode gate checks Bash writes too
- E86 a dev build that breaks mid-session → the launcher falls back, amber
- E87 a promote during a running tool call → atomic pointer flip; the running hook finishes on the old build
- E88 two windows writing the same state → only the product project runs `dev`; each project's state is its own
- E89 session started outside the project root → Rollcage acts for the nearest `.rollcage/` above the working folder and names it once
- E90 `/add-dir` into another project → refused; the owner opens a session there (D40)

### Commands and cleanup (D114–D117)
- E91 a bare command name taken by another plugin or user command → doctor warns; the namespaced form is shown
- E92 `later:` typed while no step is active → saved, settled at the next step end or by `/continue`
- E93 `/continue` mid-step → resumes the step; at a boundary it opens the next item
- E94 a process Claude started that outlives the session → the cleanup gate reports it at the next step end
- E95 a stray file the user wants kept → `keep: <reason>`

### Gates (D41–D45)
- E96 a secret false positive in a fixture → override per match
- E97 a new test that fails only on an import or syntax error → not counted as red
- E98 a new test that passes on the old code → named; fixed or accepted
- E99 the same test failing with changing errors → the anti-loop counter resets
- E100 a background result arriving during `/clear` or compaction → kept in notices.jsonl, shown after
- E101 many background results at once → batched
- E102 a hook output channel that strips ANSI → the plain form
- E103 a file no pattern matches → counted as source (D44)
- E104 budget hit mid-edit → checkpoint first

### Adoption and time (D53–D55)
- E105 git history not yet scanned by the human → reported as "not checked"
- E106 adopt-as-is with open critical items → amber chip
- E107 a step without an estimate → parser error at approval
- E108 a question arising mid-development → parked, or `[!]` if blocking (D54)

### Engineering standards (D57–D66)
- E109 `NODE_ENV=production` on a dev laptop during a build → asked once, remembered
- E110 a prod host with a generic hostname → marker file
- E111 the generic adapter's public surface → only `files.public`
- E112 a bug that can't be tested → override with a reason
- E113 intentional `print` in a CLI → `debug.allow`
- E114 a lint baseline that drifts → re-baselined only at a retro
- E115 a customization that both weakens and strengthens → only the weakening parts are listed
- E116 a dependency added by an install command rather than a manifest edit → the `deps` gate watches both

### Interview and ideas (D67, D83–D90)
- E117 a user who takes the "recommended for the rest" exit at round 1 every time → the retro proposes `quick` as their default (D120)
- E118 an interview that runs past its preview → the summary shows the actual
- E119 an off-topic message that is really a blocking question → `[!]` (D54)
- E120 an idea that changes the active step → `[!]`, planning reopens (D87)
- E121 an idea raised in plan mode mid-interview → answered in the next round
- E122 a paused interview with no plan file → recap from PLAN.md and NOTES.md; the missing answers asked again (D83)
- E123 a user whose `defaultMode` is already set → shown and asked (D36, D88)
- E124 a resumed session in a non-plan mode despite `defaultMode: plan` → the live mode is checked and switched (D88, D129)
- E125 a side note that changes the plan under discussion → answered in the next round, not after approval (D90)
- E126 Esc on an interview dialog → urgent pause (D90)

### Approvals (D119)
- E127 typed approval language ("go ahead") → approves nothing; Claude raises the dialog
- E128 `/approve` with nothing pending → notice
- E129 `/approve` naming a step that doesn't exist → refused, steps listed
- E130 `/approve` typed by the model → refused (human-only)

### Standards, lanes and prod tests (D70–D79)
- E131 the overnight window ending mid-step → the step stays `[~]` with a checkpoint, resumed next window
- E132 a lock file left behind by a crashed nightly → deferred until the window ends, then skipped and reported
- E133 no adapter folders declared → architecture is advice only
- E134 the regex import scan missing a dynamic import → the full suite still runs before `[x]` (D79)
- E135 a deliberate "why" comment matching a slop pattern → `keep: <reason>`
- E136 a machine first detected as prod mid-session → test commands denied from then on; asked once if uncertain (D66)

### Learning (D47, D81, D120)
- E137 a preference aimed at enforcement ("stop running the tests") → one customize pointer, never proposed
- E138 a hand-edited profile line outside the allowlist → ignored and reported with its line number
- E139 a learnable line that trips a disable pattern → rejected with the reason; reword it
- E140 profile at 50 lines → the retro asks which line to drop before adding
- E141 a preference that contradicts a project rule → the project wins, noted once per session
- E142 opposite answers to the same signal in two projects → project rules in each, never proposed for the profile
- E143 `learning.enabled: false` → no proposals; approved preferences still load

### Spikes (D82)
- E144 a spike that can't decide → `[!]` and ask
- E145 a risky assumption found mid-build → parked for the retro (D54), unless it blocks the step → `[!]`
- E146 a spike that only partly proves its assumption → the finding states the limits; the human decides

### Subagent briefs (D121)
- E147 a spike agent that writes outside its `spikes/<id>/` → the scope gate on the agent id denies it
- E148 two agents that need the same file → not independent: run in sequence
- E149 an agent that returns without a finding → the spike stays `[~]`; rerun or `[!]`
- E150 a spike that needs the human → its part is guided in chat, one action per turn (D179)
- E151 an agent's code left behind → the cleanup gate
- E152 nested `claude -p` unavailable in the sandbox → a guided step in the human's own terminal (D179)

### Agent status (D177)
- E162 an agent status file is corrupt → moved aside (D162); the entry shows `unknown` with tokens from the ledger
- E164 mods off or restricted → no pane; the chip and `/rollcage:status` show the same data (D139)
- E165 more agents than the chip can name → the chip shows counts only; the tree lists every agent
- E166 the brief's label can't be linked to the agent → the label is the agent type and a short id
- E167 the transcript lags (written async) → tokens read "so far"; the final count comes from the ledger at
  SubagentStop
