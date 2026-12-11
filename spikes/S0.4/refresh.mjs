#!/usr/bin/env node
// S0.4 refresh probe: a counter + time + gap since the last run, and a log line per run in
// spikes/S0.4/captures/refresh.log, so you can see what triggers a refresh (new message,
// mode change, background task finishing, refreshInterval) and how often.
import { readFileSync, writeFileSync, mkdirSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { spikeDir, gradient, tag, readInput } from './lib.mjs';
export function render(input) {
  const cache = join(spikeDir, '.cache'); mkdirSync(cache, { recursive: true });
  const caps = join(spikeDir, 'captures'); mkdirSync(caps, { recursive: true });
  const f = join(cache, 'refresh-state.json');
  let st = { n: 0, last: 0 }; try { st = JSON.parse(readFileSync(f, 'utf8')); } catch {}
  const now = Date.now(); const gap = st.last ? now - st.last : 0;
  st = { n: st.n + 1, last: now }; writeFileSync(f, JSON.stringify(st));
  const ts = new Date(now).toISOString();
  appendFileSync(join(caps, 'refresh.log'), `${ts}\t#${st.n}\t+${gap}ms\tmode=${input.permission_mode ?? input.mode ?? '?'}\tprompt_id=${input.prompt_id ?? '-'}\tversion=${input.version ?? '-'}\n`);
  const phase = (now / 1000 % 4) / 4;
  return `${gradient(tag(), { phase })} refresh #${st.n} ${ts.slice(11, 23)} (+${gap} ms)`;
}
if (import.meta.url === `file://${process.argv[1]}`) console.log(render(await readInput()));
