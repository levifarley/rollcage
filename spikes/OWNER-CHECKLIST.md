# Owner checklist: spike wave S0.2, S0.3, S0.3b, S0.4, S0.8

One sitting, four parts. Run every command from the repo root in your own terminal (not inside
a Claude Code session, unless a line says so). Nothing here runs automatically. Lines marked
**[sudo]** change system files; each has its undo right below it. Results go in the
`RESULTS.md` of each spike folder (IDs match). Captures, markers and rendered drop-ins are
gitignored because they hold this machine's paths and session ids.

Docs checked for this kit (Claude Code 2.1.346): hooks reference, plugins reference, statusline,
settings, managed settings, LLM gateway. Facts the kit relies on:
- Hook events: 35 documented. The capture plugin registers 33; WorktreeCreate/WorktreeRemove
  are left out because a command hook there *replaces* git worktree creation.
- The only documented way for a hook to change the permission mode is a PermissionRequest
  answer with `updatedPermissions: [{type: "setMode", mode: "plan", destination: "session"}]`.
- `initialUserMessage` (SessionStart) is documented for `-p`, Agent SDK, VS Code and cloud
  sessions only.
- `allowManagedHooksOnly: true` blocks user, project, local and plugin hooks, except hooks of
  plugins that managed `enabledPlugins` force-enables; it also narrows `statusLine` to managed
  settings. Managed settings files live in `/etc/claude-code/` on Linux: `managed-settings.json`
  plus optional drop-ins in `managed-settings.d/*.json`, merged alphabetically after the main
  file. This kit only ever adds drop-ins; it never edits `managed-settings.json`.
- A drop-in applies to **every Claude Code session on this machine, for every user**, while it
  is in place. Close other sessions first and remove it when the part is done.

Shell helper for this terminal only (nothing is written to your shell rc):
```sh
s02() { claude --plugin-dir spikes/S0.2/capture-plugin "$@"; }   # A0 may change this
probe() { if [ "$1" = none ]; then rm -f spikes/S0.2/probe-channel; else echo "$1" > spikes/S0.2/probe-channel; fi; }
```
The probe file is read on every hook call, so `probe <channel>` takes effect inside a running
session. Probes fire only on prompts or tool inputs that contain the word `s02-probe`, so the
rest of a session behaves normally.

---

## A. Normal terminal sessions (S0.2, S0.3b reload)

- [ ] **A0 Do `--plugin-dir` hooks run here?**
  `grep -s allowManagedHooksOnly /etc/claude-code/managed-settings.json /etc/claude-code/managed-settings.d/*.json; rm -rf spikes/S0.2/captures; s02`
  type `hi`, then `/exit`, then `ls spikes/S0.2/captures`.
  Look: capture files exist → `--plugin-dir` hooks run; carry on with A1. No files and the grep
  showed `true` → do A0b. Record: S0.2 RESULTS A0 and S0.3b RESULTS Q1.
- [ ] **A0b [sudo] Only if A0 had no captures:** force-enable the capture plugin by a drop-in.
  `sh spikes/S0.2/render-managed.sh && cat spikes/S0.2/out/40-s02-capture.json`
  `sudo install -D -m 0644 spikes/S0.2/out/40-s02-capture.json /etc/claude-code/managed-settings.d/40-s02-capture.json`
  then `s02() { claude "$@"; }`, start `s02`, run `/plugin` and check `s02-capture` is enabled
  (if it is listed but not installed: `/plugin install s02-capture@s02-spikes`, and note that a
  manual step was needed in S0.3 RESULTS B3b). Repeat the A0 check.
  **Undo:** `sudo rm /etc/claude-code/managed-settings.d/40-s02-capture.json` (and
  `sudo rmdir /etc/claude-code/managed-settings.d` if it is now empty and you created it). Keep it
  until the end of part D if you plan to do D; otherwise undo at A-end.
