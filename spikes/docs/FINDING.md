# Docs research: Claude Code facts for spikes S0.2, S0.3, S0.3b, S0.4, S0.8

Local Claude Code version at research time: **2.1.346** (`claude --version`). Docs read 2026-12-11 from
code.claude.com (the `.md` form of each page). Every answer below quotes the page it comes from; anything
not stated in the docs is marked **Inference** or **Not documented**.

## Summary

The docs settle most of the hook surface. `permission_mode` is a common input field, but the docs say "Not
all events receive this field": it is shown for UserPromptSubmit, UserPromptExpansion, PreToolUse,
PermissionRequest, PostToolUse(+Failure), PostToolBatch, PermissionDenied, Stop, SubagentStop, TaskCompleted,
TeammateIdle and Interrupt, and not for SessionStart, Setup, InstructionsLoaded and most side-effect events.
No hook gets the Claude Code version; only the status line input has `version`. ExitPlanMode's PreToolUse input
has `plan` and `planFilePath` added by Claude Code, and PostToolUse's `tool_response` has `plan` and
`filePath`. For AskUserQuestion, `answers` is documented only as an input field a hook can fill in. The
PostToolUse `tool_response` shape for it is not documented. EnterPlanMode has no documented hook input and no
documented consent prompt; the tools table says it needs no permission. Output channels: `systemMessage` is
for the user, `additionalContext` and plain stdout (on UserPromptSubmit, UserPromptExpansion, SessionStart and
PostModelSwitch) are for the model and are not shown as chat messages, `suppressOutput` "Has no effect", and
exit 2 stderr goes to Claude on PreToolUse or to the user on events that can't block. ANSI colour is
documented only for the status line; `terminalSequence` rejects CSI colour. Hooks can't set the mode in
general. The one way is a **PermissionRequest** hook returning `updatedPermissions: [{type:"setMode", ...}]`
with `behavior: "allow"`. Resume keeps the previous mode in most terminal paths (plan is kept specially).
What `/clear` does to the mode is not stated directly. SessionStart has matchers startup/resume/clear/compact/
fork. Its `initialUserMessage` exists but only in `-p`, Agent SDK, VS Code and cloud sessions, not in the
interactive terminal. UserPromptSubmit can block with `decision:"block"` (the reason goes to the user and is
not added to context). It fires for typed skill/custom commands. Whether it fires for messages queued
mid-turn is not documented. A plugin skill's bare name also works "unless another command already uses that
name". Under `allowManagedHooksOnly`, force-enabled plugins' hooks run and the status line comes only from
managed settings. The Linux path is `/etc/claude-code/managed-settings.json` (+ `managed-settings.d/`).
`/reload-plugins` reloads skills, agents, hooks and MCP/LSP servers without a restart. Nothing documented says
hooks behave differently on a gateway, apart from a few feature differences around auto mode and feature flags.

---

## 1. Hook events and their input fields; `permission_mode`

**Answer.** Events (hooks reference, lifecycle table): SessionStart, Setup, UserPromptSubmit,
UserPromptExpansion, PreSkillShellCommand, PreToolUse, PermissionRequest, PermissionDenied, PostToolUse,
PostToolUseFailure, PostToolBatch, Notification, MessageDisplay, SubagentStart, SubagentStop, TaskCreated,
TaskCompleted, Stop, StopFailure, Interrupt, TeammateIdle, InstructionsLoaded, ConfigChange, CwdChanged,
DirectoryAdded, FileChanged, WorktreeCreate, WorktreeRemove, PreCompact, PostCompact, PreModelSwitch,
PostModelSwitch, Elicitation, ElicitationResult, SessionEnd.

Common input fields: `session_id`, `prompt_id` (absent until first user input), `transcript_path`, `cwd`,
`scratchpad_dir` (v2.1.257+), `permission_mode`, `effort` (tool-use-context events), `hook_event_name`, plus
`agent_id` / `agent_type` inside subagents or with `--agent`. Event-specific fields of interest:
- SessionStart: `source` (startup|resume|clear|compact|fork), optional `model`, `agent_type`, `session_title`;
  on resume/fork also `seconds_since_last_response`, `context_tokens`, `prompt_cache_likely_expired`,
  `estimated_cache_write_usd`.
