#!/bin/sh
# Renders managed-settings.example.json with this checkout's path into spikes/S0.3/out/
# (gitignored). Run from the repo root. Writes nothing outside out/. Review the output, then
# place it with the sudo command in spikes/OWNER-CHECKLIST.md (sitting B).
set -eu
[ -f brand.json ] || { echo "run from the repo root" >&2; exit 1; }
mkdir -p spikes/S0.3/out
sed "s|__REPO__|$(pwd)|g" spikes/S0.3/managed-settings.example.json > spikes/S0.3/out/50-s03-hello.json
node -e 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"))' spikes/S0.3/out/50-s03-hello.json
echo "rendered spikes/S0.3/out/50-s03-hello.json"; cat spikes/S0.3/out/50-s03-hello.json