- [ ] **A1 permission_mode in every mode.** For each mode run one short session:
  `for m in default acceptEdits plan auto dontAsk bypassPermissions; do s02 --permission-mode $m; done`
  In each: type `mode check, reply ok`, then `/exit`. Then one more `s02`: press Shift+Tab
  through every mode, sending `mode check` after each switch.
  Look: `node spikes/S0.2/summarize.mjs` → "permission_mode values seen"; note any mode that was
  refused. Record: S0.2 RESULTS A1.
- [ ] **A2 Subagents.** In `s02`: `Use the Explore subagent to list the files in spikes/S0.2 and report the count.`
  Look: summarize → "Subagent events", "records carrying agent_id". Record: A2.
- [ ] **A3 AskUserQuestion results.** In `s02`: `Use AskUserQuestion to ask me one multiple-choice question with two options, then repeat my answer.` Answer it.
  Look: summarize → "AskUserQuestion: tool_input keys / tool_response keys"; open the
  PostToolUse capture for the full answer shape. Record: A3.
- [ ] **A4 EnterPlanMode + ExitPlanMode (plan / planFilePath).** `s02 --permission-mode default`:
  `Call EnterPlanMode, then plan writing the word hello into a file in $TMPDIR (do not write it), then call ExitPlanMode.`
  Note whether EnterPlanMode asked for consent. Approve the plan, then say `stop, do nothing`.
  Look: summarize → EnterPlanMode / ExitPlanMode lines. Record: A4.
- [ ] **A5 Each output channel + ANSI (D42).** In one `s02` session, for each channel run
  `probe <channel>` in a second terminal, then send the prompt shown:
  - PreToolUse channels (`deny-reason`, `systemMessage`, `stderr-exit2`, `stderr-exit1`,
    `additionalContext`): `Run this exact bash command: echo s02-probe`
  - UserPromptSubmit channels (`systemMessage`, `stderr-exit2`, `additionalContext`,
    `stdout-plain`, `block-prompt`): `s02-probe: quote verbatim any hook text you received this turn, writing escape bytes as \x1b`
  Each probe text carries violet 24-bit, red, bold and green 24-bit codes and a `token=…`.
  Look: did *you* see it, where, and in colour or as raw `^[[`; what did the model quote
  (escapes kept or stripped)? End with `probe none`. Record: A5 table.
- [ ] **A6 Output shown once (D48).** `probe once-shown`; in a second terminal
  `touch spikes/S0.2/.once-pending`; in the session send any prompt; send another.
  Arm again, then ask `Run: ls spikes` (PreToolUse path).
  Look: shown exactly once? where? still in scrollback later? did the model see it? Record: A6.
- [ ] **A7 /clear keeps plan mode?** `probe none; s02 --permission-mode plan`: send `mode check`,
  run `/clear`, send `mode check` again. Look at the mode label in the footer, and summarize →
  "SessionStart source/mode" + the last UserPromptSubmit capture. Record: A7.
- [ ] **A8 Can a hook switch into plan mode?** `probe set-mode-plan; s02 --permission-mode default`:
  `Run: touch $TMPDIR/s02-probe` (it should raise a permission request, which the hook answers).
  Look: footer mode afterwards; send `mode check` and read its capture. Then
  `probe try-undocumented-mode`, start a new `s02`, send `s02-probe mode check`, check the next
  capture's permission_mode. `probe none`. Record: A8.
