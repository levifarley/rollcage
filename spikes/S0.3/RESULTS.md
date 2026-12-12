# S0.3 results: managed-environment install (Claude fills in during the guided run (spikes/guided/GUIDED-RUN.md); line IDs are the old checklist IDs with their G-ids alongside)

Claude Code version: · Date:

| ID | question | result |
|---|---|---|
| B3a | `/status` lists the managed drop-in as a setting source | |
| B3b | s03-hello installed + enabled with no manual step (else: what was needed) | |
| B3c | hello SessionStart / UserPromptSubmit markers written (force-enabled plugin hook ran under allowManagedHooksOnly) | |
| B3d | managed statusLine rendered (green "s03 managed statusline ok") + statusline-last.json written | |
| B4a | control plugin (`--plugin-dir`, not force-enabled) hook blocked: no control-* marker | |
| B4b | a user `--settings` statusLine is ignored in favour of the managed one | |
| B6 | `claude doctor` Organization policy line | |
| B7 | after undo, `/status` no longer lists the drop-in | |

Notes for the ADR:
