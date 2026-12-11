#!/usr/bin/env node
// S0.4 compose (D37): run the user's existing statusline, then add ours; never replace it.
//  user command: $S04_USER_CMD, else the fake one (mode from spikes/S0.4/fake-mode)
//  budget: $S04_BUDGET_MS (default 400). Over budget -> show the last cached user output
//    marked stale, and refresh the cache in a detached background run.
//  error exit -> our part only, plus a dim "user line failed (exit N)" note.
//  layout: first line of spikes/S0.4/compose-mode: append (default; ours after the user's
//    last line) | below (ours on its own line) | above
//  hide (statusline.hide): spikes/S0.4/hide lists chip names to hide, e.g. "branch later".
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { spikeDir, gradient, tag, readInput, columns, truncate } from './lib.mjs';

const cacheDir = join(spikeDir, '.cache');
const cacheFile = join(cacheDir, 'user-last.txt');
const marker = (name, dflt) => { try { return readFileSync(join(spikeDir, name), 'utf8').trim() || dflt; } catch { return dflt; } };

function runUser(cmd, stdin, budgetMs) {
  return new Promise((res) => {
    const child = spawn('sh', ['-c', cmd], { stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', done = false;
    const finish = (r) => { if (!done) { done = true; res(r); } };
    const timer = setTimeout(() => { child.kill('SIGKILL'); finish({ timedOut: true }); }, budgetMs);
    child.stdout.on('data', (c) => (out += c));
    child.on('close', (code) => { clearTimeout(timer); finish({ code, out: out.replace(/\n+$/, '') }); });
    child.on('error', () => finish({ code: 127, out: '' }));
    child.stdin.end(stdin);
  });
}

function refreshInBackground(cmd, stdin) {
  // Detached: outlives this statusline run, so Claude Code cancelling us doesn't kill it.
  const script = `out=$(printf '%s' "$S04_IN" | sh -c "$S04_CMD") && printf '%s' "$out" > "$S04_CACHE"`;
  const child = spawn('sh', ['-c', script], { detached: true, stdio: 'ignore', env: { ...process.env, S04_IN: stdin, S04_CMD: cmd, S04_CACHE: cacheFile } });
  child.unref();
}

export async function render(input) {
  mkdirSync(cacheDir, { recursive: true });
  const stdin = JSON.stringify(input);
  const cmd = process.env.S04_USER_CMD || `node "${join(spikeDir, 'fake-user-statusline.mjs')}"`;
  const budget = Number(process.env.S04_BUDGET_MS || 400);
  const t = Date.now();
  const r = await runUser(cmd, stdin, budget);
  let userLines = [], note = '';
  if (r.timedOut) {
    let cached = ''; try { cached = readFileSync(cacheFile, 'utf8'); } catch {}
    userLines = cached ? cached.split('\n') : [];
    note = `\x1b[2muser line stale (> ${budget} ms)\x1b[0m`;
    refreshInBackground(cmd, stdin);
  } else if (r.code !== 0) {
    note = `\x1b[2muser line failed (exit ${r.code})\x1b[0m`;
  } else {
    userLines = r.out ? r.out.split('\n') : [];
    writeFileSync(cacheFile, r.out);
  }
  const hidden = new Set(marker('hide', '').split(/[\s,]+/).filter(Boolean));
  const chips = [
    ['tag', gradient(tag())],
    ['state', 'enforcing'],
    ['branch', `\x1b[2mbranch main\x1b[0m`],
    ['later', `later 2`],
    ['timing', `\x1b[2m${Date.now() - t} ms\x1b[0m`],
  ].filter(([k]) => k === 'tag' || !hidden.has(k)).map(([, v]) => v);
  const ours = [chips.join(' · '), note].filter(Boolean).join(' · ');
  const mode = marker('compose-mode', 'append');
  const fit = columns() - 4;
  let lines;
  if (!userLines.length) lines = [ours];
  else if (mode === 'below') lines = [...userLines, ours];
  else if (mode === 'above') lines = [ours, ...userLines];
  else lines = [...userLines.slice(0, -1), `${userLines.at(-1)} \x1b[2m│\x1b[0m ${ours}`];
  return lines.map((l) => truncate(l, fit)).join('\n');
}
if (import.meta.url === `file://${process.argv[1]}`) console.log(await render(await readInput()));
