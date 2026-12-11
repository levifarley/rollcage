# S0.5 finding: revert check, stack-neutral scratch copy

**Finding.** The file-level approach works on every stack tried (Node/TS with vitest, Python with stdlib
unittest, a shell-only project). The inputs are the project root, a map {path: before-content}, and the test
command as an opaque shell string. **Use a full copy** of the project into a scratch directory outside the
project, excluding `.git`. Keep timestamps, write the before-content as fresh files, then **set those files'
mtime to the future**. Run the command twice there: a control run with the after-state, which must pass, and
the revert run, which must fail. Only the full copy gave the right result on every stack and never touched the
original tree. The hardlink tree is fast, but tests that append to a tracked file write through to the
original, and the scratch has to be on the same filesystem as the project (`$TMPDIR` is tmpfs here, so
`cp -al` fails with "Invalid cross-device link"). The symlink overlay gives **wrong answers**: Node and
`readlink -f` resolve symlinks to the original files, so the "old" run tests the new source. It also lets
tools write caches into the original. Cost of the full copy: 23k files / 162 MB in 0.4 s (`cp`) or 0.9 s
(`fs.cpSync`), and 103k files / 575 MB in 1.5 s / 3.4 s. Disk use equals the project size. On tmpfs that is
RAM, freed right after the run. Without the mtime bump the check gave **wrong answers 8 times out of 9 on
Python**: when the revert lands in the same second as the edit and the old file is the same size, Python reuses
a `.pyc` compiled from the new source. The mtime bump fixed all 9 runs. The engine never needs to know the
language: what varies by stack is handled by config (`exclude`, an opaque `setup` command) plus two
stack-neutral safety checks (the control run, and a scan for the absolute root path).

## Setup
- Throwaway Node runner (no dependencies), now deleted. Strategies:
  - `full`: `fs.cpSync`, preserveTimestamps, excluding `.git`
  - `fullcp`: `cp -r --preserve=timestamps`
  - `hardlink`: `cp -al`, then each changed file is unlinked and written fresh, never written through the link
  - `overlay`: real directories only along the paths to changed files, every other file or subtree is a
    symlink to the original
  - `hybrid`: full copy, but `node_modules` (and `vendor`) symlinked
- Each run: hash the original tree (path, mtime, content) before and after, build the scratch, apply the
  before-state, run the command with `sh -c` in the scratch, record the exit code.
- Planted change in every stack: `core` changed (`n * 2` → before `n + 2`, same size), `api` unchanged and
  importing `core`, and the test imports `api`. So the old code is reached only through an unchanged file
  (the transitive case).
- Repos, all under `$TMPDIR` (tmpfs, warm page cache, 16 cores):
  - small: a copy of `<repo>` with its node_modules (1.35k files, 76 MB)
  - medium: 2,000 generated `.ts` files + node_modules + 20k vendor files (23.3k files, 162 MB)
  - large: medium + 80k more dependency files (103k files, 575 MB)
  - py: stdlib unittest; pyv: py plus a venv with an editable-install `.pth`
  - sh: a shell-only project whose test script appends to a tracked log file

## Measurements (revert run; scratch prep time, extra disk, test run time)

