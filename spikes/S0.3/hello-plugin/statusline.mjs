#!/usr/bin/env node
// S0.3 hello statusline: prints one line and writes a marker so a run is provable after the fact.
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const markers = join(resolve(here, '..'), 'markers');
let input = {};
try { input = JSON.parse(readFileSync(0, 'utf8')); } catch {}
mkdirSync(markers, { recursive: true });
writeFileSync(join(markers, 'statusline-last.json'), JSON.stringify({ at: new Date().toISOString(), version: input.version ?? null, keys: Object.keys(input) }, null, 2) + '\n');
process.stdout.write(`\x1b[38;2;52;211;153ms03 managed statusline ok\x1b[0m · v${input.version ?? '?'} · ${new Date().toTimeString().slice(0, 8)}\n`);
