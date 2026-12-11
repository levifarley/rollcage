#!/bin/sh
# Renders the S0.4 statusLine drop-ins into spikes/S0.4/out/ (gitignored; holds this checkout's
# absolute path). Run from the repo root. Writes nothing outside out/.
# 45-s04-statusline.json        event-driven refresh only
# 45-s04-statusline-1s.json     same + refreshInterval 1 (shimmer / timer test)
# Only needed where managed settings set allowManagedHooksOnly (it narrows statusLine to
# managed settings); elsewhere use the --settings form in the checklist instead.
set -eu
[ -f brand.json ] || { echo "run from the repo root" >&2; exit 1; }
REPO=$(pwd)
mkdir -p spikes/S0.4/out
printf '{\n  "statusLine": { "type": "command", "command": "node %s/spikes/S0.4/switch.mjs" }\n}\n' "$REPO" > spikes/S0.4/out/45-s04-statusline.json
printf '{\n  "statusLine": { "type": "command", "command": "node %s/spikes/S0.4/switch.mjs", "refreshInterval": 1 }\n}\n' "$REPO" > spikes/S0.4/out/45-s04-statusline-1s.json
for f in spikes/S0.4/out/*.json; do node -e 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"))' "$f" && echo "rendered $f"; done
