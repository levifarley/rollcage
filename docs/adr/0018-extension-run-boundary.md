# ADR 0018: Extension run boundary

- Status: Accepted (D92, D96)
- Date: 2026-12-11
- Refines: ADR 0004 (hooks never run project code), ADR 0012 (severity floors)

## Context
Extensions (DESIGN §8.2) contribute gates, adapters, test providers and chips through an executable that Rollcage's
hooks call. Hooks run outside Claude Code's sandbox with the user's full permissions. A project extension lives in
`.rollcage/extensions/`, inside the repo, so a cloned repo could ship one. ADR 0004 forbids hooks from running
project code, but didn't say where extensions stand. Some extension work (generating tests, checking that they
discriminate) needs test runs, which must never happen in a hook.

## Decision
- An extension executable runs from a hook only when a human has promoted it on this machine and its checksum in
  the local `rollcage.lock` matches. A new or changed extension doesn't run until it is promoted again. Promoted
  code counts as human-approved, not as project code.
- Extensions never run tests or builds. A run they need is returned as `run = {argv, cwd, timeoutMs, env?}`;
  Claude executes it with sandboxed Bash, and the hook passes the observed result back (`phase: "result"`, D95).
- Fixed timeouts: 500 ms on tool-path hooks, 5 s at step end, Stop and background events. On a timeout or error,
  enforcement gates fail safe (deny), advisory gates fail open, and the statusline turns amber.
- Extension gates use profile severities only; they can never be floors.
- An extension with an executable needs its own tests, run by Claude in the sandbox at promote, and they must pass.
  A markdown-only extension needs the tier-0 lint.
- The committed project config follows the same rule (D91): its weakening values apply only once promoted on this
  machine.

## Consequences
Cloning a repo never runs its extensions or applies its weakened config without a human promote on that machine.
Extension authors get a fixed time budget and a two-phase shape for anything slow, so their code stays simple but
can't do heavy work inside a hook. Promoted extensions still run unsandboxed: the promote diff and the extension's
tests are the review point, which the promote flow shows the human.