- [ ] **A9 /restart or resume keeps the mode over defaultMode?**
  `grep -s defaultMode /etc/claude-code/managed-settings.json /etc/claude-code/managed-settings.d/*.json` (a managed value wins over `--settings`; note it).
  `s02 --settings '{"permissions":{"defaultMode":"plan"}}'`: Shift+Tab to acceptEdits, send
  `mode check`, try `/restart` (note if it doesn't exist), send `mode check`, `/exit`, then
  `s02 --settings '{"permissions":{"defaultMode":"plan"}}' --continue` and send `mode check`;
  then the same via `/resume`. Look: footer + capture permission_mode each time. Record: A9.
- [ ] **A10 How a hook learns the version.** `claude --version; node spikes/S0.2/summarize.mjs | grep -iE 'version|executable'`
  Look: version in input? env? executable path? (C7 adds the statusline field). Record: A10.
- [ ] **A11 Bare plugin skill names + EnterPlanMode consent from a skill (D106, D114).**
  In `s02`: type `/` and look for `continue-probe` in the menu; then run `/continue-probe`,
  `/s02-capture:continue-probe`, `/s02-capture` (hub stand-in). Then for each mode
  `default acceptEdits auto dontAsk bypassPermissions`: `s02 --permission-mode <mode>` and run
  `/continue-probe` (it calls EnterPlanMode first). Look: which names resolve; consent prompt
  per mode; did the session end in plan mode? Record: A11 tables.
- [ ] **A12 Bare core names.** Without the drop-in:
  `claude --plugin-dir spikes/S0.2/capture-plugin --plugin-dir spikes/S0.2/names-plugin`
  (with A0b in place, also do **[sudo]** `sh spikes/S0.2/render-managed.sh && sudo install -D -m 0644 spikes/S0.2/out/41-s02-names.json /etc/claude-code/managed-settings.d/41-s02-names.json`,
  **undo** `sudo rm /etc/claude-code/managed-settings.d/41-s02-names.json`, and start `claude`).
  Type `/status`, `/plan`, `/doctor`, `/continue` (this repo also has a project skill with that
  name), `/s02-names`, `/s02-names:status`. Look: built-in, project skill or plugin skill ran?
  Undo the 41 drop-in right after if you placed it. Record: A12.
- [ ] **A13 EnterPlanMode after hook context, each mode (D106).** `probe ctx-enter-plan`; for each
  mode `default acceptEdits auto dontAsk bypassPermissions`: `s02 --permission-mode <mode>` and
  send `s02-probe hello`. Look: did Claude call EnterPlanMode; consent prompt? `probe none`.
  Record: A13.
- [ ] **A14 UserPromptSubmit for a queued message (D115).** In `s02`:
  `Run: sleep 20 && echo done`; while it runs, type `queued s02 message` and press Enter. Repeat
  with Ctrl+Enter. Look: `ls -t spikes/S0.2/captures | head` and the `capturedAt` of the newest
  UserPromptSubmit captures vs when you typed. Record: A14.
- [ ] **A15 /later blocked with no model turn (D115).** `probe later-probe`; in `s02` type
  `/later buy milk`, then `/s02-capture:later test two`, then `later: test three`.
  Look: `cat spikes/S0.2/captures/later.md` (3 lines?); did Claude reply? any new `Stop-*.json`?
  If you see "later-probe LEAKED", the command reached the model. `probe none`. Record: A15.
- [ ] **A16 SessionStart initialUserMessage after /clear (D116).** `probe initial-message`;
  start `s02` and wait 10 s without typing (does a turn start?); run `/clear` and wait; `/exit`;
  then `s02 -p "second prompt"` and look for `initial-message-probe ok` in the output.
  `probe none`. Record: A16.
- [ ] **A17 S0.3b reload behaviour.** `node spikes/S0.3b/make-builds.mjs init && echo dev > spikes/S0.3b/channel.txt && claude --plugin-dir spikes/S0.3b/reload-plugin`
  In the session: `/reload-probe`; `/output-style` → pick `reload-style`; `Ask the reload-agent subagent for its revision.`;
  `What engine build did the hook context report?`; and in a second terminal
  `cat spikes/S0.3b/markers/hook-last.json`. All should say R1 / dev-1.
  Then in the second terminal `node spikes/S0.3b/bump.mjs`. Repeat the four checks (no reload),
  run `/reload-plugins` and repeat, then `/exit`, start a new session and repeat.
  Look: which parts changed at which point; copy the `/reload-plugins` summary line.
  Record: S0.3b RESULTS Q2. (Under a managed lock this plugin's hook may not run at all; that is
  the Q1 answer, and skills/agents/output style still load.)
- [ ] **A18 S0.3b channel switch + timing.** In the A17 session's second terminal:
  `echo stable > spikes/S0.3b/channel.txt` then send a prompt (engine build should read stable);
  `node spikes/S0.3b/make-builds.mjs corrupt stable` then send a prompt (should fall back to the
  bundled release engine); `node spikes/S0.3b/make-builds.mjs rollback stable` then a prompt.
  Then outside Claude: `node spikes/S0.3b/timing.mjs 50`.
  Record: S0.3b RESULTS Q3 (include `resolveMs`/`engineMs` from `markers/hook-last.json`).
- [ ] **A-end.** `probe none; node spikes/S0.2/summarize.mjs` and paste the output at the end of
  S0.2 RESULTS.
  If A0b is in place and you will not do part D now, undo it (command in A0b).

## B. Root / managed settings (S0.3, S0.3b allowManagedHooksOnly) — needs sudo

- [ ] **B0** Close every other Claude Code session (any user). Look at what is there:
  `ls -la /etc/claude-code/ /etc/claude-code/managed-settings.d 2>/dev/null`
- [ ] **B1** Render and review the S0.3 drop-in (lock + force-enabled hello plugin + managed
  statusLine): `sh spikes/S0.3/render-managed.sh`
- [ ] **B2 [sudo]** Place it:
  `sudo install -D -m 0644 spikes/S0.3/out/50-s03-hello.json /etc/claude-code/managed-settings.d/50-s03-hello.json`
  **Undo (B7):** `sudo rm /etc/claude-code/managed-settings.d/50-s03-hello.json` (and
  `sudo rmdir /etc/claude-code/managed-settings.d` if it is now empty and you created it).
- [ ] **B3 Hello hook + managed statusline under allowManagedHooksOnly.** `rm -rf spikes/S0.3/markers; claude`
  then `/status` (Setting sources), `/plugin` (s03-hello enabled? if only listed:
  `/plugin install s03-hello@s03-spikes` and note it), send `hi`, look at the footer for the green
  "s03 managed statusline ok" line, `/exit`, then `ls spikes/S0.3/markers`.
  Look: `hello-SessionStart-*`, `hello-UserPromptSubmit-*`, `statusline-last.json`.
  Record: S0.3 RESULTS B3a–B3d.
- [ ] **B4 Negative controls.** `claude --plugin-dir spikes/S0.3/control-plugin`, send `hi`,
  `/exit`, `ls spikes/S0.3/markers | grep control` (expect nothing). Then
  `claude --settings '{"statusLine":{"type":"command","command":"echo USER-STATUSLINE"}}'` and look
  at which statusline shows. Record: B4a, B4b.
- [ ] **B5 `--plugin-dir` hooks under allowManagedHooksOnly (S0.3b Q1).**
  `node spikes/S0.3b/make-builds.mjs init 2>/dev/null; date; claude --plugin-dir spikes/S0.3b/reload-plugin`
  send `hi`, `/exit`, `cat spikes/S0.3b/markers/hook-last.json` (timestamp newer than `date`?).
  Record: S0.3b RESULTS Q1.
- [ ] **B6** `claude doctor` → copy the "Organization policy" line. Record: B6.
- [ ] **B7 [sudo] Undo B2** (command above), start `claude`, `/status`: the drop-in is gone.
  Record: B7.

## C. Terminals and themes (S0.4)

For each terminal you use (for example GNOME Terminal/Ptyxis, Konsole, kitty, the VS Code
terminal, and tmux inside one of them) and for a dark and a light theme. Screenshots go to
`spikes/S0.4/screens/<terminal>-<theme>-<test>.png`.

- [ ] **C0 Point the statusline at the S0.4 switcher.**
  If A0 found a managed lock (a user statusLine is ignored then): **[sudo]**
  `sh spikes/S0.4/render-managed.sh && sudo install -D -m 0644 spikes/S0.4/out/45-s04-statusline.json /etc/claude-code/managed-settings.d/45-s04-statusline.json`
  **Undo:** `sudo rm /etc/claude-code/managed-settings.d/45-s04-statusline.json`; then `claude`.
  Otherwise, no sudo:
  `claude --settings "{\"statusLine\":{\"type\":\"command\",\"command\":\"node $(pwd)/spikes/S0.4/switch.mjs\"}}"`
  Switch tests from a second terminal with `echo <test> > spikes/S0.4/active`, then send any
  message to trigger a refresh.
- [ ] **C1 24-bit gradient tag + fallback ladder.** `echo gradient > spikes/S0.4/active`.
  Look: smooth violet→blue→green tag; the 256 and 16 rungs; plain. Screenshot. Record: C1.
- [ ] **C2 Unicode glyphs.** `echo glyphs > spikes/S0.4/active`. Look: boxes, tofu or
  misaligned groups (powerline needs a patched font). Record: C2.
- [ ] **C3 Width/truncation at 40/80/120 columns.** `echo width > spikes/S0.4/active`; resize the
  window to about 40, 80 and 120 columns (`stty size` in a second tab of the same size shows
  rows/cols), send a message at each. Look: ruler line fits; who cut the overflow line and with
  what; our chip line ends in `…`. Record: C3.
- [ ] **C4 Compose an existing user statusline (D37).** `echo compose > spikes/S0.4/active`, then
  for each `ok slow error multiline`: `echo <mode> > spikes/S0.4/fake-mode` and send a message.
  Then try `echo below > spikes/S0.4/compose-mode` and `echo above > spikes/S0.4/compose-mode`,
  and `echo "branch later" > spikes/S0.4/hide` (statusline.hide). Look: user part kept, stale /
  failed note, any delay in the footer. Record: C4.
- [ ] **C5 Message style, dark and light (D42).** Outside Claude: `node spikes/S0.4/styles.mjs`
  in each theme; inside, `echo styles > spikes/S0.4/active`. Look: verb colours readable on both
  backgrounds; gradient tag legible on light. Screenshot. Record: C5.
- [ ] **C6 Refresh: background events and shimmer (D48, D109).** `echo refresh > spikes/S0.4/active`.
  Stay idle 30 s; then ask `Run "sleep 15 && echo bg-done" in the background` and stay idle until
  it ends; then `tail -n 20 spikes/S0.4/captures/refresh.log`. Then for the shimmer swap to the
  1-second variant: **[sudo]** `sudo install -m 0644 spikes/S0.4/out/45-s04-statusline-1s.json /etc/claude-code/managed-settings.d/45-s04-statusline.json`
  (no lock: restart claude with `"refreshInterval":1` added to the `--settings` statusLine), and
  watch the tag with `echo gradient > spikes/S0.4/active`. **Undo:** as in C0.
  Record: C6.
- [ ] **C7 Statusline input fields.** `node -e 'const j=require("./spikes/S0.4/captures/statusline-input.json"); console.log(j.input.version, j.env, Object.keys(j.input))'`
  Record: S0.4 RESULTS C7 and S0.2 RESULTS A10.
- [ ] **C-end [sudo]** remove the 45 drop-in if placed (C0 undo); `rm -f spikes/S0.4/active spikes/S0.4/fake-mode spikes/S0.4/compose-mode spikes/S0.4/hide`.

## D. Local model (S0.8)

- [ ] **D0 Start a local Anthropic-compatible server yourself** (outside any sandbox), for
  example Ollama (`ollama serve`, then `ollama pull <a tool-capable coder model>`) or llama.cpp
  (`llama-server -m <model.gguf> --port 8080 --jinja`). Then
  `cp spikes/S0.8/local.env.example spikes/S0.8/local.env` and set the URL and model names.
  Undo: stop the server; `rm spikes/S0.8/local.env`.
- [ ] **D1 Endpoint preflight.** `(set -a; . spikes/S0.8/local.env; node spikes/S0.8/probe-endpoint.mjs)`
  Look: plain, tool_use, stream and count_tokens all 200? Record: S0.8 RESULTS 1.
- [ ] **D2 Do hooks fire unchanged?** `sh spikes/S0.8/run-local.sh` (with the A0b drop-in in place:
  `S08_NO_PLUGIN_DIR=1 sh spikes/S0.8/run-local.sh`). Send `hi`, `Run: echo s08`, `/clear`,
  `Use the Explore subagent to list spikes/S0.8`, `/exit`. Then
  `node spikes/S0.2/summarize.mjs spikes/S0.2/captures spikes/S0.8/captures`.
  Look: the field-set comparison (same / differs / missing events). Record: section 2.
- [ ] **D3 Scripted routine step, timed.** `sh spikes/S0.8/time-routine.sh claude`, then
  `sh spikes/S0.8/time-routine.sh local` (repeat up to 3 times if it fails; each repeat is a
  retry). Then `cat spikes/S0.8/routine-results.jsonl`. Each run prints its temp folder and the
  `rm -rf` to delete it. Record: section 3.
- [ ] **D4 Lock files, processes, battery without commands (D71).**
  `node spikes/S0.8/sysread.mjs --proc claude --proc dnf --lock /var/lib/rpm/.rpm.lock`, and the
  same command run by Claude's Bash tool inside a session (ask Claude to run it) to see what a
  sandboxed runner sees. Record: section 4.
- [ ] **D-end [sudo]** if A0b is still in place, undo it (command in A0b). Stop the local server.

---

## E. Capability-map live checks (S0.0)
Full wording and the reason for each: `docs/CAPABILITIES.md`, "Open live checks", same lane and number. Most
fold into the A–D sittings above; run them there.

Hooks and tools (normal session, capture plugin)
- [ ] 1 Who submitted a prompt: typed vs agent report, cross-session message, scheduled task
- [ ] 2 Hook-supplied answers to AskUserQuestion / ExitPlanMode: what the plugin's PostToolUse sees
- [ ] 3 AskUserQuestion timeout: `afkTimeoutMs` / `annotations.unanswered` in `tool_response`
- [ ] 4 Skill tool input for a Claude-invoked plugin skill
- [ ] 5 EnterPlanMode: do PreToolUse/PostToolUse fire
- [ ] 6 MessageDisplay: is ANSI colour rendered
- [ ] 7 PreSkillShellCommand `invoked_by`, typed vs called by Claude
- [ ] 8 WorktreeCreate hook in the sandbox (with the S0.6 run)
- [ ] 9 `onFailure: "block"` with Node missing: the shim keeps calls flowing
- [ ] 10 ConfigChange blocking a `local_settings` reload
- [ ] 11 Plugin hook `allow` in auto mode: honoured or ignored
- [ ] 12 A mod's `tool.check` approving a call the plugin denied
- [ ] 13 SendMessage, LSP, ToolSearch input shapes (low priority)

Settings and plugin parts
- [ ] 1 Timed-out dialog as a hook sees it (same as hooks 3)
- [ ] 2 `showClearContextOnPlanAccept`: ExitPlanMode PostToolUse and next SessionStart `source`
- [ ] 3 Settings `statusLine` with `${CLAUDE_PLUGIN_ROOT}` / `${CLAUDE_PLUGIN_DATA}`
- [ ] 4 Automatic package install: devDependencies too?
- [ ] 5 Mod `settings.read` supplying `statusLine`, `plansDirectory`, `defaultMode`
- [ ] 6 Mod `/later` with `immediate: true` mid-turn
- [ ] 7 Mod redraw rate and band rendering (with C)
- [ ] 8 Bare `/status`, `/plan`, `/doctor` vs a plugin skill: which runs (same as S0.2 A12)
- [ ] 9 Local `directory` marketplace: edits apply on `/reload-plugins` (S0.3b Q2)
- [ ] 10 Reading merged `sandbox` settings from a hook

CLI, Agent SDK, telemetry
- [ ] 1 `claude --init-only --plugin-dir <hello>`: SessionStart offline
- [ ] 2 `--setting-sources project,local`: do user-enabled plugins load
- [ ] 3 `claude plugin eval`: does a grader's trace include hook output
- [ ] 4 Agent SDK on the subscription login: runs, counts against Pro
- [ ] 5 `--settings` hook filling AskUserQuestion `answers` in `-p`
- [ ] 6 `rate_limit_event` in stream-json: every request or only warnings
- [ ] 7 `--disable-slash-commands`: hooks still run, `/approve` message
- [ ] 8 Built-in vs plugin bare name (same as settings 8)
- [ ] 9 SDK model-free mode: none documented, nothing to run

Session files, statusline, live usage
- [ ] 1 `rate_limits` updates after subagent-only responses while the main session is idle
- [ ] 2 `rate_limits` present on the Pro account; matches `/usage`
- [ ] 3 Model-specific weekly limit anywhere in the statusline input
- [ ] 4 Undocumented transcript records (`cost-state`, `mode`, `api-request`, `.meta.json`) per version
- [ ] 5 Transcript lag at Stop and SubagentStop
- [ ] 6 Notification `quota_auto_resume_*` payload
- [ ] 7 Local endpoint: `message.usage` in transcripts, no `rate_limits` (with D)
- [ ] 8 `stats-cache.json` format
- [ ] 9 Statusline run timeout

## Coverage: PLAN.md question → checklist line

| PLAN step | question | line |
|---|---|---|
| S0.2 | real hook inputs for every event we use | A0–A16 (capture plugin on 33 events), summarize at A-end |
| S0.2 | subagents | A2 |
| S0.2 | ExitPlanMode with `plan` / `planFilePath` | A4 |
| S0.2 | AskUserQuestion results | A3 |
| S0.2 | EnterPlanMode | A4, A11, A13 |
| S0.2 | `permission_mode` captured in every mode (D38) | A1 |
| S0.2 | each output channel (deny reason, systemMessage, stderr, additionalContext): ANSI to the human, what the model receives (D42) | A5 |
| S0.2 | which output at UserPromptSubmit / PreToolUse is shown once (D48) | A6 |
| S0.2 | `/clear` keeps plan mode (D88) | A7 |
| S0.2 | a hook can switch into plan mode mid-session (D88, D106) | A8 |
| S0.2 | `/restart` or resume keeps the mode over `defaultMode` (D88) | A9 |
| S0.2 | how a hook learns the Claude Code version (D98/D99) | A10, C7 |
| S0.2 | plugin skill typed as `/continue` without namespace (D106) | A11 |
| S0.2 | EnterPlanMode consent prompt from a skill, each mode (D106) | A11 |
| S0.2 | EnterPlanMode consent prompt after hook context, each mode (D106) | A13 |
| S0.2 | bare hub name and other bare core names (D114) | A11 (hub), A12 |
| S0.2 | UserPromptSubmit fires for a message queued mid-run (D115) | A14 |
| S0.2 | `/later` blocked with no model turn (D115) | A15 |
| S0.2 | SessionStart `initialUserMessage` exists and starts a turn after `/clear` (D116) | A16 |
| S0.3 | `enabledPlugins` force-enable exemption for hooks under `allowManagedHooksOnly` | B2, B3, B4a |
| S0.3 | managed `statusLine` under `allowManagedHooksOnly` | B3d, B4b |
| S0.3b | `--plugin-dir` hooks under `allowManagedHooksOnly` | A0, B5 |
| S0.3b | plugin reload behaviour: skills, agents, output style (and hooks) | A17 |
| S0.3b | launcher + channel switch timing (latency per hook) | A18 |
| S0.4 | 24-bit gradient | C1 |
| S0.4 | Unicode glyphs | C2 |
| S0.4 | narrow-terminal truncation (40/80/120) | C3 |
| S0.4 | compose an existing statusline: timeout, error, multi-line; `statusline.hide` (D37) | C4 |
| S0.4 | D42 message style on dark and light themes | C5 |
| S0.4 | refresh on a background event or only on the next message (D48) | C6 |
| S0.4 | refresh fast enough for the tag shimmer (D109) | C6 |
| S0.4 | fallback ladder confirmed | C1 (rungs), RESULTS last line |
| S0.8 | hooks fire unchanged on a local endpoint (same inputs as S0.2) | D1, D2 |
| S0.8 | small local model on one scripted routine step (time, retries, gate passes) | D3 |
| S0.8 | runner reads lock files, processes, battery without commands (D71) | D4 |

## From other agents

Run these in a normal terminal session, signed in and outside the sandbox. Record each result in the spike's FINDING.md "Open"
section (session 2 merges them).

Docs agent (`spikes/docs/FINDING.md`, live checks; many overlap A1–A16, and if one is covered there, tick both)
- [ ] Which events carry `permission_mode` (SessionStart, PreCompact, SubagentStart, Notification), incl. after `/clear` and resume (A1)
- [ ] `env` in a hook: any version variable; `CLAUDE_CODE_EXECPATH` as a version source (A10)
- [ ] AskUserQuestion PostToolUse `tool_response`: are the answers in it? (A3)
- [ ] EnterPlanMode: PreToolUse/PostToolUse fire? `tool_input`? consent in default, acceptEdits, auto (A4, A11, A13)
- [ ] `systemMessage`, exit-2 stderr, block `reason` at UserPromptSubmit/PreToolUse: shown once or repeated, seen by the model, ANSI rendered (A5, A6)
- [ ] PermissionRequest `setMode: plan` with `destination: session` switches mid-turn (A8)
- [ ] `initialUserMessage` in the interactive terminal: ignored or starts a turn (A16)
- [ ] UserPromptSubmit for built-ins (`/clear`, `/model`) and queued messages (A14)
- [ ] Bare `/continue` for a plugin skill without `name:`, and with a same-name user/project skill (A11)
- [ ] `--plugin-dir` hooks under managed `allowManagedHooksOnly`, with and without `"<name>@inline": true` (A0, B5)
- [ ] `/reload-plugins`: output styles, themes, edited hook scripts and `hooks.json` (A17)
- [ ] Hooks behind a non-Anthropic `ANTHROPIC_BASE_URL`: same inputs/outputs; prompt and agent hooks (D1, D2)
- [ ] Statusline run timeout (a script sleeping 5 s, 30 s); any undocumented mode field in its input (C6)

S0.5 revert check (optional, extends coverage)
- [ ] Reflink timing: in a throwaway folder on the project's btrfs volume, outside the repo, `time cp -r --reflink=always --preserve=timestamps <medium project> <dest>` vs plain `cp -r`; `btrfs filesystem du -s <dest>`
- [ ] Cold-cache full copy: `sync; echo 3 | sudo tee /proc/sys/vm/drop_caches`, then time a full copy of a real-size project
- [ ] If php/composer or pytest get installed: the planted change (unchanged file importing the changed one, same-size revert) for phpunit and pytest with an editable install
- [ ] A compiled stack (cargo or CMake), if available: scratch rebuild time with `target/`/`build/` copied vs excluded

S0.6 worktree lanes (in a session without the sandbox)
- [ ] Ask Claude to launch one subagent with `isolation: "worktree"`: does isolation work, can it write and run tests there, can it write outside the worktree? Afterwards: `git worktree remove -f -f <path>` and `git branch -D worktree-agent-<id>`
- [ ] A lane session: in a worktree you made, with `.claude/settings.local.json` copied in, start `claude --bg`: do the hooks and the sandbox apply, and does `claude agents --json` list it? (D147)

S0.7 latency and evals (signed in, no sandbox, normal CPU mode)
- [ ] Rerun the latency benchmark (FINDING.md §1 says how to rebuild it): does plain Node reach p95 < 80 ms without a snapshot?
- [ ] One-line hook writing `env | grep NODE_` to a file: do hooks inherit `NODE_DISABLE_COMPILE_CACHE=1`?
- [ ] `claude plugin eval init`, one case, run it **with `--no-publish`** (otherwise the HTML report goes to claude.ai) and `--max-cost-usd`
- [ ] First `claude -p --plugin-dir .` scenario run
- [ ] Token overhead per source on a scripted step (skills, CLAUDE.md, hook output); `claude plugin details` covers part
