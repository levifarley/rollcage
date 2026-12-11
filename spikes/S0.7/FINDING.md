# S0.7 finding: hook latency, no-node advisory mode, Node floor, `claude -p`

## Finding

On this machine (Node v22.23.4, x86_64, CPU governor `powersave`, inside the Claude Code sandbox), **just starting
Node costs ~66 ms p50 / ~83 ms p95**. So no plain `node bundle.js` hook meets the target p95 < 80 ms here.
The trivial hook is already at p95 94 ms and the ~500 KB bundle is at p95 112 ms. Reading and parsing a 50 KB
config, a state file and 22 regex checks adds only ~1 ms. Parsing a 500 KB bundle adds ~13 ms. The one thing that
clearly helps is a **V8 startup snapshot** (`node --snapshot-blob`), which runs the 500 KB bundle at **p50 37 ms /
p95 46 ms**, well under target. The compile cache saves only ~6 ms. Also, `NODE_DISABLE_COMPILE_CACHE=1` is set in
the environment Claude Code gives its child processes, and it silently switches the cache off. Startup flags made
no difference. A plain `sh` hook takes ~2 ms.

When `node` is missing from PATH, a `node ...` hook command exits **127** with `sh: line 1: node: command not
found`. That is a non-blocking hook error: the call still goes through, but the user sees an error. A 3-line POSIX
`sh` wrapper (a "shim") fixes this. It costs ~1.3 ms when Node is present. When Node is missing, it prints a fixed
advisory notice in ~2.4 ms and exits 0. The Node 20 floor is fine for the features measured, with two catches.
First, the compile-cache API and `--disable-warning` are newer than 20.0. Second, Node 20 reached end of life in
April 2026. The one `claude -p --plugin-dir` attempt failed as expected with `Not logged in · Please run /login`
(no credentials in the sandbox).

## 1. Hook latency

Harness: a Node script calls `spawnSync` once per hook call and passes a ~150-byte PreToolUse JSON event on stdin.
Each case gets 5 warm-up runs, then **200 timed runs**. The runs are interleaved round-robin across all cases, so
drift from CPU frequency or system load hits every case equally. Times are wall time per call. Every case exited 0
and printed JSON, except `node -e 0`, which prints nothing by design.

Dummy dispatchers (all with no dependencies):
- **trivial.js**: reads stdin, prints `{}`.
- **medium.js**: parses the event, reads and parses a 50 KB `config.json` and a state file, runs 22 regex checks
  on the command, prints a `hookSpecificOutput` decision.
- **large.js**: medium plus 893 bundle-style module functions (501 KB file). About a tenth of them run at load.

| case | p50 ms | p95 ms | max ms |
|---|---|---|---|
| `sh` hook (`cat >/dev/null; printf '{}'`) | 1.9 | 2.2 | 2.7 |
| `node -e 0` (bare startup, for reference) | 65.8 | 82.6 | 94.8 |
| trivial.js | 73.6 | 94.0 | 103.0 |
| medium.js (50 KB config + state + regex) | 74.6 | 93.9 | 109.4 |
| large.js (~500 KB bundle) | 87.2 | 112.5 | 123.2 |
| large.js + `NODE_COMPILE_CACHE=<dir>` | 81.4 | 103.9 | 112.0 |
| large.js via entry calling `module.enableCompileCache(dir)` | 82.0 | 105.0 | 115.7 |
| large.js + `NODE_COMPILE_CACHE`, `NODE_DISABLE_COMPILE_CACHE=1` inherited | 86.8 | 110.3 | 123.3 |
| **large.js built into a `--snapshot-blob`** | **36.9** | **45.6** | **56.4** |
| large.js + `--disable-warning=ExperimentalWarning` | 87.0 | 114.4 | 126.5 |
| large.js + `--max-semi-space-size=1 --no-opt` | 86.0 | 108.7 | 123.6 |
| trivial.js + `--jitless` | 71.6 | 90.8 | 99.3 |
| `sh` shim then `exec node trivial.js` | 74.9 | 94.4 | 106.1 |
| `sh` shim then `exec node large.js` | 88.6 | 111.2 | 124.3 |
| `sh` shim, node not on PATH (advisory) | 2.4 | 2.7 | 3.1 |

An earlier run that was not interleaved gave the same picture but drifted upward over the 3 minutes it ran
(trivial p95 81.5, large p95 90.6, snapshot p95 50.4). The absolute numbers are noisy. The ranking is not.

What helps and what doesn't:
- **Startup snapshot: the only real win (~-50 ms, about 2.4x).** Build it with `node --snapshot-blob snap.blob
  --build-snapshot entry.js`. The entry loads the bundle and calls
  `v8.startupSnapshot.setDeserializeMainFunction(main)`. Run it with `node --snapshot-blob snap.blob`. The program
  state is captured at build time, so config, state and the event must be read in `main`, at run time. It even
  beats bare `node -e 0`, because Node's own module loading is part of the snapshot. Costs and risks:
  - The blob is **~6 MB**, and it **must be built by the exact Node binary that runs it**. So it cannot ship in the
    plugin. It has to be built on the user's machine, then rebuilt whenever Node changes.
  - A wrong or corrupt blob does not fail gently. Node **aborts with `Assertion failed: (magic) == (kMagic)` and
    exit 134**. A launcher would need to record the Node version and path next to the blob, check them before using
    it, and fall back to the plain bundle when they don't match.
