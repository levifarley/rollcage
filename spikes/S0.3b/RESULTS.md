# S0.3b results: live dev loop (owner fills in; IDs match the checklist)

Claude Code version: · Date:

## Q1 Do `--plugin-dir` hooks run under allowManagedHooksOnly?
- A0 (machine lock, if present): · B5 (S0.3 drop-in in place): `hook-last.json` updated? yes / no

## Q2 Reload behaviour (A17)
| part | after bump, no reload | after /reload-plugins | new session |
|---|---|---|---|
| skill (/reload-probe) | | | |
| agent (reload-agent) | | | |
| output style (reload-style) | | | |
| hook via launcher (engine build) | | | |
| hooks.json edit (optional: add an event) | | | |

`/reload-plugins` summary line:

## Q3 Launcher + channel switch timing (A18)
Paste `node spikes/S0.3b/timing.mjs 50` output:
```
```
- live channel switch (channel.txt edit) picked up at next prompt: yes / no
- corrupt dev -> fell back to: · rollback restored: yes / no
- in-session launcher timing from markers/hook-last.json (resolveMs / engineMs):
