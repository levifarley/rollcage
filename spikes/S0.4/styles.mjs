#!/usr/bin/env node
// S0.4 message style (D42): gradient tag + one verb in its colour, a 3-line block (what, Next,
// Override), shown on the terminal's own background and on simulated dark and light
// backgrounds. Run directly in a terminal: node spikes/S0.4/styles.mjs
// As a statusline (via switch.mjs) it renders one compact line of verbs.
import { brand, gradient, tag, hex, fg, bg, RESET, readInput } from './lib.mjs';
const c = brand.colors;
export const verbs = [
  ['blocked', c.red], ['needs your OK', c.amber], ['warning', c.amber],
  ['notice', c.violet], ['done', c.green], ['failed', c.red],
];
const verb = ([name, col]) => `${fg(hex(col))}${name}${RESET}`;
export function render() { return `${gradient(tag())} ` + verbs.map(verb).join(' · '); }

function block(back) {
  const pre = back ? bg(back) : '';
  const line = (s) => `${pre}${s.replaceAll(RESET, RESET + pre)}\x1b[K${RESET}`;
  return [
    line(`${gradient(tag())} ${verb(verbs[0])} · edit to src/app.ts before a failing test`),
    line(`  Next: write the failing test first (tests/app.test.ts)`),
    line(`  Override: /approve once, with a reason`),
    ...verbs.slice(1).map((v) => line(`${gradient(tag())} ${verb(v)} · sample text for this verb`)),
  ].join('\n');
}
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('--- terminal default background ---'); console.log(block(null));
  console.log('--- simulated dark background ---'); console.log(block([24, 24, 27]));
  console.log('--- simulated light background ---'); console.log(block([250, 250, 249]));
  console.log('--- statusline one-liner ---'); console.log(render());
}
