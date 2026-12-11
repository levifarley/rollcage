#!/bin/sh
# Starts an interactive Claude Code session against the local endpoint in spikes/S0.8/local.env,
# with the S0.2 capture plugin writing to spikes/S0.8/captures/. Run from the repo root.
# Extra args pass through to claude. Set S08_NO_PLUGIN_DIR=1 when the capture plugin is
# already force-enabled by the S0.2 managed drop-in (then only the capture dir changes).
set -eu
[ -f brand.json ] || { echo "run from the repo root" >&2; exit 1; }
[ -f spikes/S0.8/local.env ] || { echo "copy spikes/S0.8/local.env.example to spikes/S0.8/local.env first" >&2; exit 1; }
set -a; . spikes/S0.8/local.env; set +a
S02_CAPTURE_DIR="$(pwd)/spikes/S0.8/captures"
export S02_CAPTURE_DIR
if [ "${S08_NO_PLUGIN_DIR:-0}" = 1 ]; then exec claude "$@"; fi
exec claude --plugin-dir spikes/S0.2/capture-plugin "$@"
