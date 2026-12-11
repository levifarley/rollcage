#!/bin/sh
# Renders the managed-settings drop-ins for S0.2 into spikes/S0.2/out/ (gitignored: they hold
# this machine's absolute repo path). Run from the repo root. Writes nothing outside out/.
# Needed only on machines whose managed settings set allowManagedHooksOnly (then --plugin-dir
# hooks may not run, and only managed force-enabled plugins' hooks do).
set -eu
[ -f brand.json ] || { echo "run from the repo root" >&2; exit 1; }
REPO=$(pwd)
mkdir -p spikes/S0.2/out
cat > spikes/S0.2/out/40-s02-capture.json <<JSON
{
  "extraKnownMarketplaces": {
    "s02-spikes": { "source": { "source": "directory", "path": "$REPO/spikes/S0.2" } }
  },
  "enabledPlugins": { "s02-capture@s02-spikes": true }
}
JSON
cat > spikes/S0.2/out/41-s02-names.json <<JSON
{
  "extraKnownMarketplaces": {
    "s02-spikes": { "source": { "source": "directory", "path": "$REPO/spikes/S0.2" } }
  },
  "enabledPlugins": { "s02-names@s02-spikes": true }
}
JSON
for f in spikes/S0.2/out/*.json; do node -e 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"))' "$f" && echo "rendered $f"; done
