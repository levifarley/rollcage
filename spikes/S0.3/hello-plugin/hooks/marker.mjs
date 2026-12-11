#!/usr/bin/env node
// Writes one marker file per hook run into spikes/S0.3/markers/ (resolved from this file).
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const markers = join(resolve(here, '..', '..'), 'markers');
const [who = 'unknown', event = 'unknown'] = process.argv.slice(2);
let input = {};
try { input = JSON.parse(readFileSync(0, 'utf8')); } catch {}
mkdirSync(markers, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
writeFileSync(join(markers, `${who}-${event}-${stamp}.json`), JSON.stringify({
  who, event, at: new Date().toISOString(), permission_mode: input.permission_mode ?? null,
  source: input.source ?? null, pluginRoot: process.env.CLAUDE_PLUGIN_ROOT ?? null,
}, null, 2) + '\n');
