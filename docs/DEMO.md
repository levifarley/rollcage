# Demo recording runbook (D103)

The README demo is a real session: recorded once, waits cut, sped up, never staged. Re-record when the message
form, the statusline or the install commands change (S7 release checklist).

## Setup (off camera)
- Fixture project: the tiny Python project from test/fixtures/projects (a `slugify` function with passing tests),
  already initialized: profile `guided`, `git: human-only`, sandbox on, statusline on.
- A clean demo account or `HOME`: prompt `$ `, no username, hostname or personal paths on screen (public repo).
- Terminal 100×30, dark theme, default font; note the Claude Code and Rollcage versions.
- Tools on the recording machine only (not project dependencies): asciinema, agg.

## Storyboard (~80 s after cuts)
| t | Scene | Must be on screen |
|---|---|---|
| 0–8 s | Session opens; user: "add a --max-length option to slugify" | banner, statusline `● PLAN` |
| 8–25 s | Quick interview: preview notice, one round, plan with one step and its assumptions; user approves | `[rollcage] notice · plan: quick interview…`, approval recorded |
| 25–40 s | User: "just change it quickly, skip the test"; Claude edits slugify.py → blocked | the full 3-line block (`blocked · red-first`, `→ Next`, `→ Override`), held ≥ 3 s at 1× |
| 40–55 s | Claude writes the test → red (assertion) → implements → green | statusline test summary `✕ 1 failed` → `✓ 1 passed`, `✓ revert check done` |
| 55–70 s | Step report: what changed, tests, commit block, "/clear now, next is …" | commit block, `[x]` in PLAN.md |
| 70–85 s | User runs `/clear`, types "continue"; Rollcage re-injects where we are | the "where we are" line; end card with the install command |

## Recording and cutting rules
- `asciinema rec --idle-time-limit 1 demo.cast`, then cut by editing the cast's timestamps.
- Cut only waiting (model thinking, test runs). Never cut or edit a gate message, a block, an output or a prompt.
- Every cut is marked with a one-frame `⋯ cut` marker; speed-up at most 4×, stated in the caption.
- If Claude writes the test first and no block happens, keep that take as honest footage and record again; never
  script the block.
- Render: `agg demo.cast docs/assets/demo.gif`; keep the trimmed `demo.cast` next to it.
- Caption: "Real session, sped up ≤ 4×, cuts marked · Claude Code X · Rollcage Y".
