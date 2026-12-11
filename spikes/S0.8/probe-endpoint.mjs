#!/usr/bin/env node
// S0.8 preflight: does the local endpoint speak enough of the Anthropic Messages API for
// Claude Code? Checks plain message, tool use, streaming and count_tokens, with latency.
// Reads ANTHROPIC_BASE_URL / ANTHROPIC_MODEL / ANTHROPIC_AUTH_TOKEN from the environment
// (source spikes/S0.8/local.env first). Sends nothing anywhere else. Read-only.
const base = (process.env.ANTHROPIC_BASE_URL || '').replace(/\/$/, '');
const model = process.env.ANTHROPIC_MODEL;
if (!base || !model) { console.error('set ANTHROPIC_BASE_URL and ANTHROPIC_MODEL (source spikes/S0.8/local.env)'); process.exit(2); }
const token = process.env.ANTHROPIC_AUTH_TOKEN || 'x';
const headers = { 'content-type': 'application/json', 'anthropic-version': '2023-06-01', authorization: `Bearer ${token}`, 'x-api-key': token };
const tools = [{ name: 'get_time', description: 'Returns the current time', input_schema: { type: 'object', properties: { tz: { type: 'string' } }, required: ['tz'] } }];

async function call(name, path, body) {
  const t = Date.now();
  try {
    const r = await fetch(base + path, { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(Number(process.env.API_TIMEOUT_MS || 300000)) });
    const text = await r.text();
    const ms = Date.now() - t;
    let detail = text.slice(0, 160).replace(/\s+/g, ' ');
    try {
      const j = JSON.parse(text);
      if (j.content) detail = j.content.map((c) => (c.type === 'text' ? `text:${c.text.slice(0, 60)}` : `${c.type}:${c.name ?? ''}${c.input ? JSON.stringify(c.input) : ''}`)).join(' | ') + ` · stop=${j.stop_reason}`;
      if (j.input_tokens !== undefined) detail = `input_tokens=${j.input_tokens}`;
    } catch {
      if (text.includes('event:')) detail = `SSE events: ${[...new Set([...text.matchAll(/event: (\w+)/g)].map((m) => m[1]))].join(',')}`;
    }
    return { name, status: r.status, ms, detail };
  } catch (e) { return { name, status: 'ERR', ms: Date.now() - t, detail: String(e.cause?.code || e.message) }; }
}

const results = [];
results.push(await call('plain', '/v1/messages', { model, max_tokens: 32, messages: [{ role: 'user', content: 'Reply with one word: connected' }] }));
results.push(await call('tool_use', '/v1/messages', { model, max_tokens: 128, tools, messages: [{ role: 'user', content: 'What time is it in UTC? Use the tool.' }] }));
results.push(await call('stream', '/v1/messages', { model, max_tokens: 16, stream: true, messages: [{ role: 'user', content: 'Say hi' }] }));
results.push(await call('count_tokens', '/v1/messages/count_tokens', { model, messages: [{ role: 'user', content: 'hello' }] }));
console.table(results);
console.log('Record this table in spikes/S0.8/RESULTS.md (section 1).');
