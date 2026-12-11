#!/usr/bin/env node
// S0.3b launcher spike (ADR 0011 shape, throwaway). The hook entry stays tiny and stable:
// resolve channel -> read `current` pointer -> verify sha256 against the build manifest ->
// run that build's engine (in-process import by default, or a child process with
// S03B_MODE=spawn) -> fall back stable, then the bundled release engine.
// Paths: channels in $S03B_CHANNELS or spikes/S0.3b/channels; the chosen channel is the first
// line of spikes/S0.3b/channel.txt (default stable). Writes only spikes/S0.3b/markers/.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const t0 = process.hrtime.bigint();
const here = dirname(fileURLToPath(import.meta.url));
const spikeDir = resolve(here, '..', '..');
const channelsDir = process.env.S03B_CHANNELS ? resolve(process.env.S03B_CHANNELS) : join(spikeDir, 'channels');
const mode = process.env.S03B_MODE === 'spawn' ? 'spawn' : 'import';
const quiet = process.env.S03B_QUIET === '1';

const read = (p) => readFileSync(p, 'utf8');
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
let wanted = 'stable';
try { wanted = read(join(spikeDir, 'channel.txt')).split('\n')[0].trim() || 'stable'; } catch {}

function resolveBuild(channel) {
  try {
    const id = read(join(channelsDir, channel, 'current')).trim();
    const dir = join(channelsDir, channel, id);
    const manifest = JSON.parse(read(join(dir, 'manifest.json')));
    const engine = join(dir, 'engine.mjs');
    if (manifest.files?.['engine.mjs'] !== sha(engine)) return { channel, id, error: 'checksum mismatch' };
    return { channel, id, engine };
  } catch (e) { return { channel, error: e.code || String(e) }; }
}

const tried = [];
let chosen = null;
for (const ch of [...new Set([wanted, 'stable'])]) {
  const b = resolveBuild(ch);
  tried.push(b);
  if (b.engine) { chosen = b; break; }
}
if (!chosen) chosen = { channel: 'release', id: 'bundled', engine: join(here, 'engine-release.mjs') };
const tResolved = process.hrtime.bigint();

let stdin = '';
try { stdin = readFileSync(0, 'utf8'); } catch {}
let input = {};
try { input = JSON.parse(stdin); } catch {}

let output;
if (mode === 'import') {
  const mod = await import(pathToFileURL(chosen.engine).href);
  output = await mod.run(input, { build: chosen.id, channel: chosen.channel });
} else {
  const r = spawnSync(process.execPath, [chosen.engine], { input: stdin, encoding: 'utf8' });
  try { output = JSON.parse(r.stdout || '{}'); } catch { output = {}; }
}
const tDone = process.hrtime.bigint();

const timing = { resolveMs: Number(tResolved - t0) / 1e6, engineMs: Number(tDone - tResolved) / 1e6 };
if (!quiet) {
  try {
    mkdirSync(join(spikeDir, 'markers'), { recursive: true });
    writeFileSync(join(spikeDir, 'markers', 'hook-last.json'), JSON.stringify({ at: new Date().toISOString(), event: input.hook_event_name ?? null, wanted, chosen: { channel: chosen.channel, id: chosen.id }, tried, mode, timing }, null, 2) + '\n');
  } catch {}
}
const event = input.hook_event_name;
if (output?.text && (event === 'UserPromptSubmit' || event === 'SessionStart')) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: event, additionalContext: output.text } }));
} else if (output?.text && !event) {
  process.stdout.write(JSON.stringify({ build: chosen.id, channel: chosen.channel, text: output.text, timing }) + '\n');
}
