# ADR 0001: Distribute as a Claude Code plugin from its own marketplace

- Status: Accepted (proposed default, D5)
- Date: 2026-12-09
- Refined by: ADR 0010 (existing statusLine and other user settings are composed or merged, never overwritten)

## Context
ClaudeMod must be easy to install for anyone using Claude Code, on any OS, and easy to update and uninstall. Cloning files into ~/.claude mixes ClaudeMod with the user's own configuration and has no versioning.

## Decision
Ship ClaudeMod as a plugin. The repo root holds .claude-plugin/marketplace.json, so the repo is its own marketplace: add the marketplace, install the plugin, then run /claudemod:setup for the parts a plugin cannot set (statusLine, sandbox suggestions).

## Consequences
Versioned releases, clean uninstall, and per-version paths (${CLAUDE_PLUGIN_ROOT}) that change on update, so persistent data must live in the project's .claudemod/ or ${CLAUDE_PLUGIN_DATA}. Plugins cannot set statusLine, sandbox or permissions, so setup writes those with a diff and a backup.
