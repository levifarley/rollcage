---
name: continue
description: Resume work on this repo after /clear. Switches to plan mode first on every item, recaps the next PLAN.md item, and asks the opener question. Use when the user types /continue or "continue plan".
---
# Continue

The session rules are in CLAUDE.md "How we work" (always loaded, D128). This skill only says the order; it never
restates a rule, so there is one copy to keep right.

1. If the live mode isn't plan, call EnterPlanMode before any other tool, whatever the item is (D129). If the user
   declines, say "Switch with Shift+Tab" and stop.
2. Read docs/PLAN.md. The current item is the first one marked [~], else the first [ ] in order.
3. Read what the item needs: the newest plan file for this item if one exists, the newest NOTES.md entry,
   docs/DECISIONS.md for the decisions it names (a DESIGN.md §2 row only for the reasoning), and only the DESIGN.md
   sections the item names.
4. Recap (Open group), then the opener (Open group). In the same call, if the previous `[x]` step has an
   `After commit:` line not yet marked done, ask whether it happened (D118); record the answer on that line, or
   note it as carried. Never reopen the step.
5. Then work by the Ask, Plan, Build and End groups.