- **Compile cache: ~-6 ms p50 on a 500 KB bundle.** This holds whether it is set through `NODE_COMPILE_CACHE` or
  `module.enableCompileCache()` (Node ≥ 22.1). The catch: **this sandbox's environment has
  `NODE_DISABLE_COMPILE_CACHE=1`**, which looks like Claude Code setting it for its child processes. It turns off
  both the variable and the API call, and gives no error. The API call just returns `{status: 3, message: "Disabled
  by NODE_DISABLE_COMPILE_CACHE"}`. If hook processes inherit it too (not verified, see Checklist), the cache does
  nothing unless the hook command removes the variable.
- **Startup flags (`--disable-warning`, `--no-opt`, `--max-semi-space-size`, `--jitless`): no measurable effect.**
  All differences are within noise.
- **Config size is not the problem**: 50 KB of JSON plus 22 regexes cost ~1 ms. Bundle size costs ~13 ms per
  500 KB, so keeping the bundle small is worth it, but it is a second-order cost.
- **Bare Node startup is the floor**, at ~66 ms here. A typical desktop with the `performance` governor and no
  sandbox is usually faster. This needs a rerun on the owner's normal setup (Checklist).

## 2. Advisory mode when Node is missing

Test: the hook command `node large.js` is run through `sh -c` and through `bash -c`, the way a hook command string
is run, with a PATH that has `sh`, `cat` and `dirname` but no `node`.
- Result: `sh: line 1: node: command not found` (bash prints `bash: line 1: ...`), **exit 127**, nothing on stdout.
- Under Claude Code's hook exit-code rules (0 = success, 2 = block, any other code = non-blocking error), 127 does
  not block anything. The tool call goes through, but the user sees a hook error on every call, and nothing tells
  them the checks are off.

The shim, tested:

```sh
#!/bin/sh
# no-node advisory shim: fail open, always exit 0 when node is missing
command -v node >/dev/null 2>&1 || { cat >/dev/null; printf '%s\n' '{"systemMessage":"[plugin] advisory mode: Node >= 20 not found on PATH; checks are not enforced."}'; exit 0; }
exec node "$(dirname "$0")/large.js"
```

- Result: it prints the notice JSON and **exits 0**. That takes 2.4 ms p50. When Node is present, the shim adds
  **~1.3 ms** (74.9 vs 73.6 p50 trivial, 88.6 vs 87.2 large). `exec` replaces the shell with Node, so there is no
  extra process waiting around.
- It drains stdin (`cat >/dev/null`) so that the process writing the event never gets a broken pipe.
- **What a no-node fallback can still show**: only fixed text. It can print a one-line notice (`systemMessage`), or
  a SessionStart `additionalContext` that tells Claude "the checks are advisory only, follow the markdown rules". It
  cannot read config or state, check rules, or make decisions. It **must always exit 0**. It must never exit 2 or
  return a "deny"/"block" decision, because a missing runtime must never lock the user out (fail open = advisory).
- Showing the notice once per session, on SessionStart only, is better than showing it on every PreToolUse. The
  other hooks can stay silent when Node is missing (just `exit 0`). Untested design note: for that, the per-event
  shim needs to know which event it is, for example from an argument.
- Two gaps. The shim needs a POSIX `sh`, which plain Windows does not have, so Windows needs its own check. And
  `command -v node` only proves that some `node` exists, not which version (see §3).

## 3. Node version floor (documented, not tested on other Node versions)

- **End of life**: as of this spike's date (Dec 2026), Node 20 has reached end of life (April 2026). Node 22 is in
  maintenance LTS until April 2027. Node 24 is the active LTS. A floor of "≥ 20" still covers the most users, but
  it promises support for a Node version that no longer gets updates. Whether to keep it is the owner's call.
- **Features that are newer than 20.0 or missing on older versions** (if a bundle relies on one, it breaks on older
  Node):
  - `module.enableCompileCache()` and `NODE_COMPILE_CACHE`: added in 22.1. On 20, the API is missing, so calling it
    without a check throws a TypeError, and the variable is silently ignored. Guard it with
    `typeof m.enableCompileCache === 'function'`.
  - `--disable-warning`: added in 21.3, backported to 20.11. On an older Node, an unknown flag gives
    `node: bad option: ...` and **exit 9** (tested here with a fake flag). That is a hook error on every call, so
    don't put new flags in the hook command.
  - `import.meta.dirname`/`filename`: 20.11. `process.loadEnvFile`: 20.12. RegExp `v` flag and
    `Array.prototype.toSorted`/`toReversed`/`with`: 20.0. `util.parseArgs` and `node:test`: stable in 20, still
    experimental in 18. Global `fetch`: 18, stable in 21. Unflagged `require(esm)`: 22.12, backported to 20.19.
  - Userland startup snapshots (`--build-snapshot`, `v8.startupSnapshot`): added in 18.8, so they work on 20.
  - `fs.readFileSync(0)`, `JSON`, `RegExp`, `node:`-prefixed imports: fine on every supported version.
