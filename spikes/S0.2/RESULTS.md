# S0.2 results (owner fills in; line IDs match spikes/OWNER-CHECKLIST.md)

Claude Code version (`claude --version`):
Date:
Hooks loaded via: `--plugin-dir` / managed drop-in 40 (A0)
Captures: spikes/S0.2/captures/ (gitignored; the fixture agent sanitises them into
test/fixtures/hooks/<version>/). Paste `node spikes/S0.2/summarize.mjs` output at the end.

## A0 Do `--plugin-dir` hooks run on this machine?
- managed lock (`allowManagedHooksOnly`) present: yes / no
- captures appeared with `--plugin-dir`: yes / no

## A1 permission_mode in every mode
| started with | permission_mode in UserPromptSubmit capture | notes (refused? UI label) |
|---|---|---|
| default | | |
| acceptEdits | | |
| plan | | |
| auto | | |
| dontAsk | | |
| bypassPermissions | | |
| Shift+Tab cycle (one session) | | |

## A2 Subagents
- SubagentStart/SubagentStop captured: yes / no · agent_id/agent_type on tool events: yes / no

## A3 AskUserQuestion
- PreToolUse tool_input keys: · PostToolUse tool_response shape (answers?):

## A4 EnterPlanMode / ExitPlanMode
- EnterPlanMode consent prompt from default mode: yes / no
- ExitPlanMode PreToolUse tool_input has `plan` / `planFilePath`: · PostToolUse tool_response `plan` / `filePath`:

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
