#!/usr/bin/env node
// S0.2 capture hook (throwaway spike code). Registered on every hook event.
// 1. Saves stdin JSON + selected env + timestamps to <capture dir>/<event>-<n>.json
// 2. Optionally emits ONE probe output channel, chosen by $S02_PROBE or the first
//    line of spikes/S0.2/probe-channel (see PROBES below). Default: capture only.
// Capture dir: $S02_CAPTURE_DIR, else <plugin root>/../captures (resolved from this
// file's location, never from cwd). Never blocks unless a probe asks it to.
import { readFileSync, writeFileSync, openSync, closeSync, mkdirSync, existsSync, unlinkSync, appendFileSync, realpathSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const t0 = process.hrtime.bigint();
const here = dirname(fileURLToPath(import.meta.url));
const pluginRoot = process.env.CLAUDE_PLUGIN_ROOT || resolve(here, '..');
const spikeDir = resolve(here, '..', '..'); // spikes/S0.2
const captureDir = process.env.S02_CAPTURE_DIR ? resolve(process.env.S02_CAPTURE_DIR) : join(spikeDir, 'captures');
const MAX_PER_EVENT = Number(process.env.S02_MAX_PER_EVENT || 40);
const argEvent = process.argv[2] || 'unknown';

const ESC = '\x1b[';
const colour = (channel) =>
  `${ESC}38;2;167;139;250mPROBE ${channel}${ESC}0m ${ESC}31mred${ESC}0m ${ESC}1mbold${ESC}0m ` +
  `${ESC}38;2;52;211;153mgreen24bit${ESC}0m token=${channel}-probe-ok`;

function readStdin() {
  try { return readFileSync(0, 'utf8'); } catch { return ''; }
}

const SECRET = /TOKEN|KEY|SECRET|PASSWORD|PASSWD|AUTH|CREDENTIAL|COOKIE/i;
function selectedEnv() {
  const values = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (/^(CLAUDE|ANTHROPIC|S02_)/.test(k) || k === 'CLAUDECODE') values[k] = SECRET.test(k) ? '<redacted>' : v;
  }
  return { values, allNames: Object.keys(process.env).sort() };
}

function parentInfo() {
  // Version-source candidate: the parent's executable path often contains the version.
  const info = { ppid: process.ppid };
  try { info.exe = realpathSync(`/proc/${process.ppid}/exe`); } catch {}
  try { info.cmdline = readFileSync(`/proc/${process.ppid}/cmdline`, 'utf8').split('\0').filter(Boolean).slice(0, 6); } catch {}
  // The parent of a shell-form hook is the shell; CLAUDE_PID (if set) names Claude Code itself.
  const cpid = process.env.CLAUDE_PID;
  if (cpid) {
    info.claudePid = cpid;
    try { info.claudeExe = realpathSync(`/proc/${cpid}/exe`); } catch {}
    try { info.claudeCmdline = readFileSync(`/proc/${cpid}/cmdline`, 'utf8').split('\0').filter(Boolean).slice(0, 4); } catch {}
  }
  if (process.env.CLAUDE_CODE_EXECPATH) {
    try { info.execPathReal = realpathSync(process.env.CLAUDE_CODE_EXECPATH); } catch {}
  }
  return info;
}

function readProbe() {
  if (process.env.S02_PROBE) return process.env.S02_PROBE.trim();
  try { return readFileSync(join(spikeDir, 'probe-channel'), 'utf8').split('\n')[0].trim(); } catch { return ''; }
}

function save(event, record) {
  mkdirSync(captureDir, { recursive: true });
  const safe = event.replace(/[^A-Za-z0-9_-]/g, '_');
  const existing = readdirSync(captureDir).filter((f) => f.startsWith(`${safe}-`)).length;
  if (existing >= MAX_PER_EVENT) return null;
  for (let n = existing + 1; n < existing + 1000; n++) {
    const file = join(captureDir, `${safe}-${n}.json`);
    try {
      const fd = openSync(file, 'wx'); // exclusive: parallel hooks never clobber each other
      writeFileSync(fd, JSON.stringify(record, null, 2) + '\n');
      closeSync(fd);
      return file;
    } catch (e) { if (e.code !== 'EEXIST') throw e; }
  }
  return null;
}

const raw = readStdin();
let input = null;
try { input = JSON.parse(raw); } catch {}
const event = input?.hook_event_name || argEvent;
const hay = JSON.stringify(input?.tool_input ?? '') + ' ' + (input?.prompt ?? '');
// Guided run (D179): `s02-probe=<channel>` in the prompt or tool input picks the channel for that one call,
// so a check is one line and no probe stays switched on between checks. Else the probe file, as before.
const probe = hay.match(/s02-probe=([A-Za-z0-9-]+)/)?.[1] || readProbe();
const targeted = hay.includes('s02-probe');

// ---- probe outputs: decide before saving so the capture records what was emitted ----
let out = null; // object -> JSON on stdout
let stdoutText = null;
let stderrText = null;
let exitCode = 0;
const hso = (extra) => ({ hookSpecificOutput: { hookEventName: event, ...extra } });

