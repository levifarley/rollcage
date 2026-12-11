#!/bin/sh
# S0.8 scripted routine step, timed. Copies routine-fixture/ to a fresh temp folder, runs one
# non-interactive Claude Code turn on TASK.md, then checks the gates: tests pass and tests
# unchanged. Appends one JSON line to spikes/S0.8/routine-results.jsonl.
#   sh spikes/S0.8/time-routine.sh claude     (your normal backend: the baseline)
#   sh spikes/S0.8/time-routine.sh local      (sources spikes/S0.8/local.env)
# Run from the repo root. Writes only the temp folder and spikes/S0.8/.
set -eu
[ -f brand.json ] || { echo "run from the repo root" >&2; exit 1; }
LABEL=${1:-claude}
REPO=$(pwd)
if [ "$LABEL" = local ]; then set -a; . spikes/S0.8/local.env; set +a; fi
S02_CAPTURE_DIR="$REPO/spikes/S0.8/captures-routine-$LABEL"
export S02_CAPTURE_DIR
WORK=$(mktemp -d "${TMPDIR:-/tmp}/s08-routine-XXXXXX")
cp -R spikes/S0.8/routine-fixture/. "$WORK/"
BEFORE=$(cat "$WORK/test/slugify.test.mjs" | cksum)
TASK=$(cat "$WORK/TASK.md")
START=$(date +%s)
set +e
(
  cd "$WORK" && claude -p "$TASK" --output-format json --permission-mode acceptEdits \
    --allowedTools "Bash(node --test*)" "Edit" "Read" \
    --plugin-dir "$REPO/spikes/S0.2/capture-plugin"
) > "$WORK/claude-output.json" 2> "$WORK/claude-stderr.txt"
CODE=$?
set -e
END=$(date +%s)
if (cd "$WORK" && node --test > /dev/null 2>&1); then TESTS=pass; else TESTS=fail; fi
AFTER=$(cat "$WORK/test/slugify.test.mjs" | cksum)
if [ "$BEFORE" = "$AFTER" ]; then UNCHANGED=yes; else UNCHANGED=no; fi
node spikes/S0.8/record-routine.mjs "$LABEL" "$WORK" "$CODE" "$((END - START))" "$TESTS" "$UNCHANGED"
echo "work folder kept for inspection: $WORK  (delete with: rm -rf \"$WORK\")"
