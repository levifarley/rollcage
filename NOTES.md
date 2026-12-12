# NOTES

Decisions, tradeoffs, mistakes and lessons, newest first. Architecture-level decisions also get an ADR in
`docs/adr/`.

## 2026-12-12 — Guided run, first 28 checks; D179 refined; D180
- The guided run works: 28 of 107 checks done in one sitting. The owner refined it live, each mirrored into D179:
  "Check N/total" headings; paste the screen back as the answer; `/clear` between checks; batch lines that need no
  answer; a label per paste saying where it goes, compact; questions at the top.
- My mistakes, each caught by the owner: a dialog in the same turn hid the instructions; a guessed working folder
  landed test sessions in an unrelated folder, because I hadn't checked how sessions start on this machine;
  a relative home path in a test session didn't resolve as I assumed; a multi-line paste is one prompt; a probe left
  switched on blocked the next batch. Fixes: check the human's setup first, a scratch folder, full paths, a
  per-prompt probe (`s02-probe=<channel>`).
- Design catches before code: a blocked prompt **always bounces back into the input box** (bad for `/later` and
  `/rollcage:status`, open); "clear context" on plan accept skips the ExitPlanMode PostToolUse (the approval gate
  must watch SessionStart `clear`); a `/loop` prompt looks typed (D119); plugin commands don't resolve by bare name,
  skills do; `decision: block` shows its reason only with `suppressOriginalPrompt`.
- Owner tangent → D180 (plan walkthrough before build; UI/UX counted as design iterations and committed once
  settled), P68. Assumed, not asked: the walkthrough as its own item after the step breakdown, the "design
  iteration" name, the held-back commit block.
- Mirrored into Rollcage: D179 amendments, R73, D180, P68.

## 2026-12-11 — Owner part guided in chat (D179)
- Owner tried the spike-wave checklist alone and couldn't: "nothing was clear about it, where to find files, what
  to run and where, what results im looking for, where to record, where to check off". Chose (dialog): fix it
  before the rest of the wave, guided in chat.
- Planning miss (D176). Cause: the 367-line checklist was a reference written for a reader who already knew the
  kit: shell helpers to define first, a second terminal for probes, several commands and a Look/Record per
  paragraph, five RESULTS files. Fix: Claude follows a script and does the file work itself; the owner pastes one
  full command per turn and answers a dialog.
- Four checks the plan named were never on the checklist (unattended ExitPlanMode, D140; Agent call → `agent_id`
  and `/rollcage:status` with no model turn, D177; the plan-limit chip). Added to the guided run.
- Mirrored into Rollcage: D179, P67; CLAUDE.md Build line; JOURNEYS step 2, E150, E152.
- Assumed, not asked: D179's wording, P67, the run order (S1 blockers first, admin-rights checks last), Claude writing the probe
  files itself, `spikes/guided/GUIDED-RUN.md`, deleting the old checklist once covered, S0.7's Node 20 vs 22 and
  snapshot questions waiting for the live latency rerun.

## 2026-12-11 — Product domain (D178)
- Owner registered getrollcage.dev for an eventual landing page, built outside the plan. rollcage.dev was taken,
  rollcage.sh too expensive, airollcage.com misreads in lowercase ("air-oll-cage") and drifts from the name;
  getrollcage.dev matches the .dev of the owner's next tool and keeps the name intact.
- Stored as brand.json `homepage` (D35); not linked from the coming-soon README, since it only redirects back to
  the repo for now. No docs/RENAME.md yet (S7), so its "check the homepage" line waits for that file.

## 2026-12-11 — Install channel settled (D5)
- Owner asked how users install; the answer kept getting lost because D5 stayed "proposed". Settled: the plugin
  marketplace is the only channel; npm and manual copy rejected (reasons in ADR 0001). Install, setup, update and
  removal are now all settled (D5, D124–D126), so area 10 of D135 has nothing open.

## 2026-12-11 — Agent and lane status view (D177)
- Owner chose (one dialog round, terminal-text mockup): the full entry per agent, a chip plus `/rollcage:status`
  plus a mod pane, and an amber flag after 5 quiet minutes that never stops the agent.
- What the map showed: the Agent tool gives no running totals for background agents (`totalTokens` is the last
  request only), so tokens so far come from each agent's `subagents/` transcript; `agent_id` in every hook input
  inside a subagent lets the engine record "now" with no model tokens; the agent's own PROGRESS.md line is a
  bonus, not the source of truth.
- Open for S0.2: how an Agent call links to its `agent_id`, and whether `/rollcage:status` can be answered by the
  UserPromptSubmit hook with no model turn.
- Mockup in the terminal, not an artifact: plan mode is read-only, and the view is terminal text anyway.
- Assumed, not asked: the file location and fields, the 60-char target, `says` from PROGRESS.md, init writing
  `refreshInterval: 2`, the hook-answered status command, the config key, retention with session state, the chip
  text. Nothing mirrored (a product decision; D157 already mirrored the working rule).

## 2026-12-11 — Owner direction: MVP first, risk sized to stakes, planning misses counted (D174–D176)
- Owner: "lets focus the timeline a bit more towards MVP first, add everything in as needed", and the MVP must be
  "a GOOD mvp", secure and to full standards; planning stays complete first; "once we hit BUILD i want this thing
  firing off ... with little questions or blockers"; "for us, I have no risk in this".
- My mistake: I framed the pre-mortem's scope cause as if Rollcage carried product risk. A project's stakes
  decide which causes are worth work (D175).
- Mirrored into Rollcage: D174–D176, P64–P66. Assumed, not asked: the `Tier:` field, later increments ordered by
  use, the regroup at the step breakdown, the planning-miss name and target zero.

## 2026-12-11 — Design pass part 8: pre-mortem and design-ready (D172–D173)
- Owner chose: a step-end sweep for files changed through shell commands; scripted first-run and adoption runs in
  the release check, no outside trial; and on scope, in their words, "why cant we just plan it out, built it, and
  if it takes longer than 5 weeks its acceptable?", so a long build is an accepted risk, not a cut line.
- The pre-mortem found a real gap: tdd-red-first, regression and test-integrity triggered only on Edit/Write, so
  `sed -i`, `cat >` or a script could change source or delete a test unseen. E85 had covered this for plan mode
  only. D172 closes it at step end.
- The old PLAN.md Risks list folded into DESIGN §3.13 (causes 7, 9, 11, 12, 21), so there is one copy.
- Design-ready check: areas closed, J1–J20 walked, pre-mortem done; `Covers:` waits for the step breakdown.
- Assumed, not asked: D172's and D173's details (hash list, size/mtime first, step end only, fixture projects,
  "more than the last release" fails); E156's 2 GB cap; E157; the S0.2 ExitPlanMode check; the wording of each
  accepted risk. Nothing mirrored (product decisions).

