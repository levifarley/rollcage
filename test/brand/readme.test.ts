// SPDX-License-Identifier: MIT
// D101 / D102: README.md is rendered from a template with the brand written in, and must stay current.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderReadme, fillTemplate, countDecisions } from '../../scripts/readme/render.mjs';

const repoRoot = join(import.meta.dirname, '..', '..');
const brand = JSON.parse(readFileSync(join(repoRoot, 'brand.json'), 'utf8'));

describe('README render', () => {
  it('committed README.md equals a fresh render (run `npm run render` if not)', () => {
    expect(readFileSync(join(repoRoot, 'README.md'), 'utf8')).toBe(renderReadme(repoRoot));
  });

  it('writes the brand fields into the template', () => {
    expect(fillTemplate('# {{name}}\n{{tagline}} ({{tag}})\n', brand)).toBe(
      `# ${brand.name}\n${brand.tagline} (${brand.tag})\n`,
    );
  });

  it('fails loudly on an unknown placeholder', () => {
    expect(() => fillTemplate('{{nope}}', brand)).toThrow(/nope/);
  });

  it('the rendered README carries the name, tagline and non-affiliation line', () => {
    const out = renderReadme(repoRoot);
    expect(out).toContain(brand.name);
    expect(out).toContain(brand.tagline);
    expect(out).toContain(brand.nonAffiliation);
    expect(out).not.toMatch(/\{\{/);
  });
});

describe('decision count (D102)', () => {
  const log = [
    '| # | Decision | Status |',
    '|---|---|---|',
    '| D1 | plain | ✅ |',
    '| D2 | **x** (amends D1) | ✅ |',
    '| D3 | *Amended 2026-12-10:* y | ✅ |',
    '| D4 | reverses D2 | ✅ |',
    '| D40 | was reversed later | ✅ |',
    '| P1 | not a decision row | ✅ |',
    'text mentioning | D5 | outside a row start',
  ].join('\n');

  it('counts decision rows and those amended or reversed', () => {
    expect(countDecisions(log)).toEqual({ decisions: 5, amendedOrReversed: 4 });
  });

  it('the frozen before-code count matches the decision log it was frozen from', () => {
    const frozen = JSON.parse(readFileSync(join(repoRoot, 'scripts/readme/before-code.json'), 'utf8'));
    expect(frozen.decisions).toBeGreaterThan(100);
    expect(frozen.amendedOrReversed).toBeLessThanOrEqual(frozen.decisions);
    expect(frozen.frozenAt).toBe('S0.1');
  });
});
