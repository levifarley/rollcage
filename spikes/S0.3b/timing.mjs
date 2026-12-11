#!/usr/bin/env node
// S0.3b timing: what the channel launcher adds per hook call, and how fast a channel switch
// is picked up. Runs outside Claude Code (pure process timing); writes only inside
// spikes/S0.3b/ (a scratch channels dir + timing-results.json).
//   node spikes/S0.3b/timing.mjs [iterations=40]
import { spawnSync } from 'node:child_process';
import { writeFileSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const N = Number(process.argv[2] || 40);
const launcher = join(dir, 'reload-plugin/hooks/launcher.mjs');
const channels = join(dir, 'channels-timing');
const env = { ...process.env, S03B_CHANNELS: channels, S03B_QUIET: '1' };
const input = JSON.stringify({ hook_event_name: undefined, prompt: 'timing' });

rmSync(channels, { recursive: true, force: true });
const mk = (...a) => spawnSync(process.execPath, [join(dir, 'make-builds.mjs'), ...a], { env, encoding: 'utf8' });
mk('init');

function time(label, args, extraEnv = {}) {
  const ms = [];
  let last = '';
  for (let i = 0; i < N; i++) {
    const t = process.hrtime.bigint();
    const r = spawnSync(process.execPath, args, { input, env: { ...env, ...extraEnv }, encoding: 'utf8' });
    ms.push(Number(process.hrtime.bigint() - t) / 1e6);
    last = r.stdout.trim();
  }
  ms.sort((a, b) => a - b);
  const q = (p) => +ms[Math.min(ms.length - 1, Math.floor(p * ms.length))].toFixed(1);
  return { label, n: N, p50: q(0.5), p95: q(0.95), max: q(1), sample: last.slice(0, 120) };
}

const rows = [];
rows.push(time('node baseline (node -e 0)', ['-e', '0']));
rows.push(time('launcher, stable, in-process import', [launcher]));
rows.push(time('launcher, stable, child-process engine', [launcher], { S03B_MODE: 'spawn' }));

// Channel switch: flip the pointer, count calls until the new build answers.
const before = JSON.parse(spawnSync(process.execPath, [launcher], { input, env, encoding: 'utf8' }).stdout).build;
const tFlip = process.hrtime.bigint();
mk('build', 'stable', 'switched');
let calls = 0, after = before;
while (after === before && calls < 10) {
  calls++;
  after = JSON.parse(spawnSync(process.execPath, [launcher], { input, env, encoding: 'utf8' }).stdout).build;
}
const switchMs = Number(process.hrtime.bigint() - tFlip) / 1e6;

// Fallback: corrupt stable -> release bundled engine answers.
mk('corrupt', 'stable');
const fb = JSON.parse(spawnSync(process.execPath, [launcher], { input, env, encoding: 'utf8' }).stdout);
mk('rollback', 'stable');
const rb = JSON.parse(spawnSync(process.execPath, [launcher], { input, env, encoding: 'utf8' }).stdout);

const result = {
  at: new Date().toISOString(), node: process.version, iterations: N, rows,
  channelSwitch: { before, after, callsUntilNewBuild: calls, msFlipToAnswer: +switchMs.toFixed(1) },
  fallbackOnChecksumFailure: { channel: fb.channel, build: fb.build },
  afterRollback: { channel: rb.channel, build: rb.build },
};
rmSync(channels, { recursive: true, force: true });
writeFileSync(join(dir, 'timing-results.json'), JSON.stringify(result, null, 2) + '\n');
console.table(rows.map(({ sample, ...r }) => r));
console.log('channel switch:', result.channelSwitch);
console.log('checksum failure ->', result.fallbackOnChecksumFailure, '· after rollback ->', result.afterRollback);
console.log(`launcher overhead p50 ≈ ${(rows[1].p50 - rows[0].p50).toFixed(1)} ms over bare node; written to spikes/S0.3b/timing-results.json`);