- **Below 20, the risk is the syntax, not the API.** If the bundle targets `node20` and uses newer syntax, an older
  Node throws a `SyntaxError` while parsing, before any version check in the bundle runs. The check therefore has to
  run before the bundle loads. Calling `node -p process.versions.node` in the shim would cost a second Node start
  (~66 ms), which is too slow. Better: point the hook at a tiny entry file written in old, plain syntax. It checks
  `process.versions.node` and, if the version is too old, prints the advisory and exits 0. Otherwise it `require`s
  the bundle. Cost: one extra small file read, under 1 ms. (This is a design note, not measured.)

## 4. `claude -p` with a plugin dir, and the `claude plugin` CLI

Claude Code version 2.1.346. Command (run once, 60 s timeout):
`claude -p "say hi" --plugin-dir <empty dummy plugin in $TMPDIR> --max-turns 1`

The dummy plugin was only `.claude-plugin/plugin.json` with name, version and description.

- Result: **exit 1 after 157 ms**. stdout: `Not logged in · Please run /login`. The sandbox also blocked network
  calls to `api.anthropic.com:443` and a telemetry host. This is the expected failure: the sandbox hides the
  sign-in credentials. I did not try any workaround.
- `claude plugin validate <dir>` works offline. On the dummy plugin it warned that `author` was missing. It also
  listed what the plugin directory (the catalog) refuses a submission for: **README.md missing (needs at least 40
  words) and LICENSE missing (or a `license` SPDX id in plugin.json)**, plus a warning that the icon is missing
  (square PNG/JPEG, 512-2048 px, under 2 MB; no SVG or WebP).

`claude plugin --help`, summarised: the subcommands are `configure`, `details <name>` (lists a plugin's parts and
**its projected token cost**), `disable`, `enable`, `eval`, `init|new` (scaffolds into the user skills dir),
`install`, `list`, `marketplace`, `prune`, `restore-set-aside`, `tag` (makes a `{name}--v{version}` git tag after
checking that plugin.json and the marketplace entry agree), `test` (a mod's tests), `uninstall`, `update`,
`validate`.

`claude plugin eval --help`, summarised:
- It runs eval cases against a plugin. A case is `<eval dir>/**/case.yaml`, or a `prompt.md` with graders in
  `graders/*.md`. The eval dir defaults to `evals/`, and the manifest's `experimental.evals` can change it.
- By default it also runs every case without the plugin (`--ablation with-without`) and reports the score
  difference.
- Each run is a full `claude` child process using your own credentials. Default is 3 runs per case; set it with
  `--runs` or `case.runs`. `-j` runs 1-8 at once.
- LLM graders use haiku by default (`--judge-model`). `--max-cost-usd` sets a hard spending limit (exit 2 when hit).
  `--threshold` makes it exit 1 if any case scores below the threshold (default 1.0).
- `--trust-plugin` skips the first-run trust prompt, for CI. Scaffold scripts run only with `--scaffold`. Gated
  tools need `--allow-tools`.
- MCP servers are replaced by recorded mocks by default. Real servers start only with `--allow-real-servers` or
  `--mocks off`.
- Output: `aggregate-result.json`, `--json` for the full detail, and an HTML report, which is published to claude.ai
  by default (`--no-publish` keeps it local).
- `eval init` creates a suite through an interview. `--bare <name>` creates a blank single-case template.

## Checklist items (for the owner, outside the sandbox)

- Rerun the latency benchmark on your normal setup (signed in, no sandbox, usual CPU governor). The harness was
  throwaway and lived in `$TMPDIR`; recreating it from §1 takes a few minutes. That tells us whether plain Node gets under p95 80 ms
  without a snapshot.
- Check whether hook processes inherit `NODE_DISABLE_COMPILE_CACHE=1` from Claude Code. A one-line hook that writes
  `env | grep NODE_` to a file is enough.
- The `claude plugin eval` workflow: author one case and run it, to see its cost and how much the
  with/without-plugin comparison is worth.
- The first `claude -p --plugin-dir .` scenario run, signed in.
- Token overhead per source on a scripted step (skills, CLAUDE.md, hook output); `claude plugin details` reports
  part of it.
- Decide the Node floor: keep ≥ 20 (now end of life) or raise it to ≥ 22 (which also gets the compile-cache API).
- Decide whether a startup snapshot built on the user's machine is worth the complexity: building and rebuilding it
  per Node binary, 6 MB on disk, and the abort (exit 134) when the blob doesn't match.