## 2026-12-11 — Design pass part 7: layer 6, lifecycle, testing, operations (D166–D171)
- Owner chose: a removed or renamed name works with a warning for at least one more minor, before 1.0 too;
  a broken release is fixed forward, with a pin path and `/plugin disable` in the meantime; bug reports paste
  the `doctor --all` output into an issue form.
- Writing down the pin path showed that the map lists pinning a tag only as an inference (a marketplace source
  `ref`), so S0.3b now confirms it live before the README tells anyone to do it.
- SECURITY.md and PRIVACY.md went into `docs/`: GitHub finds SECURITY.md there, and it's already on the brand
  allowlist, so no new allowlist entry was needed.
- Areas 10–12 closed; monitoring is `n/a`, because Rollcage is local only (D165) and doctor output takes its place.
- Assumed, not asked: D169–D171 as wholes (release check list, both docs and their contents, `covers:` tags with
  a coverage test that warns from S1 and fails at release, fixtures re-recorded per adopted minor, GitHub
  Actions); D166's "at least one minor" and once-per-session notice; D167's pin command. Nothing mirrored
  (product decisions).

## 2026-12-11 — Design pass part 6: layer 5, edge cases, failures, security, targets (D158–D165)
- Owner chose: only the floors keep blocking when Rollcage itself breaks; a threat model of Claude's mistakes
  plus planted instructions (not a person who turns it off); Rollcage overhead ≤ 10% of a typical step.
- Working through the breakage question showed a trap in D41's `onFailure: "block"`: if the whole engine is one
  program, a config or state bug would hold every floor-matched call. D158 splits out a floor core that reads no
  config or state, so only a bug in that small part can block, and `/plugin disable` is the way out.
- 152 edge cases now have ids and behaviours (E1–E62 under the journeys, E63–E152 cross-cutting); DESIGN §13 is
  a pointer. A new test checks unique R/E ids, a behaviour after every `→`, and no "Edge cases:" line left; seen
  failing on the 20 leftover lines.
- Assumed, not asked: D161–D165 as wholes (numbers, drills, `res:<name>`, accessibility and platforms, privacy);
  the floor-core split and once-per-session notice (D158); the 25% heavy and 3k always-on caps (D160); every
  default behaviour for an edge case §13 left undecided (non-git, monorepo, binaries, setup halfway, remove with
  changed settings, session outside the root, and the rest listed in the plan).
- SECURITY.md and the privacy page wait for layer 6 (operations); nothing mirrored (product decisions).
- My mistake: I flagged DESIGN §3.4's "S2.3" as a stray step from a grep hit without reading around it; it is
  the step-format template inside a code block. Owner chose to leave it. Read the context before calling
  something misplaced.

## 2026-12-11 — Design pass part 5: layer 4, contracts and data (D151–D156)
- Owner chose plan files in the project (gitignored), short-lived pre-edit copies with logs kept, and lane state
  in each worktree. Side note: the owner wants each agent's status easy to reach, like Claude Code's running
  subagent list with token use underneath; settled after the step (D87).
- Working out the staleness rule showed something useful: plan usage only rises inside a window, so a stale value
  is a floor. Below a threshold it means ask; at or over the checkpoint or floor it still holds until `resets_at`
  (D156).
- D125's open amendment closed: user data moves to <Claude config dir>/rollcage/ (D154), which also covers
  CLAUDE_CONFIG_DIR.
- Assumed, not asked: showClearContextOnPlanAccept; 10 MB roll-over, 30-day sessions, last 3 migration backups,
  last 5 channel builds; the lane-fold marker; D154, D155 and D156 as wholes, including the 5-minute age.
- Side note settled after the step (dialog): a new planning item, the agent and lane status view, before the step
  breakdown; and D157 now for our own work (each background agent writes PROGRESS.md, I show per-agent status with
  tokens on request), mirrored with P63 and a CLAUDE.md Build rule. Assumed, not asked: the file name and layout.

## 2026-12-11 — Design pass part 4: layer 3, parts and boundaries (D147–D150)
- Owner chose separate sessions for parallel write lanes (works in the sandbox, usage per lane, one command per
  lane), a per-user usage snapshot (limits are account-wide), and no Agent SDK unless S0.2 shows it's needed.
- Walking J9 through the parts found a gap: a worktree has no gitignored local settings, so a lane would run
  without the sandbox or plan mode. D147 copies them in and a lane refuses to start without them (R57).
- D2's index line still said "lanes use worktree isolation"; updated with D147.
- Assumed, not asked: D150 as a whole (parts table, one writer per state file, Claude's state edits denied,
  `plugin/` folder); the snapshot file name; lanes watched via `claude agents --json`. Nothing mirrored (product
  decisions).

## 2026-12-11 — Design pass part 3: layer 2, journeys (D144–D146)
- Owner chose to walk all journeys in one layer (19 drafted, the pause journey from round 1 made 20), small
  changes with every gate and one dialog, and a pause with the floors kept on ("good catch. option 1").
- Walking the batch journey (J7) found a gap: D32 needs `/clear` between steps, but nobody is there to type it.
  D121 already resolves it (each batch step is a fresh subagent), recorded on D144.
- Assumed, not asked: JOURNEYS.md as its own file; no format test yet (the D138 parser checks the ids in S1); the
  first-session install hint; batch steps as fresh subagents; pause refused mid-step, kept by `/clear`, ended by
  a new session, `/rollcage:resume` not human-only, files changed while paused listed as unchecked. Nothing
  mirrored (product decisions).

## 2026-12-11 — Design pass part 2: layer 1, users and glossary (D142, D143)
- Owner picked solo developers as the v0.1 tie-breaker, Pro-sized defaults and a Claude-drafted glossary the
  owner reviews in the plan; the glossary (45 terms) was approved with the plan.
- Pro first means API users (no `rate_limits`) reuse D141's per-step token budgets rather than a second model.
- Assumed, not asked: problem and goals from D80 and the name from D69 not re-asked; the deferred team features
  (shared approvals, review roles, plan merge handling); the API fallback; no glossary test yet; the glossary
  wording is Claude's draft. Nothing mirrored (product decisions).

## 2026-12-11 — Design pass part 1: the map's plan impact (D139–D141)
- Mods: owner asked "can we stay command/hook based and build the mods on top of that?" → D139, ADR 0019. Mods
  are restricted on managed and Team/Enterprise machines and can override blocks elsewhere, so nothing correct or
  safe depends on them; the ~70 ms hook start is engineered down in S0.7 instead.
