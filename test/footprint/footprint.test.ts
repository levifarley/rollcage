// SPDX-License-Identifier: MIT
// D36 / §3.5: the product writes only inside its footprint, and uninstall leaves HOME byte-identical.
// Scaffold for S0.1: the fixture HOME and the snapshot/diff/allowlist helpers. Install and uninstall arrive later.
import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { makeFixtureHome, snapshotTree, diffSnapshots, outsideFootprint } from './footprint.ts';

const repoRoot = join(import.meta.dirname, '..', '..');
const brand = JSON.parse(readFileSync(join(repoRoot, 'brand.json'), 'utf8'));

describe('footprint fixture HOME', () => {
  it('has a shell rc, a git config and a user statusLine', () => {
    const home = makeFixtureHome();
    expect(readFileSync(join(home, '.bashrc'), 'utf8')).toMatch(/PS1=/);
    expect(readFileSync(join(home, '.gitconfig'), 'utf8')).toMatch(/\[user\]/);
    const settings = JSON.parse(readFileSync(join(home, '.claude', 'settings.json'), 'utf8'));
    expect(settings.statusLine).toEqual({ type: 'command', command: expect.any(String) });
  });
});

describe('snapshot diff', () => {
  it('is empty when nothing changed', () => {
    const home = makeFixtureHome();
    expect(diffSnapshots(snapshotTree(home), snapshotTree(home))).toEqual([]);
  });

  it('reports changed, added and removed files', () => {
    const home = makeFixtureHome();
    const before = snapshotTree(home);
    writeFileSync(join(home, '.bashrc'), 'changed\n');
    rmSync(join(home, '.gitconfig'));
    mkdirSync(join(home, 'new'));
    writeFileSync(join(home, 'new', 'file'), 'x');
    expect(diffSnapshots(before, snapshotTree(home))).toEqual([
      { path: '.bashrc', change: 'changed' },
      { path: '.gitconfig', change: 'removed' },
      { path: 'new/file', change: 'added' },
    ]);
  });
});

describe('footprint allowlist (D36)', () => {
  it('accepts Claude settings and the product folder, rejects everything else', () => {
    const changes = [
      { path: '.claude/settings.json', change: 'changed' as const },
      { path: `.claude/${brand.id}/config.json`, change: 'added' as const },
      { path: '.bashrc', change: 'changed' as const },
      { path: '.gitconfig', change: 'changed' as const },
      { path: `.claude/${brand.id}x/y`, change: 'added' as const },
    ];
    expect(outsideFootprint(changes, brand).map((c) => c.path)).toEqual([
      '.bashrc',
      '.gitconfig',
      `.claude/${brand.id}x/y`,
    ]);
  });

  it.todo('install + setup on the fixture HOME change only paths inside the footprint');
  it.todo('uninstall leaves every fixture HOME file byte-identical');
});