| Repo | Strategy | Prep | Extra disk | Test run | Old source failed | Original untouched |
|---|---|---|---|---|---|---|
| small (1.35k files) | full (cpSync) | 64-71 ms | 76 MB | 0.6 s | yes | yes |
| small | fullcp (cp) | 46-64 ms | 76 MB | 0.6 s | yes | yes |
| small | hardlink | 15 ms | ~0 (dirs only) | 0.6 s | yes | yes (luck: vitest writes fresh files) |
| small | hybrid (node_modules linked) | 5 ms | 0.4 MB | 0.6 s | yes | **no** (vitest cache written into original node_modules) |
| small | overlay | 1 ms | ~0 | 0.6 s | **no, passed** | **no** |
| medium (23.3k, 162 MB) | full (cpSync) | 820-953 ms | 162 MB | 0.73-0.77 s | yes | yes |
| medium | fullcp (cp) | 387-444 ms | 162 MB | 0.75 s | yes | yes |
| medium | hardlink | 136-138 ms | ~0 | 0.72 s | yes | yes |
| medium | hybrid (node_modules, vendor linked) | 83-86 ms | 7.8 MB | 0.69 s | yes | **no** (new cache files in original) |
| medium | overlay | 1 ms | ~0 | 0.65-0.73 s | **no, passed** | **no** |
| large (103k, 575 MB) | full (cpSync) | 3.4 s | 575 MB | 0.69 s | yes | yes |
| large | fullcp (cp) | 1.5 s | 575 MB | 0.67 s | yes | yes |
| large | hardlink | 0.5 s | ~0 | 0.75 s | yes | yes |
| py | full / hardlink | 2-6 ms | 32 KB / ~0 | 47 ms | yes (with mtime bump) | yes |
| py | overlay | 1 ms | ~0 | 47 ms | yes | **no** (`.pyc` of the old source written into the original `__pycache__`) |
| sh | full | 2 ms | 16 KB | 6 ms | yes | yes |
| sh | hardlink | 6 ms | ~0 | 6 ms | yes | **no** (`>>` to a tracked file wrote through the hardlink) |
| sh | overlay | 1 ms | ~0 | 6 ms | **no, passed** (`readlink -f "$0"`) | **no** |

The extra disk is `du` of the scratch after the original was counted. Hardlinked files count once, and tmpfs
directories show as ~0. All runs were on tmpfs with a warm cache: on a real disk with a cold cache, expect the
copy times to be several times higher. Test run time is the same for every strategy, so the cost is all in the
prep.

## Correctness results
- **Control run (after-state, empty map) passed on every strategy and stack.** The mtime bump does not break
  anything.
- **Full copy, with timestamps kept and the mtime bump: correct on all stacks (Node, Python, shell, editable venv
  excepted, see below), original untouched on every run.**
- **The `.pyc` race without the mtime bump** (reproduced on purpose: `touch core.py`, compile, then the revert at
  once). The old run *passed* in 8 of 9 runs across fullcp, hardlink and full. Python checks a `.pyc` by source
  mtime (whole seconds) plus size, and the revert has the same size and lands in the same second. Setting each
  reverted file's mtime to now + 5 s: 9 of 9 correct. Any build tool that decides "up to date" by mtime (make,
  incremental compilers) has the same problem. A future mtime is newer than any build output, so the file is
  always rebuilt.
- **Hardlink**: right answers, but it writes through on in-place appends or truncation (the shell log). It is
  impossible across filesystems, and `$TMPDIR` is often tmpfs. If the scratch is put inside the project to
  share the filesystem, test runners discover the copied tests (vitest/jest globs). Rejected as the default.
- **Overlay**: wrong answers (Node resolves `api.ts` to its real path, then imports the original `core.ts`;
  shell `readlink -f`). Tools write into the original tree (vitest cache through the linked node_modules,
  Python `__pycache__` through a linked directory). Rejected.
- **Hybrid (dependency folders linked)**: right answers here, but caches inside the linked folder go into the
  original, and anything resolving through the link sees the original. Offer it only as an explicit opt-in
  (`link: [...]`) with a warning, not as a default.
- **Editable install (pyv)**: the full copy gave a **false pass**. The venv's `.pth` holds the original
  absolute `src` path, so the scratch imports the original (new) source. No copy strategy fixes this. A
  stack-neutral detector does: scan the scratch's text files for the absolute project root. It found the
  `.pth` in 4 ms, plus noise (`pyvenv.cfg`, activate scripts, `.pyc`, vitest cache manifests). It takes
  0.15 s on medium and 0.55 s on large with plain `grep -rlF`.
