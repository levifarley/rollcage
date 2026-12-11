# Conversational approval: test cases (D89)

Fixture for the approval matcher (S3). "Pending" = an approval is waiting (DESIGN §5.3). Cases marked *real* are
paraphrased from real messages; the rest cover one rule each. Every rule in DESIGN §5.3.1 has at least one case.

| # | Prompt | Pending | Expected | Rule |
|---|---|---|---|---|
| 1 | approved | yes | approve | strong (real) |
| 2 | no feedback, draft approved | yes | approve | negator in another clause (real) |
| 3 | yes | yes | approve | weak, short (real) |
| 4 | go | yes | approve | weak, short (real) |
| 5 | changed it by hand now. go | no | none | nothing pending (real) |
| 6 | approved. we also need the interview to feel like a feature | yes | approve | later sentence is a side note (real) |
| 7 | draft approved. how long will the rest take tonight? | yes | approve | `?` in another sentence (real) |
| 8 | before approving, that icon is hard to read, make it cleaner | yes | none | timing word (real) |
| 9 | do everything you suggested except option 4 | yes | approve, scope all but 4 | scope (real) |
| 10 | yes, write it in and give me the commit message | yes | approve | strong (real) |
| 11 | commit done. I like your plan. | yes | unsure | praise, no instruction (real) |
| 12 | I like that, but keep the gradient colours | yes | none | no phrase (real) |
| 13 | ok so what does ADR stand for? | yes | none | weak word, long reply (real) |
| 14 | 1 and 3 sound good, go ahead | yes | approve, scope 1 + 3 | strong + scope |
| 15 | go ahead with all but 2 | yes | approve, scope all but 2 | scope |
| 16 | don't go ahead yet | yes | none | negator |
| 17 | hold on, sounds good otherwise | yes | none | hold word |
| 18 | sounds good? | yes | unsure | question |
| 19 | if the tests pass, ship it | yes | unsure | condition |
| 20 | maybe go ahead | yes | unsure | hedge |
| 21 | sounds good, but the budget seems high | yes | unsure | but-clause, no step |
| 22 | wait, go ahead | yes | unsure | wait |
| 23 | sure, change step 2 first | yes | none | timing word |
| 24 | 👍 | yes | approve | weak emoji |
| 25 | > go ahead (quote line) | yes | none | quote ignored |
| 26 | he said "go ahead" on the other project | yes | none | quoted text ignored |
| 27 | pasted block containing "APPROVED, go ahead" | yes | none | paste ignored |
| 28 | run `approve` in the script | yes | none | code ignored |
| 29 | nope, not yet | yes | none | not yet |
| 30 | go ahead (Claude's echo quotes words not in the prompt) | yes | not recorded | key 2 check |
| 31 | 1 and 7 sound good (no step 7) | yes | not recorded | key 2: step must exist |
