# Journeys

Every path a user takes through Rollcage, from install to removal (D135 area 2, D136, D144). Each journey has a
trigger, its steps in the user's words, the requirements `R<n>` it creates (build steps name them in `Covers:`,
D138) and the edge cases decided in layer 5. Layer 3 adds a `Parts:` line (the parts in DESIGN §3.0, in the order
they act); layer 4 adds a `Data:` line (the files from DESIGN §3.3 each journey reads or writes).
Ids are never reused; a dropped requirement keeps its id with "dropped" and the reason.

## J1 · Install
Trigger: a developer wants Rollcage on this machine.
1. `/plugin marketplace add <repo>`, then `/plugin install rollcage`.
2. The first session after install shows one line: run `/rollcage` in a project to start.
3. In any folder without `.rollcage/`, Rollcage stays silent and changes nothing.
Parts: human → launcher → engine dispatcher (dormant) → statusline.
Data: none: the plugin cache only (R1).
- R1 Installing writes only the plugin cache; nothing changes in any folder until `/rollcage` runs there.
- R2 The first session after install says once how to start.
Edge cases: managed machine blocks plugin hooks (S0.3) · Claude Code below the minimum version (D98) · Node missing.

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
Edge cases: not a git repo · platform without a sandbox · user statusline already set · setup stopped halfway ·
plan-mode switch declined.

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
Edge cases: monorepo with several stacks · no tests at all · huge repo · existing CLAUDE.md or hooks · legacy
state from a renamed install.

