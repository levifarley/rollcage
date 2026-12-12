# ADR 0001: Distribute as a Claude Code plugin from its own marketplace

- Status: Accepted (D5 settled 2026-12-11)
- Date: 2026-12-09
- Refined by: ADR 0010 (existing statusLine and other user settings are composed or merged, never overwritten)
- Amended by: D124–D126 (2026-12-11, DESIGN §3.7)

## Context
Rollcage must be easy to install for anyone using Claude Code, on any OS, and easy to update and uninstall. Cloning files into ~/.claude mixes Rollcage with the user's own configuration and has no versioning.

## Decision
Ship Rollcage as a plugin. The repo root holds .claude-plugin/marketplace.json, so the repo is its own marketplace: add the marketplace, install the plugin, then run /rollcage:setup for the parts a plugin cannot set (statusLine, sandbox suggestions). This is the only install channel: an npm package would add a second release channel and still need the plugin on top (D18, D69), and a manual copy of the markdown leaves the hooks unwired, with no updates or clean removal.

## Consequences
Versioned releases, clean uninstall, and per-version paths (${CLAUDE_PLUGIN_ROOT}) that change on update, so persistent data must live in the project's .rollcage/ or ${CLAUDE_PLUGIN_DATA}. Plugins cannot set statusLine, sandbox or permissions, so setup writes those with a diff and a backup. Setup and init write only what DESIGN §3.7 lists (D124); `/rollcage:remove` undoes it, and the statusline goes through a stable stub in `~/.claude/rollcage/` so an uninstall without remove never leaves a broken line (D125); updates come only through Claude Code's plugin update (D126).
