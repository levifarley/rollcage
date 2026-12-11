#!/usr/bin/env node
// S0.4 width/truncation: line 1 is a ruler exactly (COLUMNS - 4) wide (docs: keep 4 spare);
// line 2 is 10 columns too wide (shows Claude Code's own truncation); line 3 is the tag + chips
// truncated by us with an ellipsis to fit.
import { columns, gradient, tag, truncate, visibleWidth, readInput } from './lib.mjs';
export function render() {
  const cols = columns();
  const fit = Math.max(10, cols - 4);
  let ruler = '';
  for (let i = 1; ruler.length < fit; i++) ruler += i % 10 === 0 ? String((i / 10) % 10) : i % 5 === 0 ? '+' : '.';
  const over = ('OVERFLOW-' + '='.repeat(cols)).slice(0, cols + 6);
  const chips = `${gradient(tag())} enforcing · step S0.4 · branch main · later 2 · usage 41% · bg: tests passed`;
  const ours = truncate(chips, fit);
  return [`${ruler} (${cols} cols, fit ${fit})`.slice(0, fit), over, `${ours}`].join('\n') + `\n[w=${visibleWidth(ours)}]`;
}
if (import.meta.url === `file://${process.argv[1]}`) { await readInput(); console.log(render()); }
