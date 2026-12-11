---
name: continue
description: Resume work on this repo after /clear. Recaps the next PLAN.md item, switches to plan mode when the item is planning, and asks the opener question. Use when the user types /continue or "continue plan".
---
# Continue

1. Read docs/PLAN.md. The current item is the first one marked [~], else the first [ ] in order.
2. If the item is planning (a Pre-S0 item, the step breakdown, any interview or design item) and the session is not
   in plan mode, call EnterPlanMode before anything else. If the user declines, say "This is planning: switch with
   Shift+Tab" and stop.
3. Read what the item needs: the newest plan file for this item if one exists, the newest NOTES.md entry,
   docs/DECISIONS.md for the decisions it names (a DESIGN.md §2 row only for the reasoning), and only the DESIGN.md
   sections the item names.
   Then open the memory files themselves, whole: an index line is only a pointer, the file holds the rule. Always:
   every file about how a session opens, asks questions and ends (opener, question rules, step-end report, commit
   message, plan checkboxes). For a planning item add the planning ones (plan mode, interview rounds, plan file,
   approvals); for a spike or build item, the build ones (subagents, cleanup, approvals). Unsure whether one
   applies → open it.
4. Recap in a few lines (D83): the item, what is already settled, what is open, the expected rounds or the step's
   Done when.
5. Ask the opener with AskUserQuestion (D97, D107, D110): "[rollcage] Before we start: are there any other changes or considerations
   to handle before or after this task? Type them in Other, starting with before: or after:." Options: Continue ·
   Exit. Text without a prefix: ask once which it is.
   If the previous `[x]` step has an `After commit:` line not yet marked done, ask in the same call whether it
   happened (D118); record the answer on that line, or note it as carried. Never reopen the step.
6. Then work as CLAUDE.md says: interview rounds end with "Feedback or side notes?"; the plan file holds the final
   text; mark PLAN.md [~] when work starts and [x] when verified, before the commit block (D118).
7. Every question asked starts with "[rollcage] " (D110). A visual mockup goes to a private link pasted in the chat
   text, never a command for the owner to run (P42).
