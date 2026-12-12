# S0.8 results: local backend (Claude fills in during the guided run (spikes/guided/GUIDED-RUN.md); line IDs are the old checklist IDs with their G-ids alongside)

Claude Code version: · Date: · Server (Ollama / llama.cpp) + version: · Model:

## 1. D1 Endpoint preflight (probe-endpoint.mjs table)
```
```

## 2. D2 Do hooks fire unchanged?
- session started and answered: yes / no
- comparison (`summarize.mjs spikes/S0.2/captures spikes/S0.8/captures`), paste:
```
```

## 3. D3 Scripted routine step
| label | run | wall s | turns | tests pass | tests unchanged | notes |
|---|---|---|---|---|---|---|
| claude | 1 | | | | | |
| local | 1 | | | | | |
| local | 2 (retry) | | | | | |
| local | 3 (retry) | | | | | |

## 4. D4 Reading lock files, processes, battery without commands (D71)
- normal terminal: battery read ok? process list complete? lock age read?
- inside a Claude Code Bash tool (sandboxed): same questions:

## Verdict for ADR 0016:
