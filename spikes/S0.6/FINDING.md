# S0.6 — Worktree lanes without agent git: finding (partial)

**Finding.** In this sandboxed setup (git denied to Claude, sandbox placeholders in `.git/`), Claude Code's own
`isolation: "worktree"` for a subagent fails halfway. It creates the worktree, then refuses to run the agent there:
"the protected checkout has git metadata that could not be resolved, so its git identity could not be verified".
The likely cause is a sandbox placeholder at `.git/config.lock`, a character device standing in for `/dev/null`. The
worktree is left behind and has to be cleaned up with git, which only the human can run. So lanes can't assume the
harness worktree works in a locked-down sandbox. The plugin must detect a failed isolation and fall back to a
serial lane in the main checkout, with a clear notice. The human-run integrate flow below still stands. The live
run (an agent working inside a worktree) moves to the owner checklist, in a session without the sandbox.

Written by the main session from read-only observation; the spike agent never started (launch refused).

## Observed (2026-12-11, Claude Code 2.1.346)
1. The worktree is created at `<repo>/.claude/worktrees/agent-<id>/`, on a new branch `worktree-agent-<id>`,
   registered in `.git/worktrees/agent-<id>/` with a `locked` file ("claude agent agent-<id> (pid …)").
2. It is based on the last **commit**, not on the main checkout's working tree: an uncommitted PLAN.md edit is
   missing from it.
3. Ignored and untracked files are absent: no `node_modules/` (tests can't run until the human installs), no
   `spikes/`. `.claude/settings.local.json` and `.claude/skills/` are copied in.
4. Then isolation is refused, and the agent never starts. The worktree, its branch and its lock stay behind.
5. The folder `.claude/worktrees/` is not gitignored: a `git add -A` in the main checkout would pick up the
   leftover worktree as an embedded repository.
6. Cleanup (the owner, 2026-12-11): `git worktree remove -f -f` worked and `git branch -D` deleted the branch, but git
   printed "could not lock config file .git/config". While any sandboxed command runs, the sandbox keeps an empty
   read-only placeholder at `.git/config.lock`, so every git config write fails, the human's included. This is the
   likely cause of the isolation refusal too. A lane or integrate flow must not run git config writes while
   sandboxed agents are working, or must say why they failed.

## Integrate flow (human-run, sketched)
From the main checkout, after a lane finishes:
```
git -C .claude/worktrees/agent-<id> status --short        # what changed
git -C .claude/worktrees/agent-<id> add -A
git -C .claude/worktrees/agent-<id> commit -m "<lane message>"
git merge --no-ff worktree-agent-<id>                     # or: git cherry-pick <sha>
npm test                                                  # the step's checks, in the main checkout
git worktree remove .claude/worktrees/agent-<id>         # a locked worktree needs -f -f
git branch -d worktree-agent-<id>
```
Observed: Claude Code locks the worktrees it creates. The owner's plain `git worktree remove --force` left the
leftover in place, apparently because a locked worktree needs the force given twice.
To bring the work over without commits: `git -C <worktree> diff HEAD > lane.patch && git apply lane.patch`, then
remove the worktree with `--force`. What the plugin's integrate command shows first: the list of changed files, the
diff stat, the lane's test result, and whether the lane's base commit is still HEAD (if not, a merge is needed).

## Consequences for the design
- A lane whose isolation fails must be detected and fall back to serial, never silently run in the main checkout.
- `.claude/worktrees/` belongs in the init footprint's ignore list (D124), or the docs must say so.
- Lanes need dependencies installed in each worktree (copy or link `node_modules`; see S0.5 hardlinks).

## Open (owner checklist)
- The same launch from a session without the sandbox: does isolation work there, can the agent write in the
  worktree, can it run tests, and can it write outside the worktree?
- Clean up the leftover worktree (commands in the checklist).
