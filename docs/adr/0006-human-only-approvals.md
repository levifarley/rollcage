# ADR 0006: Approvals come only from things the model cannot produce

- Status: Accepted (D10, D19, D34); D27 and D89 reversed by D119
- Date: 2026-12-09
- Amended by: D140 (2026-12-11): typed `/approve` only, timed-out or unanswered dialogs never approve, plan hash at approval, one approval may cover a batch of steps for unattended runs

## Context
An approval gate is worthless if the agent can approve itself. The owner also wants to approve conversationally, the way people do in chat.

## Decision
Approval sources: ExitPlanMode acceptance, the approval word in the user's own prompt (first word or alone on a line, not in pasted content), answers in question dialogs, and conversational approval with two keys (the UserPromptSubmit hook detects approval language with a negation guard and opens a window for that turn only; Claude must echo exactly what it read as approved, quoting the user). Human-only actions are slash commands with model invocation disabled.

## Consequences
Approvals are recorded with a plan hash and covered steps; scope changes need a new approval. The phrase list and negation rules need a thorough test set.

## Amendment (2026-12-10, D89)
The conversational route is specified in DESIGN §5.3.1: a fixed English phrase list with strong phrases (count
anywhere) and weak words (only in a short reply), negators scoped to their clause, and three outcomes: approve,
unsure (Claude asks one question, whose answer is the approval) and none. With nothing pending, no window opens.
The Stop hook records the approval only after checking Claude's echo: the quote must be in the prompt and every
named step must exist. Adding phrases through config counts as weakening (D57); removing them is free. The test
set is `docs/APPROVAL-CASES.md`.

## Amendment (2026-12-11, D119): commands only
The approval word (D27) and the conversational route (D89, including §5.3.1 and `docs/APPROVAL-CASES.md`) are
removed. Approval has three routes, none of which reads the user's wording: ExitPlanMode acceptance, answers in
question dialogs, and the human-only `/approve` command (optionally with step ids). Every pending approval is
raised as a dialog, so the user never needs to know the command. Why: matching free text needed a phrase list,
negation rules and a large test set, and could still misread a message; UI events and commands can't be misread.
The engine and its tests shrink accordingly.
