// SPDX-License-Identifier: MIT
// D128: session standards live in CLAUDE.md (always loaded), one line each with its source. Every rule in the
// "How we work" section cites decisions or practices that exist, and the file stays small enough to be read.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const repoRoot = join(import.meta.dirname, '..', '..');
const MAX_LINES = 120;

// The "How we work" section: from its heading to the next "## " heading or the end.
export function howWeWork(doc: string): string {
  const start = doc.search(/^## How we work\b/m);
  if (start < 0) throw new Error('CLAUDE.md has no "## How we work" section');
  const rest = doc.slice(start + 1);
  const next = rest.search(/^## /m);
  return next < 0 ? rest : rest.slice(0, next);
}

// Rules are "- " bullets; a wrapped bullet continues on lines indented by two spaces.
export function rules(section: string): string[] {
  const out: string[] = [];
  for (const line of section.split('\n')) {
    if (line.startsWith('- ')) out.push(line.slice(2));
    else if (line.startsWith('  ') && out.length) out[out.length - 1] += ' ' + line.trim();
  }
  return out;
}

// A rule ends with its refs in parentheses: "(D40)", "(D51, D118)", "(P42)".
export function refsOf(rule: string): string[] | null {
  const m = rule.match(/\(((?:[DP]\d+)(?:, [DP]\d+)*)\)\.?(?: Then .*)?$/);
  return m ? m[1].split(', ') : null;
}

const claudeMd = readFileSync(join(repoRoot, 'CLAUDE.md'), 'utf8');
const decisions = new Set(
  [...readFileSync(join(repoRoot, 'docs', 'DECISIONS.md'), 'utf8').matchAll(/^- (D\d+) · /gm)].map((m) => m[1]),
);
const practices = new Set(
  [...readFileSync(join(repoRoot, 'docs', 'PRACTICES.md'), 'utf8').matchAll(/^\| (P\d+) \|/gm)].map((m) => m[1]),
);

describe('parsers', () => {
  it('joins wrapped bullets and reads trailing refs', () => {
    const section = '## How we work\nOpen\n- one rule\n  wrapped (D40).\n- two (D51, D118)\n- none here\n';
    const r = rules(section);
    expect(r).toEqual(['one rule wrapped (D40).', 'two (D51, D118)', 'none here']);
    expect(r.map(refsOf)).toEqual([['D40'], ['D51', 'D118'], null]);
  });
});

describe('CLAUDE.md session rules (D128)', () => {
  const list = () => rules(howWeWork(claudeMd));

  it('has a "How we work" section with rules', () => {
    expect(list().length).toBeGreaterThan(10);
  });

  it('every rule ends with refs to recorded decisions or practices', () => {
    const bad = list().flatMap((rule) => {
      const refs = refsOf(rule);
      if (!refs) return [`no refs: ${rule.slice(0, 60)}`];
      return refs
        .filter((r) => !(r.startsWith('D') ? decisions : practices).has(r))
        .map((r) => `${r} not recorded: ${rule.slice(0, 60)}`);
    });
    expect(bad).toEqual([]);
  });

  it(`stays at most ${MAX_LINES} lines so it is read whole`, () => {
    expect(claudeMd.trimEnd().split('\n').length).toBeLessThanOrEqual(MAX_LINES);
  });
});
