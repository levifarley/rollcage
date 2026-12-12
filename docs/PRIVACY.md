# Privacy

Rollcage runs only on your machine. **It sends nothing anywhere:** no network calls and no telemetry (D165).

## What it reads
- Your project files and Claude Code's hook inputs, to run its gates.
- Claude Code's session transcripts, **for the usage fields only** (token counts per message), to tell you how
  much of your plan a step used (D50). The text of your prompts and Claude's replies is never stored.

## What it writes
| What | Where |
|---|---|
| your profile, user config, settings backups, the statusline stub | `<Claude config dir>/rollcage/` |
| the `statusLine` setting | your user `~/.claude/settings.json` |
| sandbox, plan mode and plan-folder settings | the project's `.claude/settings.local.json` |
| config, state and logs | the project's `.rollcage/` |
| PLAN.md, NOTES.md, `docs/adr/` | the project, after your first approved plan |

Logs never hold a secret's value or your prompt text; a gate message gives the file and line, not the match.
The full list is in [DESIGN.md §3.7](DESIGN.md).

## How to delete everything
1. Run `/rollcage:remove` (add `--everywhere` for every project). It restores every setting it changed.
2. Run `/plugin uninstall`.
3. Delete a project's `.rollcage/` folder if you don't want its history.
