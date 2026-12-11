#!/usr/bin/env node
// S0.8 / D71: can a runner read lock files, processes and battery state WITHOUT running
// commands? Uses only fs reads of /sys and /proc (no child_process). Read-only.
//   node spikes/S0.8/sysread.mjs [--lock <path>]... [--proc <name>]...
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';

const args = process.argv.slice(2);
const pick = (flag) => args.flatMap((a, i) => (a === flag && args[i + 1] ? [args[i + 1]] : []));
const t0 = process.hrtime.bigint();
const read = (p) => { try { return readFileSync(p, 'utf8').trim(); } catch (e) { return `<${e.code}>`; } };
const opt = (p) => (existsSync(p) ? read(p) : '-');

const power = [];
try {
  for (const d of readdirSync('/sys/class/power_supply')) {
    const p = `/sys/class/power_supply/${d}`;
    power.push({ name: d, type: read(`${p}/type`), status: opt(`${p}/status`), capacity: opt(`${p}/capacity`), online: opt(`${p}/online`) });
  }
} catch (e) { power.push({ error: e.code }); }

const wanted = pick('--proc');
const procs = Object.fromEntries(wanted.map((n) => [n, 0]));
let total = 0;
let unreadable = 0;
for (const pid of readdirSync('/proc').filter((d) => /^\d+$/.test(d))) {
  total++;
  let comm;
  try { comm = readFileSync(`/proc/${pid}/comm`, 'utf8').trim(); } catch { unreadable++; continue; }
  for (const n of wanted) if (comm.startsWith(n)) procs[n]++;
}
const locks = pick('--lock').map((p) => {
  try { const s = statSync(p); return { path: p, exists: true, ageS: Math.round((Date.now() - s.mtimeMs) / 1000) }; } catch (e) { return { path: p, exists: false, why: e.code }; }
});
const ms = Number(process.hrtime.bigint() - t0) / 1e6;
console.log('power supplies:');
console.table(power);
console.log(`processes: ${total} in /proc (${unreadable} with unreadable comm)`);
if (wanted.length) console.table(procs);
if (locks.length) { console.log('lock files:'); console.table(locks); }
console.log(`all reads took ${ms.toFixed(1)} ms, no commands run`);
