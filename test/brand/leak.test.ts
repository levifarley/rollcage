// SPDX-License-Identifier: MIT
// D35 / ADR 0008: the product name lives only in brand.json (plus a short allowlist).
import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { findLeaks } from '../../scripts/brand-scan.mjs';

const repoRoot = join(import.meta.dirname, '..', '..');
const brand = JSON.parse(readFileSync(join(repoRoot, 'brand.json'), 'utf8'));

function fixtureRepo(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'brand-scan-'));
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
  return root;
}

describe('brand leak scan', () => {
  it('finds no brand string in this repo outside brand.json and the allowlist', () => {
    expect(findLeaks(repoRoot, brand)).toEqual([]);
  });

  it('flags a planted brand string with its file and line', () => {
    const root = fixtureRepo({
      'brand.json': JSON.stringify(brand),
      'src/x.ts': `const a = 1;\nconst n = "${brand.name}";\n`,
    });
    expect(findLeaks(root, brand)).toEqual([{ file: 'src/x.ts', line: 2, match: brand.name }]);
  });

  it('matches regardless of case', () => {
    const root = fixtureRepo({ 'skills/a.md': `run /${brand.id.toUpperCase()}:doctor\n` });
    expect(findLeaks(root, brand)).toEqual([
      { file: 'skills/a.md', line: 1, match: brand.id.toUpperCase() },
    ]);
  });

  it('flags legacy names too', () => {
    const root = fixtureRepo({ 'rules/core.md': 'see OldName docs\n' });
    expect(findLeaks(root, { ...brand, legacyNames: ['oldname'] })).toEqual([
      { file: 'rules/core.md', line: 1, match: 'OldName' },
    ]);
  });

  it('allows brand.json, the design record and the other allowlisted paths', () => {
    const text = `${brand.name}\n`;
    const root = fixtureRepo({
      'brand.json': text,
      'LICENSE': text,
      'CHANGELOG.md': text,
      '.gitignore': text,
      'NOTES.md': text,
      'CLAUDE.md': text,
      'README.md': text,
      'package-lock.json': text,
      'docs/DESIGN.md': text,
      'docs/adr/0001-x.md': text,
      '.claude/skills/a/SKILL.md': text,
      [`${brand.stateDir}/journal.md`]: text,
      'node_modules/pkg/index.js': text,
    });
    expect(findLeaks(root, brand)).toEqual([]);
  });

  it('does not treat a lookalike path as allowlisted', () => {
    const root = fixtureRepo({ 'docsx/a.md': `${brand.name}\n`, 'src/LICENSE.ts': `${brand.name}\n` });
    expect(findLeaks(root, brand).map((l) => l.file).sort()).toEqual(['docsx/a.md', 'src/LICENSE.ts']);
  });
});
