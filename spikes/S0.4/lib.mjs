// Shared helpers for the S0.4 statusline tests. Brand values come from brand.json at runtime.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const spikeDir = dirname(fileURLToPath(import.meta.url));
export const repoRoot = resolve(spikeDir, '..', '..');
export const brand = JSON.parse(readFileSync(join(repoRoot, 'brand.json'), 'utf8'));
export const RESET = '\x1b[0m';

export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const fg = ([r, g, b]) => `\x1b[38;2;${r};${g};${b}m`;
export const bg = ([r, g, b]) => `\x1b[48;2;${r};${g};${b}m`;

/** Nearest xterm-256 colour index (6x6x6 cube) for the fallback ladder. */
export function to256([r, g, b]) {
  const c = (v) => (v < 48 ? 0 : v < 115 ? 1 : Math.floor((v - 35) / 40));
  return 16 + 36 * c(r) + 6 * c(g) + c(b);
}
/** Nearest basic 16-colour SGR code. */
export function to16([r, g, b]) {
  const bright = Math.max(r, g, b) > 170 ? 60 : 0;
  const bit = (v) => (v > 110 ? 1 : 0);
  return 30 + bright + (bit(r) | (bit(g) << 1) | (bit(b) << 2));
}

function lerp(stops, t) {
  if (stops.length === 1) return stops[0];
  const seg = Math.min(stops.length - 2, Math.floor(t * (stops.length - 1)));
  const local = t * (stops.length - 1) - seg;
  return stops[seg].map((v, i) => Math.round(v + (stops[seg + 1][i] - v) * local));
}

/**
 * Gradient text across brand.colors.gradient. phase (0..1) shifts the gradient for a shimmer.
 * depth: 'truecolor' | '256' | '16' | 'none'
 */
export function gradient(text, { phase = 0, depth = 'truecolor' } = {}) {
  const stops = brand.colors.gradient.map(hex);
  const chars = [...text];
  if (depth === 'none') return text;
  return chars.map((ch, i) => {
    let t = chars.length > 1 ? i / (chars.length - 1) : 0;
    t = phase ? (t + phase) % 1 : t;
    // ping-pong so a moving phase has no hard seam
    const tt = phase ? 1 - Math.abs(1 - 2 * t) : t;
    const rgb = lerp(stops, tt);
    if (depth === '256') return `\x1b[38;5;${to256(rgb)}m${ch}`;
    if (depth === '16') return `\x1b[${to16(rgb)}m${ch}`;
    return `${fg(rgb)}${ch}`;
  }).join('') + RESET;
}

export const tag = () => brand.tag;

/** Visible width: strips SGR/OSC, counts wide (CJK/emoji) chars as 2. */
export function visibleWidth(s) {
  const plain = s.replace(/\x1b\[[0-9;]*m/g, '').replace(/\x1b\][^\x07]*\x07/g, '');
  let w = 0;
  for (const ch of plain) {
    const cp = ch.codePointAt(0);
    w += cp >= 0x1f300 || (cp >= 0x1100 && cp <= 0x115f) || (cp >= 0x2e80 && cp <= 0xa4cf) || (cp >= 0xac00 && cp <= 0xd7a3) || (cp >= 0xff00 && cp <= 0xff60) ? 2 : 1;
  }
  return w;
}

/** Truncate visible text to width, adding an ellipsis; keeps SGR codes intact. */
export function truncate(s, width) {
  if (visibleWidth(s) <= width) return s;
  let out = '', w = 0;
  for (const part of s.split(/(\x1b\[[0-9;]*m)/)) {
    if (part.startsWith('\x1b[')) { out += part; continue; }
    for (const ch of part) {
      const cw = visibleWidth(ch);
      if (w + cw > width - 1) return out + '…' + RESET;
      out += ch; w += cw;
    }
  }
  return out;
}

export async function readInput() {
  if (process.stdin.isTTY) return {};
  let s = '';
  for await (const c of process.stdin) s += c;
  try { return JSON.parse(s); } catch { return {}; }
}

export const columns = () => Number(process.env.COLUMNS) || process.stdout.columns || 80;
