#!/usr/bin/env node
// Creates fake engine builds for the S0.3b launcher, inside spikes/S0.3b/channels/ only.
//   node spikes/S0.3b/make-builds.mjs init                 stable=b1, dev=b2
//   node spikes/S0.3b/make-builds.mjs build <channel> <label>   new build, pointer flipped atomically
//   node spikes/S0.3b/make-builds.mjs corrupt <channel>    tamper the current build (fallback test)
//   node spikes/S0.3b/make-builds.mjs rollback <channel>   pointer back to the previous build
import { mkdirSync, writeFileSync, readFileSync, renameSync, readdirSync, appendFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const spikeDir = dirname(fileURLToPath(import.meta.url));
const channels = process.env.S03B_CHANNELS || join(spikeDir, 'channels');
const sha = (s) => createHash('sha256').update(s).digest('hex');

const engineSource = (label) => `// generated engine build ${label}
export async function run(input, meta) {
  return { text: 'engine build ' + ${JSON.stringify(label)} + ' (channel ' + (meta?.channel ?? '?') + ') saw ' + (input.hook_event_name ?? 'no event') };
}
if (import.meta.url === 'file://' + process.argv[1]) {
  let s = ''; process.stdin.on('data', (c) => (s += c)).on('end', async () => {
    let i = {}; try { i = JSON.parse(s); } catch {}
    process.stdout.write(JSON.stringify(await run(i, { channel: 'spawn' })));
  });
}
`;

function setPointer(channel, id) {
  const tmp = join(channels, channel, `.current.${process.pid}`);
  writeFileSync(tmp, id + '\n');
  renameSync(tmp, join(channels, channel, 'current')); // atomic on POSIX
  appendFileSync(join(channels, channel, 'history'), id + '\n');
}

function build(channel, label) {
  const existing = existsSync(join(channels, channel)) ? readdirSync(join(channels, channel)).filter((d) => /^b\d+-/.test(d)) : [];
  const id = `b${existing.length + 1}-${label}`.replace(/[^A-Za-z0-9_-]/g, '_');
  const dir = join(channels, channel, id);
  mkdirSync(dir, { recursive: true });
  const src = engineSource(label);
  writeFileSync(join(dir, 'engine.mjs'), src);
  writeFileSync(join(dir, 'manifest.json'), JSON.stringify({ build: id, label, files: { 'engine.mjs': sha(src) } }, null, 2) + '\n');
  setPointer(channel, id);
  console.log(`${channel} -> ${id}`);
}

const [cmd, a, b] = process.argv.slice(2);
if (cmd === 'init') { build('stable', 'stable-1'); build('dev', 'dev-1'); }
else if (cmd === 'build' && a && b) build(a, b);
else if (cmd === 'corrupt' && a) {
  const id = readFileSync(join(channels, a, 'current'), 'utf8').trim();
  appendFileSync(join(channels, a, id, 'engine.mjs'), '\n// tampered\n');
  console.log(`corrupted ${a}/${id}`);
} else if (cmd === 'rollback' && a) {
  const hist = readFileSync(join(channels, a, 'history'), 'utf8').trim().split('\n');
  if (hist.length < 2) { console.error('no previous build'); process.exit(1); }
  setPointer(a, hist[hist.length - 2]);
  console.log(`${a} rolled back to ${hist[hist.length - 2]}`);
} else {
  console.error('usage: init | build <channel> <label> | corrupt <channel> | rollback <channel>');
  process.exit(2);
}
