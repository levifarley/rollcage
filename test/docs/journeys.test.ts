// SPDX-License-Identifier: MIT
// Design pass layer 5 (D136): every journey's edge cases are E<n> ids with a decided behaviour, in docs/JOURNEYS.md.
// R and E ids are never reused; DESIGN §13 is only a pointer to the register.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const repoRoot = join(import.meta.dirname, '..', '..');
const journeys = readFileSync(join(repoRoot, 'docs', 'JOURNEYS.md'), 'utf8');
const design = readFileSync(join(repoRoot, 'docs', 'DESIGN.md'), 'utf8');

// Id lines: "- R12 text" or "- E7 case → behaviour".
export function idLines(text: string, prefix: 'R' | 'E'): { id: string; text: string }[] {
  return [...text.matchAll(new RegExp(`^- (${prefix}\\d+) (.+)$`, 'gm'))].map((m) => ({ id: m[1], text: m[2] }));
}

function duplicates(ids: string[]): string[] {
  return ids.filter((id, i) => ids.indexOf(id) !== i);
}

describe('parser', () => {
  it('reads id lines and ignores mentions in prose', () => {
    const lines = idLines('- E1 a → b\nsee E2 here\n- E3 c → d\n', 'E');
    expect(lines.map((l) => l.id)).toEqual(['E1', 'E3']);
  });
});

describe('docs/JOURNEYS.md', () => {
  it('has unique R ids', () => {
    expect(duplicates(idLines(journeys, 'R').map((l) => l.id))).toEqual([]);
  });

  it('has E ids, each unique', () => {
    const ids = idLines(journeys, 'E').map((l) => l.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(duplicates(ids)).toEqual([]);
  });

  it('gives every E id a decided behaviour after →', () => {
    const undecided = idLines(journeys, 'E').filter((l) => !/ → \S/.test(l.text));
    expect(undecided.map((l) => l.id)).toEqual([]);
  });

  it('has no undecided "Edge cases:" line left', () => {
    expect(journeys.match(/^Edge cases:.*$/gm) ?? []).toEqual([]);
  });
});

describe('DESIGN.md §13', () => {
  it('is only a pointer to the register in JOURNEYS', () => {
    const start = design.indexOf('\n## 13.');
    const end = design.indexOf('\n## 14.', start);
    expect(start).toBeGreaterThan(-1);
    const section = design.slice(start, end);
    expect(section).toMatch(/docs\/JOURNEYS\.md/);
    expect(section.split('\n').length).toBeLessThan(6);
  });
});