- Approvals: owner rejected a timeout ("sometimes i leave my laptop for a bit before starting a run") but wants
  long unattended runs → D140: dialogs wait, a timed-out answer never approves, one approval covers a batch, and
  steps needing new approval park as `[!]` while the run goes on.
- The other map amendments were accepted as written (D141); each row carries an "Amended (D141)" note.
- The index test caught two lines over 240 characters (D41, D77); shortened, the detail stays on the rows.
- Assumed, not asked: one umbrella D141 instead of a D-number each; new items and spike changes carried to the
  design-pass layers and S0.x goals, not decided now; D125's new home left to the data layer; no PRACTICES row
  and nothing mirrored (product decisions); D38's index line now says `/rollcage:plan`.

## 2026-12-11 — S0.0 capability map (D133)
- Four background lanes wrote `spikes/S0.0/<lane>.md`; the main session merged them into `docs/CAPABILITIES.md`
  (header, 10 areas, open live checks, plan impact) and deleted the lane files. Interview answers: 4 lanes by
  area, every capability listed with detail only where the plan changes, a format test written first.
- Lanes disagreed on per-subagent usage (transcripts vs telemetry only); the disk lane's probe found live
  subagent transcripts with `message.usage`, so the map says tokens yes, plan share no.
- The format test caught two real defects in the merged file: an unescaped `|` that split a row, and a
  "Not documented" row with no source. Mods are the largest open question (proposed ADR before S0.4, S0.7).
- Owner side note (mid-step, D87): the README cost line should say the extra tokens buy better work; draft
  avoids "more efficiently" until measured (D123). Settled after the step: wording approved in a dialog,
  template + README rendered.
- Assumed, not asked: area order with a 10th "live usage" section, the five table columns, lane files deleted
  after the merge, no ADR (research, not architecture).

## 2026-12-11 — End-to-end design coverage (D135–D138)
- Owner: "I want us, and rollcage, plan from end-to-end of the system completely before building anything. less
  questions later, less bugs, less rewrites, easier automation." AI planning gets in the weeds: good for code, not
  for architecture; inexperienced users benefit most.
- Gaps found in our own design: no journeys, contracts between parts, data lifetimes, failure handling, threat
  model, numeric targets or requirement-to-step links (7 of the 12 areas never asked).
- Round 1 answers: checklist + journey walk + pre-mortem + link table, plus business-logic and general edge cases
  (owner's text) → D135, D136, D138; top-down layers → D137; order: S0.0 map → design pass on Rollcage → live
  spikes → step breakdown. P60–P62.
- Assumed, not asked: `R<n>`/`E<n>` ids, the `Covers:` field, `design-ready` severity (warn / ask / deny), the
  pre-mortem wording; no ADR (workflow, not architecture).

## 2026-12-11 — No-PRs maintainer stance (D134)
- Owner maintains public projects for their own use: constructive issues welcome, no PRs, fork freely. GitHub's
  "Collaborators only" PR setting (Feb 2026) enforces it; it's human-only. README line + CONTRIBUTING.md.

## 2026-12-11 — S0 spike wave, session 1 (D121; D130–D132)
- Five background agents: docs research, S0.5, S0.6 (launch refused), S0.7, kits + owner checklist. Findings in
  `spikes/*/FINDING.md`; the kits stay for the owner's sitting (keep: owner runs them; session 2 deletes them).
- S0.5: owner wants any language and stack, no lock-in (same goal for jackstand). Proven stack-neutral; full copy
  + future mtime + control run + root-path scan. A Python `.pyc` race gave wrong answers 8/9 without the mtime bump.
- S0.6: worktree isolation fails in the sandbox and leaves a locked worktree; the owner cleaned it with `-f -f`.
  Cause: sandbox placeholders, incl. `.git/config.lock`, which also broke the owner's git config write.
- Sandbox placeholders made `git status` list 20 fake files while agents ran → D130 (owner): no git while agents
  run; the commit block comes after. P56.
- S0.7: plain Node startup misses p95 < 80 ms in the sandbox (66/83 ms bare); only a V8 snapshot passes (46 ms).
  Open for the owner: Node floor ≥ 20 vs ≥ 22 (D1, Node 20 is end of life), snapshot vs a looser target.
  `claude plugin eval` publishes its report unless `--no-publish`.
- Docs: no hook input carries the version (the statusline input does); a hook can switch to plan mode only via a
  PermissionRequest `setMode`; `initialUserMessage` is not documented for the interactive terminal (D116 at risk).
- Owner side notes: D131 (local lanes show usage marked `local · free`), D132 (all build work in background
  agents; chat stays free; interviews stay structured; amends D121, P57), production-grade review item (13 points,
  incl. live usage tracking).
- Owner after the report: map everything Claude Code exposes before more spikes ("we need to know what we are
  working with"); S0.0 added, live spikes `[!]` waiting on it; D133 (amends D104), P58. Live usage tracking
  moved into S0.0.
- Assumed, not asked: `spikes/docs/`; S0.6 finding written by the main session from read-only observation; S0.6
  `[x]` with the live run on the checklist; D131's `local · free` wording.

## 2026-12-11 — `/continue` switches on every item (D129)
- Owner: "when i /clear and /continue i keep forgetting to put in /plan mode. can that be done automatically…
  you were able to do it earlier, and that was beautiful."
- Cause: `/continue` step 2 switched only on a "planning item" (Pre-S0, step breakdown, interview, design). The
  S0 spike wave wasn't on the list, so Claude ran tools without switching, although the wave opens with briefs
  that need approval. Sorting items was a judgement call, and judgement calls drift.
- Fix: `/continue` calls EnterPlanMode first on every item when the live mode isn't plan (staged in
  `.rollcage/private/continue-SKILL.md`; the owner copies it in). Build steps pay one ExitPlanMode approval they
  needed anyway (D119). CLAUDE.md Plan rule updated.
- Still open for S0.2: whether a hook can switch without Claude, and whether `/clear` keeps plan mode (D88).
- Assumed, not asked: the D129 number; P55 wording; marking S0.1b's `After commit:` done from the diff evidence
  (the opener asking about it was interrupted).
  → practice candidate: P55 (promoted directly by the owner).

## 2026-12-11 — Drift: standards moved to CLAUDE.md (D128)
- Owner: "instead of playing whackamole with memory issues for standards we establish… drift is one of the
  biggest pain points for users with AI coding."
- Why rules drifted: only CLAUDE.md and the memory index load every session; the rule bodies sat in 19 memory
  files that load only when something opens them, and can be summarised away after compaction. 16 of the 19 were
  project standards with public D-numbers, and several were copied in 2–3 places (memory, CLAUDE.md, `/continue`).
- Proof in this session: the "Feedback or side notes?" options came out as "None · Exit after this round" instead
  of "Nothing to add · Stop the interview, urgent"; the D105 mirror was missed the same way.
- Fix: CLAUDE.md "How we work", one line per rule with its ref, grouped by when it applies. New
  `test/docs/claude-md.test.ts` (seen failing with no section, and on a planted D999). Memory keeps only personal
  notes; the staged `/continue` points to CLAUDE.md instead of restating the opener.
- Assumed, not asked: the 120-line cap; writing the test now; `.rollcage/rules.md` as the users' file name.
- Rule checks on model behaviour (question tag, report order, opener) need hooks: Rollcage's gates, S1+.
  → practice candidate: P54 (promoted directly by the owner).
- Owner side note: "you just entered plan mode by yourself! can we do that with rollcage?" Yes, that is D106;
  recorded as S0.2 evidence (no consent prompt from auto mode).

## 2026-12-11 — Install and init, start to end (D124–D127, D105 amended)
- Owner at the opener: "we never covered installation and init". Right: pieces sat in D28, D36, D88, D114,
  ADR 0001 and §6, but nothing said which file each command writes, what a teammate's clone gets, or how to leave.
- Found: `/plugin uninstall` runs none of our code, so a `statusLine` pointing into the plugin breaks and D36's
  restore never runs; the plugin path changes on every update too. Fix: a stable stub in `~/.claude/rollcage/`
  that falls back to the user's own statusline, and a human-only `/rollcage:remove` (D125).
- Owner chose local-only settings (D124): init never edits the shared `.claude/settings.json`; each teammate
  installs and runs `/rollcage`. Tradeoff accepted: a clone is unprotected until they do.
  Assumed, not asked: the one-time SessionStart line on a clone without local settings, and the hub running only
  the local half of init there.
- Init is minimal, then goes into `/plan` or adoption; PLAN.md, NOTES.md and ADRs come with the first approved
  plan. Updates only through Claude Code's plugin update (D126).
- Lifecycle in every plan (D127): Rollcage's own plan reached S0 without it. → practice candidate: P52 (promoted
  directly by the owner).
