// SPDX-License-Identifier: MIT
// D178: the product domain lives in brand.json as `homepage` (D35: the name lives only there).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const brand = JSON.parse(readFileSync(join(import.meta.dirname, '..', '..', 'brand.json'), 'utf8'));

describe('brand homepage', () => {
  it('is an https URL whose host carries the brand id', () => {
    expect(typeof brand.homepage).toBe('string');
    const url = new URL(brand.homepage);
    expect(url.protocol).toBe('https:');
    expect(url.hostname).toContain(brand.id);
  });
});