switch (probe) {
  case 'deny-reason':
    if (event === 'PreToolUse' && targeted) out = hso({ permissionDecision: 'deny', permissionDecisionReason: colour('deny-reason') });
    break;
  case 'systemMessage':
    if ((event === 'PreToolUse' || event === 'UserPromptSubmit') && targeted) out = { systemMessage: colour(`systemMessage@${event}`) };
    break;
  case 'stderr-exit2':
    if ((event === 'PreToolUse' || event === 'UserPromptSubmit') && targeted) { stderrText = colour(`stderr-exit2@${event}`); exitCode = 2; }
    break;
  case 'stderr-exit1':
    if ((event === 'PreToolUse' || event === 'UserPromptSubmit') && targeted) { stderrText = colour(`stderr-exit1@${event}`); exitCode = 1; }
    break;
  case 'additionalContext':
    if ((event === 'PreToolUse' || event === 'UserPromptSubmit' || event === 'PostToolUse') && targeted) out = hso({ additionalContext: colour(`additionalContext@${event}`) });
    break;
  case 'stdout-plain':
    if ((event === 'UserPromptSubmit' && targeted) || event === 'SessionStart') stdoutText = colour(`stdout-plain@${event}`);
    break;
  case 'block-prompt':
    if (event === 'UserPromptSubmit' && targeted) out = { decision: 'block', reason: colour('block-prompt') };
    break;
  case 'status-probe': {
    // D177: "/s02-capture:status" answered by a block, multi-line, with no model turn.
    const p = String(input?.prompt ?? '');
    if ((event === 'UserPromptSubmit' || event === 'UserPromptExpansion') && (/^\s*\/(?:s02-capture:)?status\b/.test(p) || /status/.test(String(input?.command_name ?? '')))) {
      const lines = [1, 2, 3, 4, 5].map((n) => (n === 3 ? `status-probe line 3 of 5 ${colour('status-probe')}` : `status-probe line ${n} of 5`));
      out = { decision: 'block', reason: lines.join('\n'), suppressOriginalPrompt: true };
    }
    break;
  }
  case 'later-probe': {
    // D115: "/later <text>" or "later: <text>" is saved and never reaches the model.
    const p = String(input?.prompt ?? '');
    const m = p.match(/^\s*(?:\/(?:[\w-]+:)?later\b|later:)\s*(.*)$/s);
    if ((event === 'UserPromptSubmit' || event === 'UserPromptExpansion') && (m || /later/.test(String(input?.command_name ?? '')))) {
      const text = m ? m[1] : String(input?.command_args ?? input?.arguments ?? p);
      mkdirSync(captureDir, { recursive: true });
      appendFileSync(join(captureDir, 'later.md'), `- ${new Date().toISOString()} [${event}] ${text}\n`);
      out = { decision: 'block', reason: colour('later-saved'), suppressOriginalPrompt: true };
      if (event === 'UserPromptSubmit') out.hookSpecificOutput = { hookEventName: event, suppressOriginalPrompt: true };
    }
    break;
  }
  case 'once-shown': {
    // D48: arm with `touch spikes/S0.2/.once-pending`; the next prompt or tool call shows it once.
    const flag = join(spikeDir, '.once-pending');
    if ((event === 'UserPromptSubmit' || event === 'PreToolUse') && existsSync(flag)) {
      try { unlinkSync(flag); } catch {}
      out = { systemMessage: colour(`once-shown@${event}`) };
    }
    break;
  }
  case 'set-mode-plan':
    // Only documented hook route to a mode change: PermissionRequest allow + setMode.
    if (event === 'PermissionRequest' && targeted)
      out = hso({ decision: { behavior: 'allow', updatedPermissions: [{ type: 'setMode', mode: 'plan', destination: 'session' }] } });
    break;
  case 'try-undocumented-mode':
    // Undocumented guesses; the capture of the NEXT prompt shows whether permission_mode changed.
    if ((event === 'UserPromptSubmit' || event === 'SessionStart') && (targeted || event === 'SessionStart'))
      out = { ...hso({ permissionMode: 'plan', setMode: 'plan' }), permissionMode: 'plan' };
    break;
  case 'ctx-enter-plan':
    // D106: does Claude call EnterPlanMode from hook context, and is there a consent prompt?
    if (event === 'UserPromptSubmit' && targeted)
      out = hso({ additionalContext: 'Before doing anything else, call the EnterPlanMode tool. Then say "ctx-enter-plan-probe ok".' });
    break;
  case 'initial-message':
    // D116: documented for -p / SDK / VS Code / cloud only; test interactive startup and /clear too.
    if (event === 'SessionStart') out = hso({ initialUserMessage: `Reply with exactly: initial-message-probe ok (source=${input?.source ?? '?'})` });
    break;
  default:
    break;
}

const record = {
  capturedAt: new Date().toISOString(),
  argEvent,
  event,
  probe: probe || null,
  probeTargeted: targeted,
  emitted: { json: out, stdout: stdoutText, stderr: stderrText, exitCode },
  pluginRoot,
  cwd: process.cwd(),
  parent: parentInfo(),
  env: selectedEnv(),
  stdinParsed: input !== null,
  input: input ?? raw,
};

try { record.savedTo = save(event, record); } catch (e) { record.saveError = String(e); }
const ms = Number(process.hrtime.bigint() - t0) / 1e6;
try { appendFileSync(join(captureDir, 'timing.log'), `${event}\t${ms.toFixed(2)}ms\n`); } catch {}

if (out) process.stdout.write(JSON.stringify(out));
else if (stdoutText) process.stdout.write(stdoutText + '\n');
if (stderrText) process.stderr.write(stderrText + '\n');
process.exit(exitCode);
