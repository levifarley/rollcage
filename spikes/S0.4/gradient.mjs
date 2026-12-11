#!/usr/bin/env node
// S0.4 gradient: the brand tag in 24-bit gradient (with a time-based shimmer phase), plus the
// 256-colour, 16-colour and plain rungs of the fallback ladder, side by side.
import { gradient, tag, readInput } from './lib.mjs';
export function render() {
  const phase = (Date.now() / 1000 % 4) / 4; // full shimmer cycle every 4 s; needs refreshInterval
  return [
    `${gradient(tag())} still`,
    `${gradient(tag(), { phase })} shimmer`,
    `256:${gradient(tag(), { depth: '256' })}`,
    `16:${gradient(tag(), { depth: '16' })}`,
    `plain:${tag()}`,
  ].join('  ');
}
if (import.meta.url === `file://${process.argv[1]}`) { await readInput(); console.log(render()); }
