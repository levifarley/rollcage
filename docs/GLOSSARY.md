# Glossary

Plain words for the terms in the design. One line each; a new term gets its line in the same step (D143).

| Term | Means |
|---|---|
| ADR | A short record of one big design decision: the situation, the choice and what follows from it (`docs/adr/`). |
| Adoption mode | How Rollcage starts in a project that already has code: it audits what's there before planning anything new. |
| Advisory mode | Rollcage running without Node: its advice still loads, but nothing is enforced, and it says so. |
| After commit | A line on a finished step listing what the human still has to do after committing, such as pushing. |
| Approval | A human saying yes to a plan, only by accepting plan mode, answering a dialog or typing `/approve`. |
| Batch | Several approved steps that run one after another under a single approval. |
| Blast radius | The code outside a step's own files that a change could break. |
| Checkpoint | A saved stopping point, so work can resume after a usage limit or a crash. |
| Contract | The agreed shape of a file or message one part hands another, with a version number (DESIGN §3.8). |
| Covers | A step's line naming the requirements (`R1`) and edge cases (`E1`) it handles. |
| D-number | The id of one recorded decision (`D42`); its current rule is one line in DECISIONS.md. |
| Design-ready | The check that the whole design is finished before the build steps are approved. |
| Discriminating test | A test that fails on the old code, so it proves the change did something. |
| Doctor | The command that checks your setup and says what to fix. |
| Done when | A step's checklist; the step is finished only when every item is shown true. |
| Edge case (`E<n>`) | An unusual situation with its behaviour decided in advance. |
| Engine | The one bundled program that runs every hook and the statusline. |
| Extension | An add-on that gives Rollcage new checks or test tools. |
| Floor | The strictest part of a gate: no profile turns it off, only a named human override. |
| Gate | A check that runs when Claude acts and allows it, warns, asks you or blocks it, with a reason and the next step. |
| Hook | A small program Claude Code runs at fixed moments (before a tool runs, at session start…); gates live in hooks. |
| Incident mode | The only way to work on a production machine: a human starts it with a reason, and tests never run there. |
| Init | Setting Rollcage up in one project (writes `.rollcage/` and your local settings). |
| Interview | The rounds of questions that settle a design before anything is built. |
| Journey (`J<n>`) | One path a user takes through Rollcage, such as installing it or running a step, walked step by step in JOURNEYS.md. |
| Lane | A separate Claude Code session doing one step in its own copy of the repo, so steps can run side by side. |
| Lane session | The separate Claude Code session that runs one lane, started by Rollcage in a worktree you create. |
| Ledger | The running record of tokens used, split by where they went. |
| Lens | One angle the reviewer checks a change from, such as security or error handling. |
| Local lane | A lane that runs on a model on your own machine instead of Claude. |
| Mod | Optional code inside Claude Code's interface that only changes what you see; it never decides or blocks. |
| MVP | Minimum viable product: the smallest version that does the whole job; here it's still secure and built to full standards. |
| Overnight queue | Approved routine steps that run on a local model while the machine is idle. |
| Park | Set a step aside as blocked (`[!]`) so a batch can go on with the next one. |
| Part | One piece of Rollcage with its own job, listed in DESIGN §3.0. |
| Pause | Turning Rollcage's checks off for a while in one project; the safety floors stay on. |
| Plan mode | Claude Code's mode where Claude can only read and plan, not change files. |
| Planning miss | A question or blocker during the build that the plan should have answered. |
| Postmortem | A look back after something went wrong: what happened, why, what changes. |
| Practice candidate | A lesson from building Rollcage that might become a default for everyone (`docs/PRACTICES.md`). |
| Pre-edit copy | A copy Rollcage saves of a file before Claude changes it, so it can show the diff without git. |
| Pre-mortem | Before building, imagining it shipped and failed and asking why, then guarding against each cause. |
| Profile | How strict the gates are: `coach` warns, `guided` asks, `strict` blocks. |
| Requirement (`R<n>`) | Something a user must be able to do, taken from a journey. |
| Retro | The look back at the end of a sprint: what worked, what to change. |
| Revert check | Running the new tests against the code from before the change; they must fail there. |
| Setup | The one-time questions per user (experience level, explanation style). |
| Spike | A small throwaway experiment that tests a risky assumption before real building. |
| Sprint | A group of steps with one goal. |
| Statusline | The line at the bottom of Claude Code showing Rollcage's state, tests and usage. |
| Step | One small, planned, testable piece of work with a Done when list. |
| Step-end sweep | At the end of a step, checking every file changed outside Claude's edit tools as if it had been edited. |
| Subagent | A helper Claude session started by the main one to do a task in the background. |
| Usage limit | The amount of Claude your plan allows in a five-hour window and in a week. |
| Usage snapshot | A small file where the statusline saves your plan-limit numbers so the checks can read them. |
| Worktree | A second checkout of the same repo in its own folder, so a lane can work without touching yours. |
