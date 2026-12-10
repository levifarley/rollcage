# ADR 0010: Respect user customizations; compose an existing statusline

- Status: Accepted (D36, D37)
- Date: 2026-12-09
- Refines: ADR 0001 ("setup writes statusLine") and ADR 0004 (scoped exception below)

## Context
Users customize their terminal (shell prompt with a git segment, timers, colours) and Claude Code itself (their own statusLine, spinnerVerbs, output style). ADR 0001 had setup write statusLine and spinner verbs, which would overwrite those. A guardrail tool that silently replaces someone's setup loses their trust on day one.

## Decision
ClaudeMod writes only the Claude Code settings keys it needs, `~/.claude/claudemod/` and `.claudemod/`. It never touches shell rc files, PS1/PROMPT_COMMAND, terminal or font config, git config, env exports, LS_COLORS or theme. Existing values are merged or composed, never overwritten without an opt-in; every write has a diff and a backup; uninstall restores byte for byte.

An existing user or managed statusLine is **composed**: ClaudeMod's statusline runs it with the same stdin, prints its output verbatim, and adds its own chips after it (they drop first when narrow). Timeout ~300 ms → cached output dimmed; error → line dropped + doctor warning; a recursion guard prevents loops. A project-scoped statusLine is never run. The branch chip is on by default and can be hidden with `statusline.hide: ["branch"]`.

## Consequences
Composing is a scoped exception to "ClaudeMod never runs other code": it runs a command the user or administrator configured in their own settings, never one from a project (ADR 0004 still holds for project code). The statusline gains a timeout/cache path and its own tests. A footprint test (fixture HOME) proves the write allowlist and byte-identical uninstall.
