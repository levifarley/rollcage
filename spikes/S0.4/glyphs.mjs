#!/usr/bin/env node
// S0.4 glyph samples: which Unicode ranges render (and at what width) in the statusline.
import { readInput } from './lib.mjs';
export const groups = {
  geometric: '● ○ ◆ ◇ ■ □ ▲ ▼ ◀ ▶ ⏵ ⏸',
  checks: '✓ ✗ ✔ ✘ ⚠ ⓘ',
  blocks: '▏▎▍▌▋▊▉█ ░▒▓',
  box: '│ ┃ ─ ━ ┊ ╱ ╲',
  braille: '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏ ⣿',
  arrows: '→ ← ↑ ↓ ⇢ ↻',
  powerline: '  ',
  emojiWide: '📁 🔒 ✅',
};
export function render() {
  return Object.entries(groups).map(([k, v]) => `${k}:${v}`).join(' | ');
}
if (import.meta.url === `file://${process.argv[1]}`) { await readInput(); console.log(render()); }
