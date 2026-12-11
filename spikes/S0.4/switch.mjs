#!/usr/bin/env node
// The one statusLine command the managed drop-in points at. It runs the test named on the
// first line of spikes/S0.4/active (gradient | glyphs | width | compose | styles | refresh;
// default gradient), so you switch tests with `echo width > spikes/S0.4/active`, no sudo.
// It also saves the latest stdin JSON to spikes/S0.4/captures/statusline-input.json.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { spikeDir, readInput } from './lib.mjs';
const input = await readInput();
let name = 'gradient';
try { name = readFileSync(join(spikeDir, 'active'), 'utf8').split('\n')[0].trim() || name; } catch {}
if (!/^[a-z-]+$/.test(name)) name = 'gradient';
try {
  mkdirSync(join(spikeDir, 'captures'), { recursive: true });
  writeFileSync(join(spikeDir, 'captures', 'statusline-input.json'), JSON.stringify({ at: new Date().toISOString(), active: name, env: { COLUMNS: process.env.COLUMNS ?? null, LINES: process.env.LINES ?? null }, input }, null, 2) + '\n');
} catch {}
const mod = await import(`./${name}.mjs`);
process.stdout.write((await mod.render(input)) + '\n');
