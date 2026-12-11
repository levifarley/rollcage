#!/usr/bin/env node
// Helper for time-routine.sh: turns one run into a JSON line in spikes/S0.8/routine-results.jsonl.
import { readFileSync, appendFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [label, work, code, secs, tests, unchanged] = process.argv.slice(2);
let o = {};
try { o = JSON.parse(readFileSync(join(work, 'claude-output.json'), 'utf8')); } catch {}
const line = {
  at: new Date().toISOString(), label, exit: Number(code), wallSeconds: Number(secs),
  gateTestsPass: tests === 'pass', gateTestsUnchanged: unchanged === 'yes',
  numTurns: o.num_turns ?? null, durationMs: o.duration_ms ?? null, apiMs: o.duration_api_ms ?? null,
  isError: o.is_error ?? null, result: String(o.result ?? '').slice(0, 120),
  model: process.env.ANTHROPIC_MODEL || 'default',
};
appendFileSync(join(dirname(fileURLToPath(import.meta.url)), 'routine-results.jsonl'), JSON.stringify(line) + '\n');
console.log(line);