- UserPromptSubmit: `prompt` (typed text; a slash command arrives as typed, not expanded), `session_title`.
- UserPromptExpansion: `expansion_type`, `command_name`, `command_args`, `command_source`, `prompt`.
- PreToolUse: `tool_name`, `tool_input`, `tool_use_id`, `mcp_server` for MCP tools.
- PostToolUse: adds `tool_response`, `duration_ms`.
- Stop/SubagentStop: `last_assistant_message`.
- InstructionsLoaded: `file_path`, `memory_type`, `load_reason`, `globs`, `trigger_file_path`, `parent_file_path`.
- Setup: `trigger`. Pre/PostModelSwitch: `from_model`, `to_model`.

`permission_mode` is **not in every event**. Per-event JSON examples that include it: UserPromptSubmit,
UserPromptExpansion, PreToolUse (the common-fields example is a PreToolUse Bash call with
`"permission_mode": "default"`), PermissionRequest, PostToolUse, PostToolUseFailure, PostToolBatch,
PermissionDenied, SubagentStop, TaskCompleted, Stop, Interrupt, TeammateIdle. Examples without it:
SessionStart, Setup, InstructionsLoaded, PreSkillShellCommand, MessageDisplay, Notification, SubagentStart,
TaskCreated, StopFailure, ConfigChange, CwdChanged, DirectoryAdded, FileChanged, WorktreeCreate/Remove,
PreCompact, PostCompact, Pre/PostModelSwitch, SessionEnd, Elicitation, ElicitationResult. (Inference from
the examples. The docs only say to check each example.) Values: `default` (shown as "Manual" in the UI,
never sent as `"manual"`), `plan`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions`.

**Source.** https://code.claude.com/docs/en/hooks#common-input-fields
> "`permission_mode` | Current permission mode: `"default"`, `"plan"`, `"acceptEdits"`, `"auto"`, `"dontAsk"`,
> or `"bypassPermissions"`. The mode labeled **Manual** arrives as `"default"`, never as `"manual"` ... Not all
> events receive this field. Check the JSON example in each hook event section"

## 2. Claude Code version available to a hook?

**Answer.** Not documented for hooks. There is no version input field and no `CLAUDE_CODE_VERSION`
variable in the env-vars page or the hooks page. What is documented: `CLAUDECODE=1` is set in hook
subprocesses, and `$CLAUDE_EFFORT` holds the effort level. The docs also say "There is no `$CLAUDE_MODEL`
environment variable". The **status line** input does carry `version`.
**Inference:** a hook could run `claude --version` itself (assumes the same binary is on PATH), or read a
version that the status line script writes to a file.

**Source.** https://code.claude.com/docs/en/env-vars
> "`CLAUDECODE` | Set to `1` in subprocesses Claude Code spawns (Bash and PowerShell tools, tmux sessions,
> hook commands, status line commands, stdio MCP server subprocesses)."

https://code.claude.com/docs/en/statusline#available-data
> "`version` | Claude Code version"

## 3. ExitPlanMode, AskUserQuestion, EnterPlanMode inputs

**ExitPlanMode.** Yes, `plan` and `planFilePath` both exist (Claude Code adds them; the model's own input is
usually empty). `allowedPrompts` is deprecated and ignored. In PostToolUse, `tool_response` has `plan` and
`filePath`.
Source: https://code.claude.com/docs/en/hooks#exitplanmode
> "Claude writes the plan to a file on disk before calling the tool, so the literal `tool_input` from the
> model is typically empty. Claude Code injects the plan content and file path before passing the input to
> hooks." ... "`plan` | string | ... Injected from the plan file on disk" / "`planFilePath` | string | ...
> Path to the plan file. Injected" ... "In `PostToolUse`, `tool_response` is an object with `plan` and
> `filePath` fields holding the approved plan, plus internal status flags."

**AskUserQuestion.** Input: `questions` (array of `question`, `header`, `options[{label, description}]`,
`multiSelect`), optional `answers` (question text → label; multi-select labels comma-joined). The docs
describe `answers` only as something a hook adds through `updatedInput` (together with `"allow"`) to
answer the questions itself. **Whether the user's answers appear in PostToolUse `tool_response` is not
documented.**
Source: https://code.claude.com/docs/en/hooks#askuserquestion
> "`answers` | object | ... Optional. Maps question text to the selected option label. Multi-select answers
> join labels with commas. Claude doesn't set this field; supply it via `updatedInput` to answer
> programmatically"

**EnterPlanMode.** Not documented in the hooks reference: it isn't in PreToolUse's list of matchable
built-ins and there is no input schema. The tools reference lists it with "Permission required: No". The
Agent SDK TypeScript reference gives only its output: `{ message: string }`.
Source: https://code.claude.com/docs/en/tools-reference
> "`EnterPlanMode` | Switches to plan mode to design an approach before coding | No"

## 4. Hook output channels: who sees what

| Channel | Human | Model | Source quote |
| :- | :- | :- | :- |
| Exit 2 + stderr, PreToolUse | Not stated (Inference: shown as the tool error line) | Yes, as the tool error | "Claude receives the hook's stderr as the tool's error, prefixed with the event name, the tool name, and the hook's command" |
| Exit 2 + stderr, UserPromptSubmit | Yes (block message) | No | "If your hook blocks by exiting 2, its stderr text is treated the same way as `reason`" and `reason` is "Shown to the user ... Not added to context" |
| Exit 2 + stderr, PostToolUse | Not stated | Yes | "Shows stderr to Claude; the tool already ran" |
| Exit 2 + stderr, SessionStart/SubagentStart/CwdChanged/FileChanged/PostCompact/SessionEnd | Yes | No | "Shows stderr to user only" |
| Stderr on exit 0 | No (debug log only) | No | "Claude never sees stderr from a hook that exits 0" |
| `permissionDecision` + `permissionDecisionReason` (PreToolUse) | `ask`: reason shown in the prompt | `deny`: reason shown to Claude | "For `"ask"`, shown to the user in the permission prompt ... For `"deny"`, shown to Claude. For `"allow"` and `"defer"`, written to the debug log only" |
| `systemMessage` | Yes ("Warning message shown to the user") | Not stated for sync hooks. Async hooks: delivered to Claude and *not* shown | "Unlike a synchronous hook's `systemMessage`, neither field is shown to you" (async) |
| `additionalContext` | No ("doesn't appear as a chat message in the interface") | Yes, as a system reminder | "Claude Code wraps the string in a system reminder ... it doesn't appear as a chat message in the interface" |
| `suppressOutput` | n/a | n/a | "`suppressOutput` | `false` | Has no effect" |
| Plain stdout, exit 0 | No visible transcript entry | Yes on UserPromptSubmit, UserPromptExpansion, SessionStart, PostModelSwitch; PreCompact → compaction instructions | "Claude Code adds plain-text stdout as context that Claude can see and act on" / "Neither channel produces a visible transcript entry" |
| `stopReason` (with `continue:false`) | Yes | Yes if the conversation continues | "Message shown to the user when `continue` is `false`. It stays in the conversation, so Claude sees it" |

Several events throw `systemMessage` away (Setup, InstructionsLoaded, MessageDisplay, Notification,
ConfigChange, WorktreeCreate/Remove, PreCompact, PostCompact, SessionEnd, Elicitation*). CwdChanged and
FileChanged show it "as a brief terminal notification". There is a 10,000-character cap on
`additionalContext`, `systemMessage`, `initialUserMessage` and plain stdout. Longer text goes to a file and
is replaced by a 2,000-character preview.

**ANSI colour:** not documented as rendered in hook output. Hooks have no controlling terminal ("can't open
`/dev/tty`"). `terminalSequence` allows only OSC 0/1/2/9/99/777 and BEL: "Anything outside the allowlist,
including CSI cursor and color sequences ... is rejected and the field is ignored." ANSI colour is documented
only for the status line (see 14).

Sources: https://code.claude.com/docs/en/hooks#exit-code-output, #exit-code-2-behavior-per-event,
#json-output, #add-context-for-claude, #pretooluse-decision-control, #userpromptsubmit-decision-control,
#how-async-hooks-execute.

## 5. Output shown to the human exactly once (UserPromptSubmit / PreToolUse)

**Answer.** The docs never use the words "exactly once". The candidates they do document:
- UserPromptSubmit `decision:"block"` + `reason` (or exit 2 stderr): "Shown to the user ... Not added to
  context". The block message ends with "Original prompt: ..." unless `suppressOriginalPrompt: true`.
  **Inference:** because it isn't added to context, it isn't repeated to the model, and the prompt doesn't run.
- `systemMessage` (sync): "Warning message shown to the user". The docs say nothing about how often or for
  how long it stays on screen.
- PreToolUse `"ask"` + `permissionDecisionReason`: shown in the permission prompt for that one call.
- Docs also note that on resume, saved `additionalContext` from UserPromptSubmit/PostToolUse is *replayed*
  rather than re-run, so "once" claims about context don't hold across resume.
Whether a `systemMessage` shows once, stays in scrollback, or repeats after resume or `/clear` can only be
settled live.

Source: https://code.claude.com/docs/en/hooks#userpromptsubmit-decision-control
> "`reason` | Shown to the user when `decision` is `"block"`. Not added to context"

## 6. Can a hook change the permission mode? `/clear` and resume

**Hook switching modes.** The only documented way is a **PermissionRequest** hook. When it returns
`decision.behavior: "allow"`, it can include `updatedPermissions` entries of type `setMode` (modes:
`default`, `auto`, `acceptEdits`, `dontAsk`, `bypassPermissions`, `plan`; `manual` is an alias for
`default`). `destination` is `session`, `localSettings`, `projectSettings` or `userSettings`. No
`permissionMode` or `setMode` output exists for PreToolUse, UserPromptSubmit or SessionStart (Not documented).
`bypassPermissions` through setMode is a no-op unless bypass was available at launch.
Source: https://code.claude.com/docs/en/hooks#permission-update-entries
> "`setMode` | `mode`, `destination` | Changes the permission mode. Valid modes are `default`, `auto`,
> `acceptEdits`, `dontAsk`, `bypassPermissions`, `plan`, and `manual` as an alias for `default`"
> and (PermissionRequest decision control) "`updatedPermissions` | For `"allow"` only: array of permission
> update entries to apply, such as adding an allow rule or changing the session permission mode"

**Inference:** this only fires when a tool call needs a permission prompt, so a hook can't use it to enter
plan mode on demand. Whether `setMode: plan` from a PermissionRequest works mid-turn needs a live test.

**`/clear`.** Not documented directly. The sessions page says only that a conversation "you left with
`/clear` or `/resume`" and reopened in the same run "continues in your current permission mode". That is
indirect evidence that the mode belongs to the process, not the conversation (Inference).

**Resume/restart vs `permissions.defaultMode`.** It depends on the path:
- Terminal `claude --continue` / `--resume <id>` (no `-p`): "Claude Code restores the permission mode the
  session was in", with these exceptions: bypass → new-session mode; plan → plan (except with
  `--fork-session`, a deny rule on ExitPlanMode, or `denyInsteadOfPrompting`); auto → auto if still
  available; **Manual → Manual, except "When a `defaultMode` from a settings file takes effect, Claude Code
  starts the resumed session in that mode instead"**. `--permission-mode` overrides the restored mode.
- The session picker (bare `--resume`) starts in the new-session mode, except that plan is kept.
- `/resume` inside a session keeps the current mode, except that plan is kept.
- `-p --resume` uses the new `-p` mode, except that plan is kept under conditions.
- A plain restart is a new session, so `defaultMode` → built-in default (`auto` on v2.1.283+ in a terminal).
Source: https://code.claude.com/docs/en/sessions#permission-mode-on-resume and
https://code.claude.com/docs/en/permission-modes#which-mode-a-session-starts-in

Related: in plan mode, a PreToolUse `"allow"` "has no effect on a file edit or another call that isn't
read-only" (https://code.claude.com/docs/en/permissions#hook-approvals-in-plan-mode). In auto mode, an
`"allow"` from a hook in a skill, command or subagent is ignored on v2.1.345+.

## 7. SessionStart matchers, output, `initialUserMessage`

**Matchers:** `startup`, `resume` (`--resume`, `--continue`, `/resume`), `clear` (`/clear`), `compact`
(auto or manual), `fork`. Only `command` and `mcp_tool` hook types are allowed. After start or `/clear`, the
user's prompt waits until the synchronous SessionStart hooks finish.

**Output:** `additionalContext` (or plain stdout) → model context before the first prompt; `initialUserMessage`;
`sessionTitle` (startup/resume/fork); `watchPaths`; `reloadSkills`; universal fields (`systemMessage`, etc.).
No blocking. Exit 2 → stderr is shown to the user only. `CLAUDE_ENV_FILE` is available.

**`initialUserMessage` exists**, but the docs scope it to non-interactive and hosted surfaces. It is not
documented for the interactive terminal:
> "`initialUserMessage` | String used as the first user message in non-interactive mode with the `-p` flag
> and in Agent SDK, VS Code extension, and cloud sessions. If you also pass a prompt, your prompt follows as
> the next turn"
A plugin must be installed before the session starts for `initialUserMessage`/`sessionTitle` to count.

Source: https://code.claude.com/docs/en/hooks#sessionstart and #sessionstart-decision-control

## 8. UserPromptSubmit: block with no model turn; slash commands; queued messages

**Block:** yes. `decision: "block"` (or exit 2) "rejects the prompt". `reason` is shown to the user and not
added to context. **Inference:** no model turn happens, since the prompt never reaches Claude. The docs on
the prompt-hook variant say "the turn ends and the `reason` appears in the chat as a warning line".

**Slash commands:** yes for skills and custom commands typed by the user:
> "When the prompt is a skill or custom command you typed, such as `/deploy staging`, the hook receives that
> line as you typed it rather than the expanded skill content. If the hook blocks the prompt, the command
> doesn't run"
UserPromptExpansion also fires for typed `/skill` (matches on `command_name`). **Built-in commands** such as
`/clear` and `/model`: not documented. **Inference:** probably no; the docs mention only skills and custom
commands, and `/model`, `/effort`, `/fast` run immediately rather than being queued.

**It also fires for:** scheduled tasks and `/loop` iterations, background subagents reporting back, and
cross-session messages.

**Messages queued while Claude runs:** not documented. The interactive-mode page says queued messages are
passed "to Claude as soon as those tool calls finish, within the same turn", but it doesn't say whether
UserPromptSubmit runs for them.

Sources: https://code.claude.com/docs/en/hooks#userpromptsubmit,
https://code.claude.com/docs/en/interactive-mode#when-claude-code-sends-what-you-queued

## 9. Plugin skill by bare name

**Answer.** Partly documented, and yes. Plugin skills are namespaced `/plugin-name:skill-name`. The skills
page adds that the bare name also invokes it unless another command already has that name:
> "In a plugin skill, the frontmatter `name` replaces the directory name in the last segment of the command,
> so `my-plugin/skills/review/SKILL.md` with `name: fancy` becomes `/my-plugin:fancy`. The bare `/fancy` also
> invokes the skill unless another command already uses that name."
Conflict table: "A plugin skill and a skill at any of the locations above | Both load, because plugin skills
are namespaced as `/plugin-name:skill-name`". Other rules: enterprise > personal > project. A user skill
replaces a built-in command (but not its aliases). Names `ship`, `ship-local`, `steward` are reserved.
**Inference:** if a user or project skill named `continue` exists, the bare `/continue` runs it and the plugin
skill is reachable only by its full name. The quote above is about the `name:` frontmatter case. Whether a
bare directory name (no `name:` set) also works is not stated explicitly. The Agent SDK plugins page says
"invoke plugin skills as `/plugin-name:skill-name`".
Source: https://code.claude.com/docs/en/skills#how-a-skill-gets-its-command-name

## 10. Does EnterPlanMode ask the user for consent?

**Not documented.** The tools reference lists `EnterPlanMode` with "Permission required: No". No page
describes a consent dialog for it or how that differs by mode. Related facts: in agent-team teammates and
some headless setups the question and plan tools are left out ("Claude Code leaves out `AskUserQuestion`,
`EnterPlanMode`, and `ExitPlanMode`, so a session in plan mode can't leave it on its own", settings
reference). The user enters plan mode with Shift+Tab, `/plan <prompt>`, `--permission-mode plan` or
`defaultMode: plan`.
Source: https://code.claude.com/docs/en/tools-reference, https://code.claude.com/docs/en/permission-modes#analyze-before-you-edit-with-plan-mode

## 11. Managed settings: `enabledPlugins`, `allowManagedHooksOnly`, `statusLine`, Linux paths

- **Force-enabled plugin hooks run under `allowManagedHooksOnly`:** yes, matched on the full
  `plugin@marketplace` id.
  > "`true`: only managed hooks run, plus Agent SDK hooks and hooks from plugins your managed settings
  > force-enable" ... "Claude Code matches on the full `plugin@marketplace` ID, so a plugin with the same name
  > from a different marketplace stays blocked."
  Also blocked: user, project and local hooks, other plugins' hooks and mods, and agent-frontmatter hooks.
  Monitors of non-forced plugins are blocked (v2.1.310+). Command-sourced plugins are disabled even when
  forced, unless `disableCommandPluginSources: false`. `/goal` can't run. Developers can edit a forced
  plugin's copy under their plugins dir; the docs suggest an admin-only marketplace directory.
- **`enabledPlugins` in managed:** "A plugin set to `false` here is blocked from installation at every scope"
  and "Plugins force-enabled by managed settings can't be disabled this way, since managed settings override
  local settings." Managed `enabledPlugins` also locks the name, so a `--plugin-dir` copy is ignored (see 12).
- **Managed `statusLine`:** yes. "When `allowManagedHooksOnly` is on, or `disableAllHooks` is set outside
  managed settings, only the managed settings value runs." The statusline page warns that a custom status
  line "disappears without warning" under `allowManagedHooksOnly`.
- **Linux file locations:** `/etc/claude-code/managed-settings.json`, an optional `/etc/claude-code/managed-settings.d/*.json`
  (merged alphabetically after the main file), and `/etc/claude-code/managed-mcp.json`. Symlinks are allowed.
  Other mechanisms are server-managed settings (and a `policyHelper`). Check with `/status` → "Setting
  sources" shows "Enterprise managed settings (file)".
Sources: https://code.claude.com/docs/en/settings-reference#allowmanagedhooksonly, #enabledplugins,
#statusline; https://code.claude.com/docs/en/managed-settings

## 12. `--plugin-dir` under `allowManagedHooksOnly`; plugin reload

**`--plugin-dir` hooks under `allowManagedHooksOnly`:** not stated explicitly. A `--plugin-dir` plugin has the
id `<name>@inline`. The rule allows only hooks from plugins "your managed settings force-enable through
`enabledPlugins`" and blocks "hooks and mods from other installed plugins". **Inference:** `--plugin-dir` hooks
are blocked unless managed `enabledPlugins` names `<name>@inline`, and whether that is honoured is
undocumented. Also documented: if managed `enabledPlugins` names the plugin's id, "A `--plugin-dir` copy whose
manifest name matches the id's name part isn't loaded, and you see `--plugin-dir copy of "<name>" ignored:
plugin is locked by managed settings`". `disableSideloadFlags` can reject `--plugin-dir` entirely.
Source: https://code.claude.com/docs/en/plugins/loading (name conflicts), settings-reference#allowmanagedhooksonly

**Reload without restart:** yes, `/reload-plugins [--force]`:
> "Apply pending plugin changes to the running session without restarting it. Pending changes are plugins
> you installed, updated, enabled, disabled, or edited on disk since the session started."
> Summary: "`Reloaded: N plugins · N skills · N agents · N hooks · N plugin MCP servers · N plugin LSP servers`"
It skips a reload that would change MCP tools unless `--force` is given. It runs automatically when you close
the `/plugin` panel with pending changes. In `-p`, SDK and desktop it works only when typed (v2.1.260+).
**Output styles and themes are not in the reload summary: not documented whether they reload.** Settings-file
hooks (not plugin hooks) are "normally" picked up by the file watcher (hooks guide). A SessionStart hook can
return `reloadSkills: true` to rescan skill directories.
Source: https://code.claude.com/docs/en/plugins/cli-reference#reload-plugins

## 13. Other Anthropic-compatible endpoints (`ANTHROPIC_BASE_URL`, gateways): do hooks differ?

**Answer.** Nothing documented says hooks behave differently on a gateway. Neither the LLM gateway page nor
the gateway-protocol page discusses hooks, apart from timing stats that exclude hooks. These documented
differences come from the backend, not from hooks:
- Auto mode review: with `ANTHROPIC_BASE_URL` set to a gateway, the server is asked to review by default on
  v2.1.278+ ("whenever you point `ANTHROPIC_BASE_URL` at an LLM gateway or proxy").
- The PreToolUse `updatedInput` after-review denial text is documented "In interactive terminal sessions and
  VS Code sessions on a direct connection to the Anthropic API". **Inference:** the text or behaviour may
  differ elsewhere.
- Feature-flag fetching is skipped on third-party providers and gateway sessions, and with a gateway token
  and no API key, "Claude Code has no credential to fetch the flags with". Flag-gated features (Remote
  Control, synced skills, channels, etc.) go missing. Hooks are not on that list.
- `CLAUDE_CODE_PROPAGATE_TRACEPARENT=1` is needed to get `TRACEPARENT` into hook subprocesses behind a custom
  proxy.
- The starting permission mode differs by provider (Bedrock, Vertex, Foundry: auto only on newer models).
- **Inference:** `type: "prompt"` and `type: "agent"` hooks call a model, so they would go through the same
  endpoint and need a model it serves. This is not documented.
Sources: https://code.claude.com/docs/en/llm-gateway, https://code.claude.com/docs/en/env-vars (ANTHROPIC_BASE_URL,
CLAUDE_CODE_PROPAGATE_TRACEPARENT, feature-flag fetching), https://code.claude.com/docs/en/permission-modes#server-side-classifier-review

## 14. statusLine: input, refresh, colour, multi-line, timeout

- **Config:** `{"type":"command","command":"...","padding":N,"refreshInterval":N,"hideVimModeIndicator":bool}`.
  `refreshInterval` is in seconds, minimum 1.
- **Input JSON:** `model.id/display_name`, `cwd`, `workspace.{current_dir,project_dir,added_dirs,git_worktree,repo.*}`,
  `cost.{total_cost_usd,total_duration_ms,total_api_duration_ms,total_lines_added,total_lines_removed}`,
  `context_window.{total_input_tokens,total_output_tokens,context_window_size,used_percentage,remaining_percentage,current_usage}`,
  `exceeds_200k_tokens`, `fast_mode`, `effort.level`, `thinking.enabled`, `rate_limits.*`, `prompt_cache`,
  `session_id`, `session_name`, `prompt_id`, `transcript_path`, `version`, `output_style.name`, `vim.mode`,
  `agent.name`, `pr.*`, `worktree.*`. **There is no `permission_mode` field** in the documented input, even
  though a mode change triggers a re-run. The env vars `COLUMNS` and `LINES` are passed.
- **Refresh triggers:** session start or resume, new assistant message, `/compact` done, permission mode
  change, vim toggle, `command` change, `refreshInterval` timer, rate-limit `resets_at`, prompt-cache
  `expires_at`. "Claude Code debounces updates at 300ms ... If a new update triggers while your script is
  still running, Claude Code cancels the in-flight script."
- **Colour:** "use ANSI escape codes like `\033[32m` for green (terminal must support them)". OSC 8 links are
  supported. Complex escapes "can occasionally cause garbled output".
- **Multi-line:** "each `echo` or `print` statement displays as a separate row."
- **Timeout:** not documented (only that a newer run cancels the one in progress).
- It hides during permission prompts and the help menu. It needs workspace trust. Under `allowManagedHooksOnly`
  only the managed value is used.
Source: https://code.claude.com/docs/en/statusline (How status lines work, Available data),
https://code.claude.com/docs/en/settings-reference#statusline

---

## Open for live check

1. Which events actually carry `permission_mode` (especially SessionStart, PreCompact, SubagentStart,
   Notification), and whether it is present after `/clear` and on resume.
2. Whether a hook can learn the version any way other than running `claude --version` (dump `env` in a
   hook; look for a version-like variable).
3. AskUserQuestion: the exact PostToolUse `tool_response` shape (are the user's answers in it?).
4. EnterPlanMode: does PreToolUse/PostToolUse fire on it, what is its `tool_input`, and is the user asked
   for consent in default, acceptEdits and auto modes?
5. Sync `systemMessage` at UserPromptSubmit and PreToolUse: shown once, or repeated? Does the model see it?
   Is ANSI colour in it rendered or printed as escapes? Same question for exit-2 stderr and the block `reason`.
6. `/clear`: is the permission mode kept (plan, acceptEdits, auto)?
7. Restart and `claude --continue` against `permissions.defaultMode: plan`: which mode wins in practice?
8. PermissionRequest `setMode: plan` with `destination: session`: does it switch the live mode mid-turn?
9. `initialUserMessage` in the interactive terminal: ignored, or does it start a turn?
10. UserPromptSubmit on built-in commands (`/clear`, `/model`) and on messages queued with Enter or Ctrl+Enter
    while Claude is running.
11. Plugin skill bare name `/continue` when the skill has no `name:` frontmatter, and when a user or project
    skill with the same name exists.
12. `--plugin-dir` plugin hooks under managed `allowManagedHooksOnly`, with and without `"<name>@inline": true`
    in managed `enabledPlugins`.
13. `/reload-plugins`: are output styles (and themes) reloaded? Are edited hook scripts and `hooks.json` picked up?
14. Hooks against a non-Anthropic `ANTHROPIC_BASE_URL` endpoint: same inputs and outputs? Do prompt and agent
    hooks work?
15. statusLine: is there a run timeout (a script that sleeps 5 or 30 s)? Is a permission mode shown anywhere
    in its input (undocumented field)?
