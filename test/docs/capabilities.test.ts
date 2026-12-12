// SPDX-License-Identifier: MIT
// S0.0 (D133): docs/CAPABILITIES.md maps what Claude Code exposes. Every area has a section, every entry
// names its source (a docs URL or a local probe), and the plan-impact list exists.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const repoRoot = join(import.meta.dirname, '..', '..');
const mapPath = join(repoRoot, 'docs', 'CAPABILITIES.md');

export const AREAS = [
  '1. Hook events',
  '2. Tools and their inputs',
  '3. Settings and managed settings',
  '4. Plugin parts',
  '5. CLI',
  '6. Agent SDK',
  '7. Session files on disk',
  '8. Telemetry',
  '9. Statusline input',
  '10. Live usage tracking',
];

// The body of a "## <title>" section, up to the next "## " heading.
export function section(doc: string, title: string): string | undefined {
  const lines = doc.split('\n');
  const start = lines.findIndex((l) => l.trim() === `## ${title}`);
  if (start < 0) return undefined;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => l.startsWith('## '));
  return (end < 0 ? rest : rest.slice(0, end)).join('\n');
}

// Data rows of the capability tables: | Capability | What | Plugin can | Plan impact | Source |
export function rows(body: string): string[][] {
  return body
    .split('\n')
    .filter((l) => l.startsWith('|'))
    .map((l) => l.replace(/\\\|/g, '\u0000').split('|').slice(1, -1).map((c) => c.trim()))
    .filter((cells) => cells[0] !== 'Capability' && !/^:?-+:?$/.test(cells[0] ?? ''));
}

export function badSources(body: string): string[] {
  return rows(body)
    .filter((cells) => {
      const source = cells[4] ?? '';
      return !/(https?:\/\/|probe:)/.test(source);
    })
    .map((cells) => cells[0] ?? '(empty)');
}

describe('docs/CAPABILITIES.md (D133)', () => {
  it('exists', () => {
    expect(existsSync(mapPath)).toBe(true);
  });

  const doc = existsSync(mapPath) ? readFileSync(mapPath, 'utf8') : '';

  it.each(AREAS)('has a "## %s" section with rows', (area) => {
    const body = section(doc, area);
    expect(body, `missing section ${area}`).toBeDefined();
    expect(rows(body ?? '').length).toBeGreaterThan(0);
  });

  it('every row has five cells and a source (URL or probe:)', () => {
    for (const area of AREAS) {
      const body = section(doc, area) ?? '';
      for (const cells of rows(body)) expect(cells.length, `${area}: ${cells[0]}`).toBe(5);
      expect(badSources(body), area).toEqual([]);
    }
  });

  it('ends with a non-empty "## Plan impact" list', () => {
    const body = section(doc, 'Plan impact') ?? '';
    expect(body.split('\n').filter((l) => /^\s*- /.test(l)).length).toBeGreaterThan(0);
  });

  it('holds no absolute home paths', () => {
    expect(doc).not.toMatch(/\/home\/|\/Users\//);
  });
});

describe('badSources', () => {
  it('flags a row whose source is neither a URL nor a probe', () => {
    const body = '| Capability | What | Can | Impact | Source |\n|---|---|---|---|---|\n| X | a | b | c | memory |';
    expect(badSources(body)).toEqual(['X']);
  });
});
