// SPDX-License-Identifier: MIT
// S0.1b: docs/DECISIONS.md is the short index a session loads instead of the decision log in DESIGN.md §2.
// Every D-number in the log has exactly one index line, in order, and a reversed decision says so.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const repoRoot = join(import.meta.dirname, '..', '..');

interface LogRow {
  id: string;
  reversed: boolean;
}

// Rows of the DESIGN.md decision table: "| D12 | text | status |".
export function logRows(design: string): LogRow[] {
  return [...design.matchAll(/^\| (D\d+) \|.*\| ([^|]*) \|\s*$/gm)].map((m) => ({
    id: m[1],
    reversed: /^reversed\b/.test(m[2].trim()),
  }));
}

// The decision log is DESIGN.md §2 only; other tables (the §6.1 audit checklist) reuse "D1"-style ids.
export function decisionLog(design: string): string {
  const start = design.indexOf('\n## 2. Decision log');
  const end = design.indexOf('\n## 3.', start);
  if (start < 0 || end < 0) throw new Error('DESIGN.md §2 decision log not found');
  return design.slice(start, end);
}

// Index lines: "- D12 · rule".
export function indexLines(index: string): { id: string; text: string }[] {
  return [...index.matchAll(/^- (D\d+) · (.+)$/gm)].map((m) => ({ id: m[1], text: m[2] }));
}

const design = readFileSync(join(repoRoot, 'docs', 'DESIGN.md'), 'utf8');
const index = readFileSync(join(repoRoot, 'docs', 'DECISIONS.md'), 'utf8');

describe('parsers', () => {
  it('reads ids and reversed status from log rows, not from mentions in the text', () => {
    const log = [
      '| # | Decision | Status |',
      '|---|---|---|',
      '| D1 | plain, see D2 | ✅ |',
      '| D2 | old rule | reversed by D3 |',
      '| D3 | `a \\| b` (reverses D2) | proposed |',
    ].join('\n');
    expect(logRows(log)).toEqual([
      { id: 'D1', reversed: false },
      { id: 'D2', reversed: true },
      { id: 'D3', reversed: false },
    ]);
  });

  it('takes the decision log from §2 only', () => {
    const doc = '## 1. Intro\n| D9 | other | x |\n## 2. Decision log\n| D1 | a | ✅ |\n## 3. Next\n| D2 | audit | — |\n';
    expect(logRows(decisionLog(doc)).map((r) => r.id)).toEqual(['D1']);
  });

  it('reads index lines only in the "- Dn · rule" shape', () => {
    expect(indexLines('- D1 · one\nD2 · no dash\n- D3 · three')).toEqual([
      { id: 'D1', text: 'one' },
      { id: 'D3', text: 'three' },
    ]);
  });
});

describe('decision index (docs/DECISIONS.md)', () => {
  const rows = logRows(decisionLog(design));
  const lines = indexLines(index);

  it('the decision log is found', () => {
    expect(rows.length).toBeGreaterThan(100);
  });

  it('has one line per decision, in log order', () => {
    expect(lines.map((l) => l.id)).toEqual(rows.map((r) => r.id));
  });

  it('marks every reversed decision as reversed, and no other', () => {
    const marked = lines.filter((l) => /^reversed by D\d+/.test(l.text)).map((l) => l.id);
    expect(marked).toEqual(rows.filter((r) => r.reversed).map((r) => r.id));
  });

  it('keeps each line to one line of rule', () => {
    const long = lines.filter((l) => l.text.length > 240).map((l) => l.id);
    expect(long).toEqual([]);
  });
});
