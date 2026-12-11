# ADR 0013: Production hosts run in incident mode only

- Status: Accepted (D66; amended by D78)
- Date: 2026-12-10
- Refines: ADR 0012 (severity floors), D18 (no network), D19 (human-only commands)

## Context
Rollcage's workflow assumes a development machine: plan, build in steps, run tests, revert checks in a scratch
copy. People also start Claude Code on production servers, usually during an incident. There every edit and every
command acts on the live system, a sandbox limits less than it seems, and "build in steps with tests" is the wrong
shape of work. Rollcage has no network access (D18), so it can't ask a cloud API whether a machine is production.

## Decision
A `prod-host` floor. Production is detected from local signals only:
- certain: hostname matches `production.hosts`, an admin-placed marker file (`production.markerFile`), or a
  managed-settings flag;
- uncertain: `NODE_ENV` / `APP_ENV` / `RAILS_ENV` / `ENV` set to `production` → Rollcage asks once whether this
  machine is production and remembers the answer per machine.

On a production host no planning or building step can start. The only route is the human-only
`/rollcage:incident "reason"`, which opens an incident session: read-only by default, every write or command that
changes state asks (even in auto mode), a red `PROD` chip all session, and everything is logged to
`.rollcage/incidents/<date>.md` (reason, timeline, commands, changes, follow-up steps). Fixes go back into the
normal workflow on a dev machine as `fix` steps with a regression test (D62).

**No tests on prod** (D78, added 2026-12-10): test commands are denied on a production host, incident mode
included; tests belong on dev and CI machines. Extensions load on a production host only if their manifest says
`prodSafe: true` (default false), so test tools such as jackstand never run there.

## Consequences
Detection can miss a production host that has none of the signals; docs tell admins to place the marker file, and
adoption check A6 asks. An env-var false positive on a dev laptop costs one question, then is remembered. Incident
sessions are slower by design (an ask per state change). `doctor` reports which signal fired. Tests: each signal,
the remembered answer, the floor at session start, and that auto mode doesn't skip incident asks.