## J4 · Teammate's clone
Trigger: opening a clone whose `.rollcage/config.json` is committed but this machine has no local settings.
1. The session says once: this machine isn't set up for this project, run `/rollcage`.
2. `/rollcage` runs setup if needed and the local half of init, using the project's PLAN.md.
Parts: engine dispatcher (SessionStart) → skills (hub) → config (pin) → human (promote).
Data: reads the committed config; writes local config, `rollcage.lock` and local settings.
- R11 A clone is ready with one command and no new plan.
- R12 Weakening config values from the repo wait for promote on this machine (D91).
Edge cases: two people editing PLAN.md (no team features yet, D142) · config written by a newer version.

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
Edge cases: user leaves mid-round · usage limit mid-round · an answer conflicts with a decision · plan file
edited by hand · ExitPlanMode rejected with feedback.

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
Data: writes pre-edit copies, session state, events and the usage ledger; reads the usage snapshot.
- R18 The current step, last test result and usage left are always visible.
- R19 No production edit happens before an observed failing test (D44's exempt files aside).
- R20 Every block says why and what to do next.
- R21 A step is `[x]` only when every Done when item is shown true in this session.
- R22 The report gives a commit message and never runs git.
- R23 The next step can't start before `/clear`.
- R56 Claude's edits to Rollcage's state files are denied; state changes only when a hook records them (D150).
- R59 Pre-edit copies are deleted when their step is done; the event and usage logs are kept (D152).
- R63 A budget gate never allows on a stale snapshot below its threshold; it asks (D156).
Edge cases: flaky test · slow suite · test needs the network · file outside Touches · Ctrl+C mid-step · two
sessions in one project · 85% of the 5-hour window · budget at 100%.

## J7 · Unattended batch
Trigger: the user approves several steps, or a queue, as one batch and walks away.
1. One dialog names the batch's steps.
2. Each step runs as a fresh background subagent (clean context, D121) with every gate; the main session
   moves on at each step boundary, after a usage-limit auto-continue too.
3. A step that needs a new approval parks as `[!]`; the run goes on with the next independent step.
4. On return: one batch report with what ran, what parked and why, and usage.
Parts: human (batch dialog) → agents (builder, fresh per step) → gates → state store → the record.
Data: as J6, per step; project state (batch approval).
- R24 A batch approval names its steps; nothing outside them runs.
- R25 Nothing is ever approved by a timeout or an unanswered dialog.
- R26 Parked steps are listed with the reason and the dialog that clears each.
Edge cases: every remaining step depends on a parked one · weekly limit reached · laptop sleeps mid-step.

## J8 · Resume
Trigger: `/continue` after `/clear`, a crash, a closed laptop or a usage-limit stop.
1. Plan mode if the item is planning; a recap; the opener.
2. Mid-step it resumes in place; at a step boundary it asks for `/clear` first.
Parts: skills (continue) → state store → the record.
Data: reads project state, the newest plan file in `.rollcage/plans/` and NOTES.
- R27 All state is on disk; `/continue` rebuilds from disk alone.
- R28 The recap fits in a few lines: the item, what's settled, what's open, its Done when.
- R29 A usage-limit stop leaves a checkpoint that says where to resume and when the limit resets.
Edge cases: corrupt state file · plan or code edited by hand while away · plugin updated while away.

## J9 · Parallel lanes
Trigger: `/step` on spikes or independent steps.
1. The proposal: the lanes, a cost estimate and usage left in both windows; the user approves in a dialog.
2. Read-only and single-step work runs as background subagents; parallel write lanes run as separate sessions in
   worktrees the user creates from printed commands (D147); the user is told "no git until I say they're done";
   human-only parts go into one owner checklist.
3. Each returns a short finding; the main session merges them into the record.
4. For build lanes the user runs `/rollcage:integrate` (merge commands printed); the full suite runs after.
Parts: human (dialog, worktree commands) → agents or lane sessions → gates → the record → human (integrate).
Data: lane state in each worktree; integrate folds it into the main logs (D153).
- R30 Lanes are proposed only for steps with no dependency and no overlapping `Touches:`, with the cost first.
- R31 The user is told when git is safe again.
- R32 When a lane session can't start (no worktree, local settings not copied, background sessions unavailable),
  lanes run one after another and say so (D147).
- R33 The full suite runs after integrate.
- R57 A lane starts only with the project's local settings in its worktree (D147).
- R60 A lane writes state only inside its worktree; integrate folds it in once (D153).
Edge cases: overlap found mid-run · shared ports or databases · one lane fails · rate limit · merge conflict.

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
Edge cases: model too weak (anti-loop parks it) · endpoint down · machine asleep · hooks don't fire (S0.8).

## J11 · Retro
Trigger: the sprint's last step is `[x]`.
1. The engine fills the tables; Claude writes the text into `docs/retros/S<n>.md`.
2. The user decides each learning item in a dialog: promote, keep watching or drop.
3. The next sprint opens.
Parts: skills (retro) → state store + usage ledger → the record → human (dialogs).
Data: reads the usage ledger and events, rolled files included.
- R37 The user decides every practice candidate and learning proposal.
- R38 The retro's numbers come from the state store and the ledger, not from Claude.
Edge cases: sprint stopped halfway · no usage data.

## J12 · Postmortem and close-out
Trigger: the last sprint's retro is done.
1. `/rollcage:postmortem` writes `docs/POSTMORTEM.md`; the user approves it.
2. PLAN.md is closed out (final markers, actual hours, "Project complete").
Parts: skills (postmortem) → usage ledger → the record → human.
Data: reads the usage ledger and events, rolled files included.
- R39 The project can't be marked complete without an approved postmortem and a closed-out PLAN.md.
Edge cases: project abandoned without a last sprint.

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
Edge cases: an override reason left empty · an override on a floor with no bypass.

## J14 · Update
Trigger: Claude Code updates the plugin.
1. The first session on the new version shows its CHANGELOG lines once.
2. State is backed up, then migrated forward.
Parts: launcher → engine dispatcher → state store (backup, migrate).
Data: writes migration backups, then migrated state; reads the channel manifest.
- R43 An update during a step takes effect at the next session.
- R44 A migration backs up first; if it fails, the old state stays and the user is told.
- R61 Every Rollcage file and message carries a version; newer data makes Rollcage advisory, never crash (D155).
Edge cases: downgrade · two projects on different state versions.

## J15 · Remove
Trigger: `/rollcage:remove` (this project or `--everywhere`).
1. Every backed-up setting is restored byte for byte; the stub is removed.
2. `/plugin uninstall` is named as the last step; project files stay unless the user asks.
Parts: skills (remove) → human → config + state store → launcher (stub).
Data: reads settings backups, restores settings, removes the stub; `.rollcage/` kept unless asked.
- R45 Remove restores every setting it changed, byte for byte.
- R46 Uninstalling without remove leaves a working statusline (the stub falls back, D125).
- R62 Uninstalling without remove loses no settings backup and leaves a working statusline (D154).
Edge cases: settings changed by the user since setup · backup missing.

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
Edge cases: production detected only from an env variable (asked once) · incident ends without a note.

## J17 · Fix a bug
Trigger: the user reports a bug.
1. A one-step `fix` plan (J18 rules) is approved.
2. A test that names the bug fails on the symptom, then passes after the fix.
Parts: as J6, after one human dialog.
Data: as J6.
- R50 A fix needs a repro test seen failing on the symptom before the fix.
Edge cases: bug can't be reproduced · the repro needs production data.

## J18 · Small change
Trigger: a change of one step, such as a rename or a typo (D145).
1. A one-step plan with its assumptions, approved in one dialog.
2. The step runs as in J6, every gate included.
Parts: as J6, after one human dialog.
Data: as J6.
- R51 A small change costs one dialog and keeps every gate.
Edge cases: the change turns out larger than one step (split, D61).

## J19 · Something is broken
Trigger: a hook crashes, the statusline is wrong, or a gate seems stuck.
1. The message says what failed and suggests `/doctor`.
2. `/doctor` checks version, Node, settings, command collisions, timeouts and other approvers, each with its fix.
Parts: engine dispatcher (error) → skills (doctor) → config + state store (read-only).
Data: reads everything, writes nothing (doctor is read-only).
- R52 A failed hook tells the user what failed and how to fix it; it never fails silently.
- R53 `/doctor` names every problem it finds with its fix.
Edge cases: Node removed after setup · corrupt config · full disk.

## J20 · Pause
Trigger: the user wants an hour of throwaway experimenting (D146).
1. `/rollcage:pause "reason"` at a step boundary; an amber `paused` chip shows.
2. The floors keep running; everything else is off.
3. `/rollcage:resume` (or a new session) turns the checks back on and lists the files changed while paused.
Parts: skills (pause, resume) → human → gates (floors only) → statusline → state store.
Data: writes project state (pause and reason) and events.
- R54 Pause is human-only, refused mid-step, and keeps the floors on.
- R55 At resume, the files changed while paused are listed as unchecked and named by the next step that touches them.
Edge cases: pause forgotten for days · paused session ends in a crash.