- Mirroring lapse: the owner's side note "that needs to be handled standard in rollcage as well" got a "what should
  Rollcage do?" question instead of a mirror, although D105 already said so. Cause: the rule lived only in memory
  and a DESIGN row. Fix as in S0.1b: the rule is now in CLAUDE.md's working rules, D105 amended (mirror without
  asking, report under "Mirrored into Rollcage"). → practice candidate: P53 (promoted directly by the owner).
- §7 items renumbered for the lifecycle item; the §4.4 reference updated (P24).

## 2026-12-11 — S0.1b: rule drift fixed at the source
- Cause (recap): only the memory index loads; its lines named topics ("always a commit block") while the rules sat
  deep in one long file, so a session saw the topic and guessed the rule. Same risk for the 123-row decision log:
  rows are paragraphs with amendments appended, so the current rule is hard to read off.
- Decision index `docs/DECISIONS.md`: one line per D-number, amendments folded in, reversed ones say "reversed by
  Dn". `test/docs/decisions.test.ts` checks every log row has a line, in order, and that exactly the reversed rows
  are marked. Found on the first run: the §6.1 audit checklist reuses `D1`/`D2` as row ids, so the parser reads
  §2 only (own test case). Seen failing on the stub and on a planted missing D57.
- CLAUDE.md now holds the commit-block rule (always loaded) and points to the index before DESIGN.
- Memory: the 12-topic collaboration file became 11 one-rule files; every index line now states its rule. The old
  file couldn't be deleted from the sandbox (read-only mount for commands); it is a pointer with no rules left,
  for the owner to delete.
- Staged `/continue` (`.rollcage/private/continue-SKILL.md`): opens the memory files the item needs, whole, and
  reads DECISIONS.md instead of the log. Takes effect after the owner copies it in.
- D47 note in §11.2: the learned profile is loaded whole, never summarised. → practice candidate: P48.
- Assumed, not asked: index lines capped at 240 characters by the test; the index is a tool for building Rollcage,
  not yet a feature for users (no D-number; a candidate for the S1 retro via P48).

## 2026-12-11 — Owner side notes 2: commands, learning, subagent briefs, naming, rework (D119–D123)
- Command-driven (D119): development is driven like planning, by commands (`/step`). Approval comes only from
  ExitPlanMode, dialog answers or `/approve`; the approval word, the conversational phrase list and
  APPROVAL-CASES.md are gone (D27, D89 reversed, ADR 0006 amended). Tradeoff: "go ahead" in chat no longer approves,
  so Claude raises a dialog every time; in exchange nothing can be misread and S3 loses the matcher and its 31 cases.
  → practice candidate: P51.
- Learning (D120, ADR 0017 amended): kept, but judged from the record at step reports and retros instead of
  keyword signals, counters and decay timers. Kept over removing because Claude Code's auto memory is per project
  and has no integrity floor; the cross-project profile and the floor stay.
- Subagent briefs (D121): a complete step is a subagent brief; spikes fan out in parallel, each agent owns its
  folder, only the main session edits the record, human-only parts become one owner checklist. The S0 spike wave
  is the reference run. Owner feedback: "the workflow we are building together is how Rollcage handles it."
  → practice candidate: P49.
- Problem, solution, name first (D122): every interview opens with the problem and the solution; on a new project
  the name comes next, before architecture. §7 items renumbered (§4.4 and P37 references updated).
- Rework ratio (D123): source + test lines deleted or rewritten that an earlier step wrote ÷ lines added, spikes,
  generated files and `Removes:` excluded, from snapshots. → practice candidate: P50.
- Install scope (owner question, no decision needed): installed once per user from the marketplace, dormant
  everywhere until `/rollcage` initializes a project; profile global, config and state per project.
- Claude's wishlist (owner asked): commands over phrases (D119), a step card with usage left (S2), a decision index
  (S0.1b), a brief + return contract (S5), test results as counts + first failure. None weakens a gate.
- P32 (matcher tests from real messages) dropped: no text matching left.
- Assumed, not asked: nested `claude -p` fails inside the sandbox (sign-in tokens hidden); the first spike agent
  checks it. `/approve` takes optional step ids. No new ADR for D121 (§9.2 holds it).

