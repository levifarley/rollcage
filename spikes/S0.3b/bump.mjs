#!/usr/bin/env node
// Bumps the revision marker R<n> in the s03b-reload skill, agent and output style, and makes a
// new dev engine build with the same label, so one look shows which parts reloaded.
// Writes only inside spikes/S0.3b/. Usage: node spikes/S0.3b/bump.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const dir = dirname(fileURLToPath(import.meta.url));
const files = ['reload-plugin/skills/reload-probe/SKILL.md', 'reload-plugin/agents/reload-agent.md', 'reload-plugin/output-styles/reload-style.md'].map((f) => join(dir, f));
const cur = Number(readFileSync(files[0], 'utf8').match(/R(\d+)/)[1]);
const next = cur + 1;
for (const f of files) writeFileSync(f, readFileSync(f, 'utf8').replace(/R\d+/g, `R${next}`));
execFileSync(process.execPath, [join(dir, 'make-builds.mjs'), 'build', 'dev', `R${next}`], { stdio: 'inherit' });
console.log(`bumped skill/agent/output style R${cur} -> R${next}; dev engine build R${next}`);
