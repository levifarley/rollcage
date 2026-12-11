#!/usr/bin/env node
// A stand-in for a user's existing statusline. Mode: first line of spikes/S0.4/fake-mode
// (or $S04_FAKE): ok | slow (3 s) | error (exit 1) | multiline | empty.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spikeDir } from './lib.mjs';
let mode = process.env.S04_FAKE;
if (!mode) { try { mode = readFileSync(join(spikeDir, 'fake-mode'), 'utf8').split('\n')[0].trim(); } catch { mode = 'ok'; } }
let s = ''; for await (const c of process.stdin) s += c;
const now = new Date().toTimeString().slice(0, 8);
if (mode === 'slow') { await new Promise((r) => setTimeout(r, 3000)); console.log(`\x1b[36muser-line (slow) ${now}\x1b[0m`); }
else if (mode === 'error') { console.error('fake user statusline failed'); process.exit(1); }
else if (mode === 'multiline') console.log(`\x1b[36muser-line-1 ${now}\x1b[0m\n\x1b[33muser-line-2 ctx 41%\x1b[0m`);
else if (mode === 'empty') process.exit(0);
else console.log(`\x1b[36muser-line ${now}\x1b[0m`);