## 2026-12-11 — The checkbox lands in the step's commit (D118)
- Owner: S0.1's `[x]` needed a second commit because `Done when:` included the public push, which can only come
  after the commit. D118: `Done when:` ends at the commit, post-commit human actions go on `After commit:`, `[x]`
  and the logs are written before the commit block, the next opener confirms the follow-ups, and the
  plan-checkbox gate refuses a commit block while the step is `[~]`. D51 amended, P47 promoted directly (D105).
- Assumed, not asked: a missed `After commit:` action is carried, not a reopen; no new ADR (ADR 0012 already
  covers the plan-checkbox floor).

## 2026-12-11 — S0.1: repo skeleton, brand-leak scan, coming-soon README
- Built test-first: stubs first so every assertion failed on its own check (not on a missing module), then the
  code. 16 tests green, 2 `todo` for install/uninstall. Done-when checks run by hand: a planted brand string in
  `src/` and a stale README each failed the suite, then were removed.
- Leak scope (owner): product files only. The design record (docs/, NOTES.md, CLAUDE.md) stays readable history,
  allowlisted; ADR 0008 and D35 amended. The first real run caught a leak in the scanner itself (the state-folder
  name in its allowlist), now read from `brand.stateDir`. → practice candidate: P46.
- README render (D101): `scripts/readme/template.md` + `{{field}}` from brand.json, zero dependencies, unknown
  placeholder throws, freshness test. Before-code count frozen: 119 decisions, 23 amended or reversed.
- Toolchain: Node wasn't installed; the owner installed the distro's `nodejs` (v22). npm's home
  cache isn't writable in the sandbox, so installs use `--cache "$TMPDIR/npm-cache"` (in CLAUDE.md).
- Owner question: why the questions looked different. They were build decisions, not interview rounds, so they
  had Recommended options; the "50" follow-up was improvised because the opener text had no before:/after: prefix.
- Assumed, not asked: tooling lives in `scripts/` (outside `Touches:`, because the render needs a home);
  package.json has no `name` (private, keeps the brand out); the header has no hero SVG or badges yet (hero is S7,
  no CI yet); the docs index lists only docs that exist; the fixture HOME is written by code, so no shell-rc files
  sit in the repo; `.gitignore` unchanged (already covers node_modules and coverage).
- Cleanup: stubs replaced, planted file and `src/` removed, no processes started; npm cache in `$TMPDIR` only.

