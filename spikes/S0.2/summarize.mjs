#!/usr/bin/env node
// Summarise S0.2 (or S0.8) captures: events seen, input fields per event, permission_mode
// values, version candidates, hook latency. Read-only. Usage:
//   node spikes/S0.2/summarize.mjs [capture-dir]        (default spikes/S0.2/captures)
//   node spikes/S0.2/summarize.mjs a-dir b-dir          (compare field sets, used by S0.8)
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dirs = process.argv.slice(2).map((d) => resolve(d));
if (!dirs.length) dirs.push(join(here, 'captures'));

function load(dir) {
  if (!existsSync(dir)) { console.error(`no capture dir: ${dir}`); process.exit(1); }
  const byEvent = new Map();
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
    let r; try { r = JSON.parse(readFileSync(join(dir, f), 'utf8')); } catch { continue; }
    const list = byEvent.get(r.event) ?? [];
    list.push({ file: f, ...r });
    byEvent.set(r.event, list);
  }
  return byEvent;
}

const keysOf = (records) => [...new Set(records.flatMap((r) => (r.input && typeof r.input === 'object' ? Object.keys(r.input) : [])))].sort();

function report(dir) {
  const byEvent = load(dir);
  console.log(`\n# ${dir}\n`);
  console.log('| event | count | input fields |');
  console.log('|---|---|---|');
  for (const [ev, recs] of [...byEvent].sort()) console.log(`| ${ev} | ${recs.length} | ${keysOf(recs).join(', ')} |`);

  const modes = new Map();
  for (const recs of byEvent.values()) for (const r of recs) {
    const m = r.input?.permission_mode; if (m) modes.set(m, (modes.get(m) ?? 0) + 1);
  }
  console.log(`\npermission_mode values seen: ${[...modes].map(([m, n]) => `${m} (${n})`).join(', ') || 'none'}`);

  const tools = new Map();
  for (const r of byEvent.get('PreToolUse') ?? []) tools.set(r.input?.tool_name, (tools.get(r.input?.tool_name) ?? 0) + 1);
  console.log(`PreToolUse tools: ${[...tools].map(([t, n]) => `${t} (${n})`).join(', ') || 'none'}`);
  for (const t of ['ExitPlanMode', 'EnterPlanMode', 'AskUserQuestion']) {
    const post = (byEvent.get('PostToolUse') ?? []).filter((r) => r.input?.tool_name === t);
    const pre = (byEvent.get('PreToolUse') ?? []).filter((r) => r.input?.tool_name === t);
    const ti = [...new Set(pre.flatMap((r) => Object.keys(r.input?.tool_input ?? {})))];
    const tr = [...new Set(post.flatMap((r) => (typeof r.input?.tool_response === 'object' ? Object.keys(r.input.tool_response ?? {}) : ['<string>'])))];
    console.log(`${t}: pre=${pre.length} tool_input keys [${ti}] post=${post.length} tool_response keys [${tr}]`);
  }
  const sub = [...(byEvent.get('SubagentStart') ?? []), ...(byEvent.get('SubagentStop') ?? [])];
  const withAgent = [...byEvent.values()].flat().filter((r) => r.input?.agent_id).length;
  console.log(`Subagent events: ${sub.length}; records carrying agent_id: ${withAgent}`);
  const starts = (byEvent.get('SessionStart') ?? []).map((r) => `${r.input?.source}/${r.input?.permission_mode}`);
  console.log(`SessionStart source/mode: ${starts.join(', ') || 'none'}`);

  // Version candidates
  const all = [...byEvent.values()].flat();
  const inputVersion = [...new Set(all.map((r) => r.input?.version).filter(Boolean))];
  const envVersion = [...new Set(all.flatMap((r) => Object.entries(r.env?.values ?? {}).filter(([k]) => /VERSION/i.test(k)).map(([k, v]) => `${k}=${v}`)))];
  const exes = [...new Set(all.flatMap((r) => [r.parent?.claudeExe, r.parent?.execPathReal]).filter(Boolean))];
  console.log(`version in input: ${inputVersion.join(', ') || 'none'}`);
  console.log(`version-like env: ${envVersion.join(', ') || 'none'}`);
  console.log(`Claude executable paths (version often in path): ${exes.join(', ') || 'none'}`);

  const timing = join(dir, 'timing.log');
  if (existsSync(timing)) {
    const ms = readFileSync(timing, 'utf8').trim().split('\n').map((l) => parseFloat(l.split('\t')[1])).filter(Number.isFinite).sort((a, b) => a - b);
    const p = (q) => ms[Math.min(ms.length - 1, Math.floor(q * ms.length))];
    if (ms.length) console.log(`hook self-time (script only): n=${ms.length} p50=${p(0.5)}ms p95=${p(0.95)}ms`);
  }
  return byEvent;
}

const loaded = dirs.map(report);
if (loaded.length === 2) {
  console.log('\n# field-set comparison (first vs second)\n');
  const [a, b] = loaded;
  for (const ev of [...new Set([...a.keys(), ...b.keys()])].sort()) {
    const ka = new Set(keysOf(a.get(ev) ?? [])), kb = new Set(keysOf(b.get(ev) ?? []));
    const onlyA = [...ka].filter((k) => !kb.has(k)), onlyB = [...kb].filter((k) => !ka.has(k));
    const status = !a.has(ev) ? 'only in second' : !b.has(ev) ? 'only in first' : onlyA.length || onlyB.length ? 'differs' : 'same';
    console.log(`- ${ev}: ${status}${onlyA.length ? ` · only first: ${onlyA}` : ''}${onlyB.length ? ` · only second: ${onlyB}` : ''}`);
  }
}
