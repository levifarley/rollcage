# S0.4 results: statusline rendering (Claude fills in during the guided run (spikes/guided/GUIDED-RUN.md); line IDs are the old checklist IDs with their G-ids alongside)

Claude Code version: · Date: · Statusline set via: managed drop-in / `--settings`
Screenshots: spikes/S0.4/screens/<terminal>-<theme>-<test>.png

## Per terminal and theme
| terminal | theme | C1 24-bit gradient smooth? 256/16 rungs ok? | C2 glyphs broken (which groups)? | C3 truncation 40/80/120 (who cut, ellipsis?) | C5 message style readable? |
|---|---|---|---|---|---|
| | dark | | | | |
| | light | | | | |

## C4 Compose (D37)
| fake-mode | what showed | stale/failed note correct? | statusline delayed? |
|---|---|---|---|
| ok | | | |
| slow (3 s) | | | |
| error | | | |
| multiline | | | |
- compose-mode append / below / above preferred:
- hide (`branch later`) hid the chips: yes / no

## C6 Refresh (D48, D109)
- idle, no refreshInterval: refreshed? (refresh.log gaps)
- background task finished while idle: refreshed? yes / no
- refreshInterval 1: shimmer visible / smooth enough for D109?
- other triggers seen (mode change, new message):

## C7 Statusline stdin
- `version` field present: · value:

## Fallback ladder confirmed (24-bit -> 256 -> 16 -> plain):