- `cp -a` failed here ("preserving permissions ... Invalid argument": ACLs can't be kept from btrfs to tmpfs).
  Keep only timestamps and mode bits.

## Stack-specific things, and how a stack-neutral design handles them
| What | Seen in | Neutral handling |
|---|---|---|
| Bytecode or build caches checked by mtime + size (`.pyc`, make, incremental compilers) | Python (reproduced) | Always write reverted files fresh and set their mtime to the future (≥ 2 s past both now and the after-file's mtime) |
| Tool caches written inside the tree (vitest `node_modules/.vite`, `.vitest-cache`, `__pycache__`, coverage, snapshots `-u`) | Node, Python | Full copy isolates them, and the scratch is deleted afterwards |
| Absolute paths to the project root (editable installs `.pth`, venv `pyvenv.cfg`/activate, CMakeCache, some lockfiles or tsconfig paths) | Python (reproduced) | Scan the scratch for the root path: warn, listing the files. Config `allowRootRefs` to silence known-harmless hits. Advise a `setup` command that rebuilds them |
| Symlink-to-realpath resolution (Node module resolution, `readlink -f`, Python `__file__` via realpath) | Node, shell (reproduced) | Never symlink project files. Copy them |
| Heavy dependency or build folders (`node_modules`, `.venv`, `target/`, `vendor/`, `build/`) | all | Config `exclude: [...]` plus an opaque `setup` shell string run in the scratch (e.g. `npm ci`, `uv sync`), or opt-in `link: [...]` with a warning |
| Tests that write into tracked files | shell (reproduced) | Full copy; never hardlink |
| Build dirs keyed to an absolute location (CMake, cargo fingerprints → a full rebuild in the new path) | not tested | Same `exclude` + `setup`. Expect a slow first build: report the time, and allow `revertCheck: off` per project |
| Pre-existing failing tests elsewhere in the suite | any | The control run in the scratch must pass first. If it fails, report "check inconclusive", never "test discriminates" |
| A new source file (before = absent): the test fails on import | any | Counts as a fail (RED by a missing symbol is normal TDD). Report the reason only if the command output is shown |

## Open questions
1. Reflink copies (`fs.cpSync` with `mode: COPYFILE_FICLONE`, Linux btrfs/xfs, macOS APFS) would make the full
   copy near-instant and safe, but only when the scratch is on the project's filesystem. `$TMPDIR` is tmpfs
   here, so it is untested. Should the scratch go under a per-user cache dir on the same disk (e.g.
   `~/.cache/<plugin>/scratch`) when reflink works there, with `$TMPDIR` as the fallback?
2. Size limit: what project size makes the check opt-in or warn (e.g. > 1 GB or > 200k files after
   excludes)? The default exclude list (`.git` only, or also gitignored files?) is undecided. Copying only
   git-tracked files plus a `setup` command is cleaner but needs git and a setup step.
3. Is the root-path scan a warning or a blocker? It is noisy (activate scripts, `.pyc`, caches). Maybe scan
   only `.pth`, `*.cfg`, `*.json`, `*.toml` and lockfiles, or only outside excluded dirs.
4. Test-command scope: the opaque command runs the whole suite, which is slow on big projects and blamed on
   unrelated failures. Should there be an optional template like `npm test -- {tests}` (still opaque, only
   placeholder substitution)?
5. Before-content source: captured by the edit hook, or read from git (`HEAD`/index)? Binary files need bytes
   (base64) in the map. Deleted-in-after files must be re-created.
6. Windows: `cp` isn't there. `fs.cpSync` works but was 2x slower than `cp` here. Symlink and hardlink
   behaviour were not tested.
7. Inside the Claude Code sandbox, the tree showed placeholder entries (e.g. an empty `.claude/` with
   `.cc-writes`) that a copy picks up. Do hooks run inside or outside the sandbox, and should the copy skip
   such placeholders?
8. Not tested: PHP/pytest, compiled stacks (Rust, Go, Java, C/C++), cold-cache copies on a real disk.
