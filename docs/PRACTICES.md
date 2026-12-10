# Practices

Lessons from building ClaudeMod that may become ClaudeMod standards (D46, DESIGN.md §11.1).
A candidate is promoted only at a sprint retro, with the owner's approval. **Universal** practices can become
defaults; **personal** ones become config or setup answers.

| # | Practice | Source | Scope | Status | Where it would land |
|---|---|---|---|---|---|
| P1 | **Show, don't describe** for visual or taste decisions: a runnable mockup before sign-off | Gates walkthrough, 2026-12-10: colour hex codes in chat couldn't answer "is it readable?"; a preview script could | universal | candidate | plan skill, design-interview flow |
| P2 | **Draft the whole change before writing it**: full draft + where each part goes, one approval, then one write pass | Gates walkthrough, 2026-12-10: two style corrections cost nothing because nothing was written yet | universal | candidate | core rules, plan-mode gate wording |
| P3 | **Interview in rounds of ≤ 4 questions, recommended option first**; read free-text answers literally and ask when an answer conflicts with a recorded decision | Gates walkthrough, 2026-12-10: sandbox floor vs D40 surfaced as a follow-up instead of a guess | universal | candidate | `/claudemod:plan` skill |
| P4 | **Check name collisions before renaming** a command, key or concept | Gates walkthrough, 2026-12-10: `:update` would have clashed with plugin updates | universal | candidate | core rules |
| P5 | **Same session ending every time**: what changed, a ready-to-paste commit message block whenever the human is told to commit, then "/clear now, next is X" | Design interview, 2026-12-09/10; owner asked 2026-12-10 for the commit block every time | universal | candidate | report gate shape (D26 commit block, D32 /clear) |
| P6 | **Show background results where the user already looks, once**: live if possible, otherwise at their next action, then gone; never lost | 2026-12-10: a terminal job monitor printed a background failure at the next shell command, then cleared it | universal | candidate | D48 (already adopted in the design); core rules for any tool ClaudeMod users build |
| P7 | **Keep the plan's checkboxes live**: `[~]` when a step starts, `[x]` the moment it is verified, so the owner can follow along in PLAN.md | Owner request, 2026-12-10 | universal | promoted directly by the owner (D51) | `plan-checkbox` floor |
| P8 | **End every project with a postmortem** that includes what the tooling cost | Owner request, 2026-12-10 | universal | promoted directly by the owner (D49, D50) | `postmortem` floor, `/claudemod:postmortem` |
| P9 | **Pause for feedback between interview rounds**: ask in plain text before the next round | Owner request, 2026-12-10 (adoption audit interview) | universal | promoted directly by the owner (D52) | `/claudemod:plan` skill |
| P10 | **All planning first, then development**: no interview rounds mid-build; park non-blocking questions for the retro | Owner request, 2026-12-10 | universal | promoted directly by the owner (D54) | plan approval check, step skill |
| P11 | **Check customizations against the standards**: a change to the tooling that weakens a core standard is named and explicitly approved; floors can't be weakened | Owner request, 2026-12-10 (engineering standards interview) | universal | promoted directly by the owner (D57) | promote flow, ADR 0014 |
| P12 | **Ask where the tool will really run**: production servers, CI, shared machines, not just the dev laptop | Engineering standards interview, 2026-12-10: the owner hadn't considered ClaudeMod on a prod server | universal | candidate | `/claudemod:plan` first round, adoption checklist |
| P13 | **Say what a process costs and why before it starts**: rounds, time, tokens and what it's for; let the person size it and exit early | Owner request, 2026-12-10: the planning interview shouldn't come as a surprise | universal | promoted directly by the owner (D67) | `/claudemod:plan` preview, setup tour |
| P14 | **Capture tangents without derailing**: park a new idea in one line, keep working, review it at the retro | Engineering standards interview, 2026-12-10: good ideas arrived mid-round | universal | promoted directly by the owner (D68) | `/claudemod:park`, retro skill |
