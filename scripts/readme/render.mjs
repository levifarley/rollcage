// SPDX-License-Identifier: MIT
// README render (D101, D102): template.md + brand.json → README.md. `--write` updates the file; the test suite
// fails when the committed README differs from a fresh render. `--freeze` records the before-code decision count.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

/** Replaces {{field}} with the brand's string field; an unknown or non-string field throws. */
export function fillTemplate(template, brand) {
  return template.replace(/\{\{\s*([A-Za-z]+)\s*\}\}/g, (_, key) => {
    if (typeof brand[key] !== 'string') throw new Error(`README template: unknown placeholder {{${key}}}`);
    return brand[key];
  });
}

export function renderReadme(root) {
  const brand = JSON.parse(readFileSync(join(root, 'brand.json'), 'utf8'));
  return fillTemplate(readFileSync(join(here, 'template.md'), 'utf8'), brand);
}

/** D102: decision rows start with "| D<n> |"; amended or reversed = the row mentions amend(ed|s) or revers(es|ed). */
export function countDecisions(designText) {
  const rows = designText.split('\n').filter((line) => /^\| D\d+ \|/.test(line));
  const amendedOrReversed = rows.filter((row) => /\b(amended|amends|reverses|reversed)\b/i.test(row)).length;
  return { decisions: rows.length, amendedOrReversed };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = join(here, '..', '..');
  if (process.argv.includes('--write')) writeFileSync(join(root, 'README.md'), renderReadme(root));
  if (process.argv.includes('--freeze')) {
    const counts = countDecisions(readFileSync(join(root, 'docs', 'DESIGN.md'), 'utf8'));
    writeFileSync(join(here, 'before-code.json'), `${JSON.stringify({ ...counts, frozenAt: 'S0.1' }, null, 2)}\n`);
  }
}