## 2026-12-11 — Command-first, later notes, /continue anywhere, cleanup standard (D114–D117)
- Command-first (D114): bare `/rollcage` is a hub (setup when there's no project, status + menu in one), five core
  commands have bare names, typed phrases keep working with a one-time hint. Safety detection (planning intent,
  D89 approvals) still reads free text, so command-first never makes a gate easier to miss.
- Later notes (D115): `/later` or `later:` is blocked by the UserPromptSubmit hook and saved, so a note never steers
  a run; D87 ideas share the same list. The idea chip D87 removed comes back as `later N`, because now it shows
  something saved, not something parked.
- `/continue` anywhere (D116): the owner asked for `/continue` to clear too. A docs check found no documented way
  for a plugin, skill or hook to run `/clear`, set the Tab suggestion or prefill the input. A keybinding could run
  `/continue` in one key, but the owner chose "clean or nothing": `/clear` alone resumes only if S0.2 shows the
  SessionStart `initialUserMessage` starts a turn; otherwise `/clear` then `/continue`. No keybinding, no feature ask.
- Cleanup (D117, owner opener note): tidy pass, stray files, processes and resources, spikes and mockups, with a
  checklist in the step skill and a `cleanup` gate for what a script can see (ADR 0012 amended, no floor).
- Tradeoff: bare names can collide with other plugins; accepted, `doctor` warns and the namespaced form always works.
- Mistake: options were offered (keybinding ladder, Tab suggestion) before checking whether each was clean; the
  owner rejected the half-measures. Checking the platform facts first (a docs agent) made rounds 2–3 concrete.
- Assumed, not asked: the D-numbers, `later.md`, a one-time hint per project, `cleanup` severities copied from D60,
  `keep: <reason>`, spikes/mockups deleted only after the finding is recorded, no new ADR, README row 5 → `/continue`.
- Pre-S0 is complete. Next: S0.1.
- → practice candidate: P44, P45.

## 2026-12-11 — Visual identity: no glyph, branded prompts, hero (D109–D113)
- The glyph was settled in three steps. First came single glyphs (◈ ⬢ ▣ …). Then the owner asked for a `#` cage
  that morphs per state, like Claude Code's processing animation. After seeing the `#` families, the owner proposed
  scrapping the glyph. The gradient `[rollcage]` tag is now the only mark: one identity across the statusline,
  messages, banner and README, and no resemblance risk (D69). The state lives in the tag's colour and words, with
  a shimmer while working if S0.4 allows.
- Owner feedback: everything Rollcage prompts must be identifiable as Rollcage, not only Claude Code's UI. The
  question window can't be coloured, so the questions start with `[rollcage] ` (D110).
- The owner had to ask what "TDD red→green" means, so the chip became a pass/fail count (D111). The TDD order is
  still enforced by the red-first gate; only the label changed.
- Hero B (the wordmark over a statusline strip), tagline "Build it right, whoever you are." (the owner wanted "good
  engineering for everyone" without the word engineering), social card, no custom icon (D113).
- Mistake: mockups were handed over as `!` commands that write a file to open. The owner never ran them and
  couldn't see the designs ("I have no idea what you are talking about"). A private link pasted in chat worked at
  once. The link also has to be in the chat text: a question window that follows can hide it.
- Tradeoff: no logo means no avatar/favicon and a less memorable mark at small sizes, accepted for one consistent
  identity.
- Assumed, not asked: the D-numbers, the ASCII fallback wording, only non-zero test counts, ordinary chat text
  stays untagged, no new ADR (an amendment line on ADR 0015).
- Side notes from the owner, now a Pre-S0 item: command-first standard, non-blocking "later" notes, a `/clear`
  that resumes by itself.
- → practice candidate: P42, P43.

## 2026-12-11 — Retro + postmortem template (D108), /continue (D106), opener (D107)
- One 8-section template for the sprint retro (half a page, `docs/retros/S<n>.md`) and the postmortem (one page,
  `docs/POSTMORTEM.md`), DESIGN §4.4. One shape means the postmortem is cheap to assemble from the retros. The engine
  generates the tables; Claude writes the text.
- Owner additions: an 8th section, "Future updates to consider"; the postmortem must learn from all sprints
  together instead of repeating what the retros already recorded; and its final action is a PLAN.md close-out, so
  the plan holds the project's final state.
- Tradeoff: a fixed one-page cap can squeeze a long project, accepted because a postmortem nobody reads helps
  nobody.
- /continue (D106): the owner noticed that "continue plan" works only because it reminds him to switch to plan
  mode, and asked for a short command that does the switch. A skill can call EnterPlanMode (one click); whether a
  hook can switch alone is still open (S0.2). The prompt-time reminder became the same switch. Tradeoff: one click
  per switch, but a mode change started by the model should always need consent.
- Opener (D107): the owner picked "Before: handle first" and found nowhere to type. Options are now Continue · Exit,
  and text goes in Other with `before:` / `after:`.
- Assumed, not asked: the D-numbers, the "Exit" wording, the templates in §4.4, the skill file handed over through
  `.rollcage/private/`, one follow-up question for opener text without a prefix.
- → practice candidate: P38–P41 (promoted directly by the owner).

## 2026-12-11 — Build steps written last (D104), our workflow is Rollcage's (D105)
- Gap found when the owner asked how the build steps look: only S0 had steps (missing Estimate, Depends, Lenses,
  Budget); S1–S7 were one-paragraph summaries, and nothing said who breaks them down or when.
- First version (all steps written before S0) reversed within the session by the owner: the steps are written
  last, after the S0 spikes, from the full plan (DESIGN, ADRs, findings), with hour estimates and never dates.
  "Better input = better output" is now a core value in DESIGN §1. `/rollcage:plan` follows the same order for
  users: a plan with spikes gets a second approval for its steps.
- Tradeoff: the build plan can't be seen in full until S0 ends, in exchange for steps built on proven assumptions
  and nothing planned mid-build.
- D105 (owner): workflow changes the owner asks for while building Rollcage become Rollcage's defaults for users
  at once (private system setup excluded); only observed lessons wait for the retro. "We are a live test of what
  we are building."
- → practice candidate: P37 (promoted directly by the owner).

## 2026-12-11 — README outline + demo script (D101–D103)
- Settled in two rounds, all on the recommended option. The README is a short landing page with the details in
  `docs/` (D101, outline in DESIGN §12.1). The owner noted that this itself shows good document organization.
- Proof that planning pays (P33) is a generated stats block counted from the decision log (D102). Tradeoff: a small
  render step and a tier 0 freshness check, in exchange for numbers that never go stale.
- Demo (D103, `docs/DEMO.md`): one feature start to end, a real session trimmed and sped up, cuts marked.
  Tradeoff: every re-record costs a real session, but the demo can't oversell.
- Assumed, not asked: a Python demo project; the block comes from an on-screen "skip the test" request; the
  amended/reversed keyword rule; the README template mechanism (left to S0.1).
- D97 amended (owner): the opener now asks "are there any other changes or considerations to handle before or
  after this task?" in plan and build sessions.
- → practice candidate: P36.

## 2026-12-11 — Minimum Claude Code version + `doctor` checklist (D98–D100)
- `doctor` was named in nine places but had no checklist, and there was no version policy. Settled in three
  rounds: every answer on the recommended option except "no report/JSON mode in v0.1".
- Minimum = the oldest version with recorded fixtures (D98), so it is measured, not guessed. Below the minimum
  Rollcage is inactive and loud. Tradeoff: the user loses protection on an old Claude Code, but Rollcage never
  pretends to protect when it can't trust its inputs.
- Newer versions are verified (D99, owner's wording): validated live, recorded as verified after a clean session
  with the core events. Assumed, not asked: the core-event set (SessionStart, UserPromptSubmit, PreToolUse,
  PostToolUse, Stop) as the "verified" bar. S0.2 gets a new question: how a hook learns the Claude Code version.
- `doctor` is read-only (D100): no second path around the gates; each finding points to promote, customize or a
  human step.
- Owner note: checks must not be spammy unless something needs attention → quiet when clean.
- → practice candidate: P35.

## 2026-12-11 — Config schema v1, extension manifest, TestProvider (D91–D97, ADR 0018)
- Four gaps came out of reading the design. A committed project config could weaken gates in a cloned repo. Project
  extensions would run from unsandboxed hooks. Providers that need test runs had no shape. And "enforcement key"
  was only prose. All four settled in three rounds, each on the recommended option.
- Project config is pinned per machine (D91): weakening values wait for a human promote there, strengthening ones
  apply at once. Tradeoff: a team's agreed exemption needs one promote per machine, in exchange for "cloning a repo
  never turns gates down".
- Extensions run from hooks only when promoted and checksum-pinned, and never run tests (D92, ADR 0018). Slow or
  test work goes through a two-phase `run` that Claude executes in the sandbox (D95). Tradeoff: one extra tool
  round-trip per provider run.
- Every config key is tagged with the direction that weakens it (D93), so the D57 check is one generic function
  and a new untagged key fails a test. `tests.command` counts as enforcement with any change, because a wrong
  command could fake a green run.
- `gates.<id>` (D94) lets a user soften one noisy gate without dropping the whole profile; floors stay locked.
- Extension gates are never floors, and timeouts are fixed at 500 ms on the tool path and 5 s at step end (D96).
- Assumed, not asked (shown in the draft table, not objected to): defaults `git: human-only`,
  `budget.sprintTokens` 600k, `overnight.window` 01:00–05:00. An unknown extension `apiVersion` disables it.
- Side notes from the owner: frequent design changes prove that planning is cheap and rewrites are expensive (goes
  in the README brief); ask "anything on your mind?" before starting a step or interview (D97); after `/clear`,
  "continue plan" is enough (README line). D84 check found the statusline mockup item in §15 but not in PLAN.md;
  added.
- → practice candidate: P33; P34 promoted directly by the owner (D97).

## 2026-12-10 — Conversational approval, side notes, live plan-mode check (D89, D90, D88 amended)
- Approval spec (D89) in two rounds, all on the recommended option. The list is fixed and English only. A phrasing
  it misses falls to *none*, and the user approves by dialog or approval word: fail-safe on purpose. Tradeoff:
  natural approvals sometimes need a second try.
- Mining the owner's real messages found two things a made-up list would miss. "no feedback, draft approved" means
  negation has to be scoped to the clause. A typo ("imeplent everything") doesn't match at all, which is fine for
  safety but kept as a private test.
- The hook doesn't parse scope ("1 and 3", "all but 2"); Claude maps it in the echo and the Stop hook checks that
  the quote is real and the steps exist. Chosen over a scope parser, which would be brittle with free phrasing.
- Side notes (D90): the owner wanted a second fill-in box under "Other" for unrelated points. Claude Code's dialog
  can't do that, so every round ends with a fixed question instead. The owner then merged the separate feedback
  question into it: one question, "Feedback or side notes?", and Claude says how it sorted each answer. Rounds keep
  3 design questions.
- D88 finding: `defaultMode: "plan"` was set, yet the session came back in auto mode after `/restart`. Cause unknown
  (S0.2). SessionStart now checks the live mode.
- Assumed, not asked: P28/P29 added as candidates from the last session's notes; the cases live in
  `docs/APPROVAL-CASES.md` as the S3 fixture.
- → practice candidate: P28, P29, P32; P30 and P31 promoted directly by the owner (D90, D88 amended).

## 2026-12-10 — Session lessons become standards (D83–D88, D46 amended, D68 reversed)
- The owner asked for a review of how we worked this session. Found: resuming a paused interview meant digging
  through old plan files (D83); the rename step's memory copy silently never happened (D84); an assumption went in
  without being asked (D85); plan and drafts were approved separately, twice (D86).
- Idea parking (D68) reversed by the owner: parked ideas waited until the retro. Now an idea is routed after the
  step (decided at once in plan mode, or added to the sprint plan), and "Any feedback?" lines at each step report,
  retro, postmortem and plan approval give more chances to speak up without more questions (D87).
- Every session starts in plan mode (D88): the owner forgets to switch during interviews. Tradeoff: one more
  approval per session, accepted because it enforces approval before building and before unscheduled changes.
  Open: whether `/clear` keeps the mode and whether a hook can switch modes (S0.2).
- D46 amended at plan review: the way the owner and Claude work together is part of the blueprint. Lessons now
  surface in every step report, not only when asked.
- → practice candidate: P21–P23, P25–P27 (promoted directly by the owner), P24; P14 reversed.

## 2026-12-10 — Spikes standard in planning (D82)
- The owner liked Rollcage's own S0 spikes and wants every Rollcage plan to work that way. Every plan, even a
  quick or one-step one, lists its risky assumptions and proves each with a spike before building on it.
- Tradeoff: every plan must address risk, even small ones; `No spikes: <why>` keeps that to one line.
- Dependent build steps wait through `Depends:` (`spike-first`, warn/ask/deny), not a floor: coach users get
  advice. A failed spike reopens planning in plan mode for the affected part only.
- → practice candidate: P20 (promoted directly by the owner, D82).

## 2026-12-10 — Adaptive learning mechanics (D47, D81, D52 amended)
- D47 settled in three interview rounds. All four signals count; implicit ones need 3 occurrences over 2+ sessions.
  Explicit statements are offered at once, everything else waits for the retro (D54).
- Owner chose "everything decays": candidates after 30 quiet days, unused preferences after 90. Tradeoff: Rollcage
  may ask about stable preferences that just didn't come up.
- Evidence is a short paraphrase and a quote of at most ~100 characters. Weaker at the retro than full quotes, but
  keeps secrets and personal details out of state.
- Assumed, not asked: a preference the user goes against 3 times is also proposed for removal. Check at the first
  retro.
- Owner feedback between rounds: learning must never weaken Rollcage's core integrity (D81, ADR 0017). An allowlist
  plus a `learning-integrity` floor checked on load, so hand edits are covered too. Tradeoff: the keyword match
  errs toward rejecting harmless lines, which then need rewording.
- Owner feedback: putting the feedback question in the next round's questions worked better than a separate
  stop. D52 amended.
- The rename step's memory copy hadn't happened; done in this step.
- → practice candidate: P19 (promoted directly by the owner, D52 amended).

## 2026-12-10 — Renamed to Rollcage; standards round 2 (D69–D80)
- The project was called **ClaudeMod**. Anthropic's trademark guidelines and the Agent SDK branding rules don't allow
  a name built on "Claude" (or an asterisk glyph like Claude's) without permission, so it was renamed before any code
  existed: every doc, ADR and private note, and the state folder. The project folder is moved by the owner. Old
  name kept only here and in ADR 0015.
- Name choice: garage theme (sibling to jackstand) but clarity first. Piggyback-ECU names were the inspiration;
  real unit names are other companies' marks. Crew Chief, Scrutineer and Torque were already Claude Code plugins.
- Local-model lanes ship in v0.1 (D70) instead of "design now, build later": the owner wants design once, build
  once. Lanes always run inside Claude Code so every gate applies; tradeoff: depends on Claude Code accepting a
  local endpoint (S0.8). v0.1 grows by about a sprint (S5b).
- Overnight runs (D71) must not fight other nightly jobs on the machine or its Claude usage: local backend
  only, a window, defer on lock files/processes/battery.
- Reuse without knock-on effects (D72–D73): the blast-radius gate plus contract tests for shared code. Tradeoff:
  the regex import scan misses dynamic imports; the full suite before `[x]` (D79) is the safety net.
- The linked notes page turned out to be a local-AI course; only test tiers, plain-English scenarios, human
  spot-checks and local delegation were taken.
- → practice candidate: P16 (promoted directly by the owner), P17, P18.

## 2026-12-10 — Plan mode for every planning step (D38 amended)
- The owner started the D47 design step with "start adaptive learning mechs". Claude began working outside plan
  mode (one PLAN.md marker edit) and didn't flag it. D38's reminder only looked at planning words in the prompt.
- Fix: starting a PLAN.md item whose work is planning (interview, design, Pre-S0 item) now counts as planning
  intent, whatever the wording. Edge case added to §13.
- D47 interview started; round 1 (signals, when proposals are shown, threshold, personal vs project precedence)
  not yet answered. Draft plan kept outside the repo.
- → practice candidate: P15, promoted directly by the owner (D38 amended).

## 2026-12-10 — Engineering standards, customization check, production hosts (D57–D66)
- Eight standards settled, all on the recommended option: static checks and debug leftovers count only what's new
  in the step (baseline otherwise), so adopting a messy repo doesn't block on day one. New deps and breaking
  changes are *ask floors*: coach asks too, because both outlive the step and are cheap to ask about.
- Review cost on Pro: the reviewer subagent runs only when a triggered lens applies or the diff is large;
  otherwise Claude self-reviews and the report says so. Tradeoff: weaker review on small, plain steps.
- Public surface and destructive commands are heuristics. The generic adapter only knows `files.public`, and
  pattern matching on SQL/shell will miss creative forms. Both limits are stated in the docs.
- Owner feedback between rounds: any customization that weakens a core standard needs explicit approval (D57).
  Floors can't be weakened at all; everything else is accepted by name with a reason. Bulk accept exists for one
  umbrella reason, but isn't recommended.
- Owner raised running Rollcage on production servers (D66). Detection is local only (no network): hostnames,
  a marker file, a managed flag; `*_ENV=production` alone only asks once, because dev builds often set it.
  On prod only a human-started incident session runs, read-only by default.
- Owner: the planning interview must feel like a feature, not a surprise (D67). A tour at setup and a preview
  with cost first; depth fits the work; an exit to "recommended for the rest" every round; a closing summary that
  retros check against. Tradeoff: an early exit means less-examined defaults, so they're listed for the retro.
- Ideas that come up mid-step get parked, not lost and not acted on (D68). Same route as D54's parked questions.
- → practice candidate: P11 (promoted directly by the owner, D57), P12, and P13–P14 (promoted directly, D67–D68).

## 2026-12-10 — Adoption audit, estimates, planning first (D52–D55)
- Adoption audit (D55): a fixed checklist instead of free-form exploring, so a small model gives the same result
  on every run. Critical untested code comes from a risk rubric the human confirms. Tradeoff: name and path
  heuristics miss oddly named code, and a static test map misses indirect coverage; both are stated in ADOPTION.md.
- Sprint 0 follows checklist order, but critical items (exposed secret, no sandbox, failing baseline, confirmed
  critical code) go first, so a leaked key never waits behind docs fixes.
- Every plan gets hour estimates and never dates (D53); actual time is always recorded. Overrun alerts are opt-in:
  the owner and most users don't want time nagging. Built and tested anyway.
- Planning first (D54): no interview rounds once development starts, for Rollcage users or for building Rollcage.
- Rollcage's own PLAN.md has no estimates, by the owner's choice. Open: once dogfooding starts (S2, D29), the
  parser will require them. Either add them then or exempt this repo in config. Resolved 2026-12-11 (D104): hour
  estimates on every step, no dates.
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
- Users will ask what Rollcage costs them. The ledger now tags tokens by source (D50), and `/rollcage:usage`,
  retros and the postmortem show the overhead. Chosen over A/B benchmark runs, which would cost real tokens on a
  Pro plan for one-off numbers. Tradeoff: attribution is approximate (e.g. where gate rework ends).
- §10.1 estimate: ~5% low, ~10–15% typical, ~25–30% heavy extra tokens per step, mostly cached always-on context
  and gate rework. To be replaced by measured numbers in S0.7.
- Out of scope by the owner's choice: tracking what building Rollcage itself costs.
- Naming: Rollcage is a **plugin** (what it ships and installs as), not a framework.
- → practice candidate: P7 and P8, both promoted directly by the owner (D51, D49).

## 2026-12-10 — Background results (D48)
- Results that finish in the background (tests, revert checks, lanes, budget, channel switches, doctor) show live as
  a statusline chip; when there's no statusline, as one line at the next prompt or tool call, shown once. All of them
  stay in `/rollcage:status` and the step report.
- Pattern borrowed from terminal job monitors that print a background failure at the next shell command, then clear it.
- Two new verbs (`done`, `failed`) keep `blocked` reserved for gates. Tradeoff: six verbs instead of four, but a
  background failure isn't a block and shouldn't read like one.
- Open: whether the statusline can refresh on an event (S0.4).
- → practice candidate: P6, show background results where the user already looks, once.

## 2026-12-10 — Learning loop (D46, D47 proposed)
- The way the owner and Claude build Rollcage is now input to Rollcage's own standards (D46): lessons are tagged
  as practice candidates, reviewed at each retro, and promoted only with approval. Tradeoff: one person's taste
  could leak into everyone's defaults, so every candidate is marked universal or personal, and personal ones become
  config.
- Rollcage should adapt to each user the same way (D47, proposed): notice repeated corrections and preferences,
  propose them with evidence, apply only on approval, never weaken enforcement. Mechanics are an open question.
- First candidates P1–P5 in `docs/PRACTICES.md`, all from the gates walkthrough.

## 2026-12-10 — Gates walkthrough (D41–D45)
- Severity floors (D41, ADR 0012): secrets, self-protect, sandbox (incl. wrong cwd and `/add-dir` into another
  project), budget at 100% and `/clear` at step end deny in every profile; test-integrity always at least asks.
  Tradeoff: coach can now block on day one, so message quality is a hard requirement.
- The sandbox opt-out is open to anyone on any platform, but must be explicit: no reason asked, risks shown and
  confirmed, always visible (amber chip, every sprint report). Chosen over "Windows only" so a broken sandbox never
  traps a user, without making the risk quiet.
- Messages (D42): `[rollcage] <verb> · <gate>: <what>`, then Next and the human route. First draft used a ⛔
  emoji; dropped as loud and double-width. Colour follows the wordmark gradient for the human, but Claude always
  gets plain text (escape codes would cost tokens). Open question for S0.2/S0.4: which hook channels keep ANSI.
- Red-first needs the right failure (D43): an assertion or a missing new symbol, not a typo or import error.
- `/rollcage:mod` → `/rollcage:customize` (D45); "update" was considered but reads as a plugin version update.

## 2026-12-09 — User customizations, plan mode, live dev loop (D36–D40)
- Rollcage now treats the user's own setup as off-limits (D36, ADR 0010): an existing statusLine is composed,
  not replaced; spinner verbs and output style are set only when empty; shell, git and terminal config are never
  touched. Tradeoff: composing means the statusline runs a user- or admin-configured command, a scoped exception
  to "never run other code" (project commands are still never run).
- Planning must happen in plan mode, and is now reminded at the prompt as well as gated (D38). Mistake that
  prompted it: a planning session started in normal mode and the old gate (only active in `planning`) let it
  through.
- Live dev loop (D39, ADR 0011): Rollcage builds reach a window that uses it through human-promoted channels.
  Tradeoff: one manual promote per update instead of fully automatic hot reload, because an AI that can hot-patch
  its own guardrails has no guardrails. The window developing Rollcage runs last-known-good.
- One sandboxed session per project (D40) instead of reaching across projects with `/add-dir`.

## 2026-12-09 — Design interview (pre-Sprint 0)
- Settled D1–D35 (see `docs/DESIGN.md` §2) in seven rounds of structured questions.
- Biggest findings: managed environments can silently ignore plugin hooks (ADR 0009); hooks run outside the
  sandbox, so they must never run project code (ADR 0004); markdown alone cannot enforce anything, so Rollcage is
  markdown-first with exactly one bundled engine (ADR 0002).
- The interview format itself became a feature: `/rollcage:plan` (DESIGN.md §7).
- Tradeoff accepted: strict by default makes onboarding and block-message quality a hard requirement (ADR 0007).
- Name kept for now, built rename-ready (ADR 0008); brand guidance checked in S0.7.
