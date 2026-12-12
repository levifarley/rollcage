# Security

## What Rollcage protects against
Rollcage guards a Claude Code session against two things:
- **Claude's own mistakes:** cutting corners, misreporting results, drifting from the approved plan.
- **Planted instructions:** text in what Claude reads (repo files, web pages, tool output, subagent returns,
  messages from other sessions) that tries to get past a gate.

It does not protect against a person with a shell on the machine turning it off (`--bare`, `--safe-mode`,
`--disable-slash-commands`, `/plugin disable`, editing settings), a compromised machine, or Claude Code itself.

**The promise:** the safety rules (floors) hold while the plugin is active. Rollcage is not tamper-proof.
The design behind this is in [DESIGN.md §3.9](DESIGN.md) (D159).

## Supported versions
Only the latest release gets fixes. A broken release is fixed forward with a patch release (D167).

## Reporting a vulnerability
Use GitHub's private vulnerability reporting on this repository (Security tab → "Report a vulnerability").
Please don't open a public issue for a security problem.

Good reports say what a gate let through (or blocked wrongly), the Claude Code version, the Rollcage version and
the steps to reproduce. Leave out secrets and private code.

This is a one-person project: replies are best effort, and there is no bug bounty.
