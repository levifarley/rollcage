# ADR 0015: The name is Rollcage

- Status: Accepted (D69)
- Date: 2026-12-10
- Amends: D15 (name and artwork); applies ADR 0008 (rename-ready brand)

## Context
The project was first called "ClaudeMod". Anthropic's trademark guidelines allow its marks only "as specifically
permitted" and in approved materials, and the Agent SDK branding rules say a product must not appear to be Claude
Code or any Anthropic product. A name built on "Claude", plus an asterisk glyph close to Claude's own, risks both.
No code existed yet, so the rename cost only a docs sweep.

## Decision
The name is **Rollcage** (`rollcage`, `/rollcage:*`, `.rollcage/`, `[rollcage]`): the safety structure that lets
a driver push hard without getting hurt. It fits the owner's garage theme (sibling to jackstand) and reads as
"guardrails" to people who don't know cars. Before choosing, candidate names were checked against existing Claude
Code plugins (Crew Chief, Scrutineer and Torque were taken). The asterisk glyph is dropped; a new one is designed
with the hero SVG. Rollcage is not published on npm. The README describes it as "a plugin for Claude Code",
"unofficial and not affiliated with Anthropic".

## Consequences
Every doc, ADR and private note was renamed; the old name remains only here and in the NOTES.md entry.
`legacyNames` stays empty because nothing was ever shipped under the old name. A name check against trademarks and
existing plugins becomes practice P17.

*Amended 2026-12-11 (D109):* no glyph is chosen after all; the gradient `[rollcage]` tag is the only mark.
