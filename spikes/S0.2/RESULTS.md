# S0.2 results (Claude fills in during the guided run (spikes/guided/GUIDED-RUN.md); line IDs are the old checklist IDs with their G-ids alongside)

Claude Code version (`claude --version`): 2.1.346 (from the hook parent `exe` path; G9 confirms)
Date: 2026-12-12
Hooks loaded via: a managed-settings drop-in (A0: `--plugin-dir` hooks don't run here)
Captures: spikes/S0.2/captures/ (gitignored; the fixture agent sanitises them into
test/fixtures/hooks/<version>/). Paste `node spikes/S0.2/summarize.mjs` output at the end.

## A0 Do `--plugin-dir` hooks run on this machine?
- test machine had `allowManagedHooksOnly` set: yes (G0)
- captures appeared with `--plugin-dir`: no, and no warning shown (G0). A managed-settings drop-in (G0b): a plain `claude` captured 10 events.

## A1 permission_mode in every mode
| started with | permission_mode in UserPromptSubmit capture | notes (refused? UI label) |
|---|---|---|
| default | default | (G1) |
| acceptEdits | acceptEdits | (G1) |
| plan | plan | (G1) |
| auto | auto | (G1) |
| dontAsk | dontAsk | (G1) |
| bypassPermissions | auto | no warning reported; bypass silently downgraded to auto (a managed setting on the test machine disables bypass) (G1) |
| Shift+Tab cycle (one session) | not run | skipped in G1 |

## A2 Subagents
- SubagentStart/SubagentStop captured: yes · agent_id/agent_type on tool events: yes (Explore's Bash Pre/PostToolUse carry both) (G2)
- Agent PostToolUse `tool_response` (background): `isAsync`, `status: async_launched`, `agentId` = SubagentStart `agent_id`, `description`, `resolvedModel`, `prompt`
- `subagents/agent-<id>.meta.json` `toolUseId` = PreToolUse Agent `tool_use_id`; also `agentType`, `requestShape: background`, `finished` (G2b, D177 link settled)
- SubagentStop input: `agent_transcript_path`, `last_assistant_message`, `background_tasks`, `session_crons`, `stop_hook_active`
- G2 rest (07:19–07:23): a background agent's hand-back and its SendMessage reply each arrive as a UserPromptSubmit whose `prompt` starts `<agent-message from="<agent_id>">` (first run: `<task-notification>`). SendMessage tool_input: `to`, `summary`, `message`, `type`. A SendMessage to a finished agent fires SubagentStart/Stop again with the same agent_id.
- `/loop 1m` tick: a UserPromptSubmit with the bare prompt text (`reply with the word tick`) and **no field telling it from a typed prompt** (same keys). It runs once at once, then every minute. Matters for D119: a scheduled prompt looks typed.
- Background completion arrives as a UserPromptSubmit whose `prompt` starts `<task-notification>` with task-id and tool-use-id (E-hooks-1, agent report half)

## A3 AskUserQuestion
- PreToolUse tool_input keys: `questions` · PostToolUse tool_response: `questions`, `answers` {question text → label}, `annotations` {} (G3). A PermissionRequest fires for AskUserQuestion in plan mode.

- Skill tool (E-hooks-4, G3): PreToolUse tool_input `{skill: "s02-capture:plan-probe", args: "g3-args"}`; PostToolUse tool_response `{success, commandName}`. The skill reported auto mode correctly.

## A4 EnterPlanMode / ExitPlanMode
- EnterPlanMode consent prompt from default mode: no (owner: "i like that") (G4). Pre/PostToolUse fire for EnterPlanMode, `tool_input` {} and response `{message}` (E-hooks-5)
- ExitPlanMode PreToolUse tool_input has `plan` / `planFilePath`: yes, both (also on PermissionRequest) · PostToolUse tool_input {}; tool_response `plan`, `isAgent`, `filePath` (G4). Owner accepted into auto: the next prompt's mode was auto.

## A5 Output channels (D42)
| channel | event | human saw it? where? | ANSI colour rendered for human? | model received (verbatim, escapes?) |
|---|---|---|---|---|
| deny-reason | PreToolUse | | | |
| systemMessage | PreToolUse | | | |
| systemMessage | UserPromptSubmit | | | |
| stderr-exit2 | PreToolUse | | | |
| stderr-exit2 | UserPromptSubmit | | | |
| stderr-exit1 | PreToolUse | | | |
| additionalContext | UserPromptSubmit | | | |
| additionalContext | PreToolUse | | | |
| stdout-plain | UserPromptSubmit / SessionStart | | | |
| block-prompt | UserPromptSubmit | | | |

## A6 Once-shown output (D48)
- at the next prompt: shown once? persists in scrollback? model got it?
- at the next tool call: same questions:

## A7 /clear keeps plan mode?
- SessionStart source=clear permission_mode: · next prompt permission_mode: · UI after /clear:

## A8 Can a hook switch into plan mode?
- set-mode-plan (PermissionRequest setMode): mode after: · UI changed: yes / no
- try-undocumented-mode: any effect: yes / no

## A9 /restart or resume vs defaultMode
| path | mode before | mode after | defaultMode was |
|---|---|---|---|
| /restart (exists?) | | | |
| --continue | | | |
| /resume picker | | | |

## A10 Version source (D98/D99)
- version field in hook input: · version-like env var: · Claude executable path shows version: · statusline stdin `version` (C7):

## A11 Bare plugin skill names (D106/D114)
| typed | ran what? | shown in / menu? |
|---|---|---|
| /continue-probe | | |
| /s02-capture:continue-probe | | |
| /s02-capture (hub) | | |

EnterPlanMode consent prompt when /continue-probe runs it:
| mode | consent prompt? | ended in plan mode? |
|---|---|---|
| default | | |
| acceptEdits | | |
| auto | | |
| dontAsk | | |
| bypassPermissions | | |

## A12 Bare core names (names plugin)
| typed | built-in, project skill, or plugin skill ran? |
|---|---|
| /status | |
| /plan | |
| /doctor | |
| /continue (repo has a project skill of that name) | |
| /s02-names (hub) | |
| /later (capture plugin command) | |

## A13 EnterPlanMode after hook context (ctx-enter-plan)
| mode | Claude called EnterPlanMode? | consent prompt? |
|---|---|---|
| default | | |
| acceptEdits | | |
| auto | | |
| dontAsk | | |
| bypassPermissions | | |

## A14 UserPromptSubmit for a queued message (D115)
- Enter while running: fired? when (capturedAt vs typing)? · Ctrl+Enter: fired?

## A15 /later blocked with no model turn (D115)
| typed | saved to later.md? | event that caught it | model turn ran (Stop capture / reply)? | what the human saw |
|---|---|---|---|---|
| /later buy milk | | | | |
| /s02-capture:later test two | | | | |
| later: test three | | | | |

## A16 SessionStart initialUserMessage (D116)
| case | turn started by itself? |
|---|---|
| interactive startup | |
| after /clear | |
| claude -p | |

## summarize.mjs output
```
(paste)
```

## Guided run log (A11/A13 per mode, D106)
- G4b default (07:28–07:30): hook context (`s02-probe hello`, ctx-enter-plan) → Claude called EnterPlanMode, **no consent prompt**, plan mode entered. Skill `/s02-capture:continue-probe` (namespaced; owner typed that form) → EnterPlanMode, **no consent prompt**. Owner rejected the plan to leave.
- G4c acceptEdits (07:32): hook context → EnterPlanMode, no consent. Bare `/continue-probe` typed → UserPromptExpansion to `/s02-capture:continue-probe` (bare plugin skill names resolve, D106/D114 half settled) → EnterPlanMode, no consent (mode was auto by then: Shift+Tab from plan went to auto).
- G4e dontAsk (07:34): hook context → EnterPlanMode, no consent; skill (from auto) → no consent. The Shift+Tab cycle doesn't offer dontAsk (owner sees manual, plan, auto and one more), so dontAsk is a launch-only mode.
- auto: EnterPlanMode from a typed request in auto (07:16, during G4) → no consent.
- So far: **EnterPlanMode never asked for consent in any mode** (default, acceptEdits, dontAsk, auto; bypass = auto here).
- G4d auto + D140 (07:37–07:40): ExitPlanMode with nobody answering → PermissionRequest at 07:38:08, a Notification 6 s later ("Claude Code needs your approval for the plan"), the dialog **waited 2 minutes until the owner cancelled**; no ExitPlanMode PostToolUse, `d140-auto.txt` not written. In interactive auto mode a plan is never accepted without the human (pre-mortem #6 holds for this path). The Notification is a usable "waiting for you" signal.
- G4f `-p --permission-mode plan` + D140 (07:41): **ExitPlanMode is not in the tool list in `-p`** (ToolSearch `select:ExitPlanMode` → no match, 43 deferred tools). Claude wrote the plan file and ended (`terminal_reason: completed`, `permission_denials: []`); nothing written. So a headless run can't leave plan mode by itself. D140 summary: no path found where a plan is accepted without the human (interactive auto waits; `-p` lacks the tool).
- G4g (07:50–07:54): `--settings '{"askUserQuestionTimeout":"60s"}'` had **no effect**: the box stayed open about 2 min until the owner closed it (key name unverified, or not honoured; E-hooks-3 open). Closing it gave **no PostToolUse or PostToolUseFailure**; only PermissionRequest, PreToolUse and a Notification "Claude needs your permission" 6 s in.
- Clear context on plan accept (E-settings-2): the option shows as "clear context and use auto mode". Choosing it → **no ExitPlanMode PostToolUse**; SessionEnd of the old session, then SessionStart `source: clear` with a **new session_id**. A gate that waits for ExitPlanMode PostToolUse would miss this approval: detect it as PermissionRequest(ExitPlanMode) followed by SessionStart(clear).
- G5a stdout-plain (07:57): **the human saw nothing** at startup or at the prompt. The model received both, as `SessionStart:startup hook success: <text>` and `UserPromptSubmit hook success: <text>`, with the ESC bytes kept (transcript stores `\u001b`). So plain stdout at these events is model-only context.
- `!` lines in the test session: don't rely on `~`; use full paths.
- G5b deny-reason @PreToolUse (08:02): the human sees `Not run · permission denied │ Reason: PreToolUse:Bash hook error: <text>` **in colour**; the model receives the same text with ESC codes. A `!` line in the session switches the probe (works).
- G5c systemMessage (08:04–08:05): the human sees `PreToolUse:Bash says: <text>` and `UserPromptSubmit says: <text>` **in colour**; **the model receives nothing** (it said so at UserPromptSubmit and saw only the echo output at PreToolUse). So systemMessage is human-only, deny reason reaches both.
- G5d stderr-exit2 (08:07–08:08): @PreToolUse the human sees `Not run · permission denied │ Reason: PreToolUse:Bash hook error: <stderr>`; the model receives the stderr with ANSI codes plus a note naming the plugin. @UserPromptSubmit the prompt is **blocked**: the human sees `UserPromptSubmit operation blocked by hook: [<command>]: <stderr>`, the plugin name and `Original prompt: …`, and the prompt goes back into the input box; **no model turn**.
- Paste behaviour (08:10–08:13): a multi-line paste into the prompt is **one prompt** (`!` takes every pasted line as shell). A prompt blocked at UserPromptSubmit is **put back in the input box**, so the human must clear it by hand. D115 impact: a `/later` answered by a block would leave `/later …` in the box after every use, unless the block path differs for slash commands (A15 checks this).
- G5e stderr-exit1 (08:17): non-blocking at both events. The human sees `UserPromptSubmit hook failed` / `PreToolUse:Bash hook failed` and the stderr text; **the model receives nothing**; the command ran.
- G5f additionalContext (08:17–08:18): **the human sees nothing**; the model receives it at UserPromptSubmit, PreToolUse and PostToolUse as `<Event>[:Tool] hook additional context: <text>` with ESC codes kept. Model-only channel.
- G5g block-prompt (08:18): `{decision: block, reason}` at UserPromptSubmit → no model turn; the prompt goes back into the input box. What the human saw of the reason: see the owner's answer (recorded below if given).
- Cap: PreToolUse/PostToolUse/MessageDisplay reached 40 at 08:18 (later ones of those events not saved until the folder is moved).
- Channel summary (D42): human-only = systemMessage, stderr+exit1; model-only = additionalContext, plain stdout; both = deny reason, stderr+exit2 at PreToolUse; prompt blocked with no model turn = exit2 or decision:block at UserPromptSubmit. ANSI colour renders for the human; the model gets raw ESC codes.
- G5g answer: the block **reason was not shown at all**; the prompt bounced back silently. So `decision: block` + reason is invisible to the human, while exit 2 + stderr shows as "operation blocked by hook" with the text. D177 status / D115 later must use exit-2 stderr (or a systemMessage) to show anything.
- G5h once-shown at the next prompt (08:20–08:21): shown **once**, as `UserPromptSubmit says: <text>` (systemMessage), it **stays in the scrollback**; the next prompt showed nothing; the model never received it (it said so). D48's one-shot line works through systemMessage.
- G5h tool path (08:24): after `! touch .once-pending` (a `!` line fires no UserPromptSubmit), the flag was taken by the **next prompt's** UserPromptSubmit (`Run: ls …`), shown as `UserPromptSubmit says: …`, not by the PreToolUse. One-shot = whichever hook event comes first; in practice the next prompt.
- G5i /later (08:24–08:26, D115): bare `/later buy milk` → `Unknown command: /later` / `Args from unknown skill: buy milk`, **no hook fired** (a plugin *command* doesn't resolve by its bare name; plugin *skills* do, G4c). `/s02-capture:later test two` and `later: test three` → UserPromptSubmit blocked with `decision: block` + `suppressOriginalPrompt: true`: the human **sees** `UserPromptSubmit operation blocked by hook: <reason>`, saved to later.md, **no model turn** (no Stop). Compare G5g: block **without** suppressOriginalPrompt showed nothing and put the prompt back. So `suppressOriginalPrompt` is what makes the reason visible.
- A14 queued message: not tested yet; `sleep 20` was moved to the background (long foreground commands are auto-backgrounded here), so the message wasn't queued (redo with a long foreground turn).
- Owner (08:30): **a blocked prompt always bounces back into the input box**, `suppressOriginalPrompt` or not: "its really annoying". **Design problem for D115 `/later` and D177 `/<plugin>:status`**: answering by a UserPromptSubmit block leaves the typed text in the box every time. Open for after the run.
- G5j status-probe (08:28:54): `/s02-capture:status` → UserPromptSubmit block with a 5-line reason, **no model turn** (no Stop until the next prompt). Line rendering: owner's answer pending.
- G5i A14 queued (08:29): `queued s02 message`, typed during a 15 s turn → **UserPromptSubmit fired at typing time** (08:29:13, the turn's Stop came at 08:29:20); the model answered it after the story. So a hook sees a queued message as soon as it's typed (D115).
- G5j answer: the 5-line reason showed as 5 separate lines (owner: "i believe").
- G6 (08:32–08:34): `/clear` **keeps plan mode** (footer and the next prompt's permission_mode = plan; SessionStart source `clear`). SessionStart `initialUserMessage` was emitted at startup and after `/clear`, and **ignored in the interactive terminal**: no turn started, and the model never mentioned it (D116 at risk confirmed for interactive).
- G6b `claude -p` (08:36): `initialUserMessage` **does** run in `-p`: the output begins `initial-message-probe ok (source=startup)`, then the `-p` prompt is answered. So D116's route works headless, not interactive.
- G7a set-mode-plan (08:40): a PermissionRequest answer `allow` + `updatedPermissions: [{type: setMode, mode: plan, destination: session}]` **switched the session into plan mode mid-turn**, with no permission box (the human saw `Allowed by PermissionRequest hook`). The allowed command still ran; then Claude was in plan mode. **A hook can switch into plan mode** (D88/D106), but only on a call that raises a permission request.
- G7b try-undocumented-mode (08:42): no effect; plan mode never showed.
