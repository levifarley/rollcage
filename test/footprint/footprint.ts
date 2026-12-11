// SPDX-License-Identifier: MIT
// Footprint helpers (D36): a fixture HOME, a content snapshot, a diff, and the allowlist check.
import { createHash } from 'node:crypto';
import { lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export type Change = { path: string; change: 'added' | 'removed' | 'changed' };
type Brand = { id: string };

/** A temp HOME with a customised shell rc, a git config and a user statusLine, as a real user would have. */
export function makeFixtureHome(): string {
  const home = mkdtempSync(join(tmpdir(), 'footprint-home-'));
  const files: Record<string, string> = {
    '.bashrc': 'export PS1="\\w \\$ "\nalias ll="ls -l"\n',
    '.gitconfig': '[user]\n\tname = Fixture User\n\temail = fixture@example.invalid\n',
    '.claude/settings.json': `${JSON.stringify({ statusLine: { type: 'command', command: '~/bin/my-status' } }, null, 2)}\n`,
  };
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(join(home, rel, '..'), { recursive: true });
    writeFileSync(join(home, rel), text);
  }
  return home;
}

/** Map of "/"-separated relative path → sha256 of the bytes, for every regular file under dir. */
export function snapshotTree(dir: string, prefix = ''): Map<string, string> {
  const out = new Map<string, string>();
  for (const name of readdirSync(dir).sort()) {
    const abs = join(dir, name);
    const rel = prefix ? `${prefix}/${name}` : name;
    const stat = lstatSync(abs);
    if (stat.isDirectory()) {
      for (const [k, v] of snapshotTree(abs, rel)) out.set(k, v);
    } else if (stat.isFile()) {
      out.set(rel, createHash('sha256').update(readFileSync(abs)).digest('hex'));
    }
  }
  return out;
}

export function diffSnapshots(before: Map<string, string>, after: Map<string, string>): Change[] {
  const paths = [...new Set([...before.keys(), ...after.keys()])].sort();
  const changes: Change[] = [];
  for (const path of paths) {
    if (!after.has(path)) changes.push({ path, change: 'removed' });
    else if (!before.has(path)) changes.push({ path, change: 'added' });
    else if (before.get(path) !== after.get(path)) changes.push({ path, change: 'changed' });
  }
  return changes;
}

/** The changes that fall outside the D36 footprint: Claude settings and the product's own folder. */
export function outsideFootprint(changes: Change[], brand: Brand): Change[] {
  const allowed = (p: string) => p === '.claude/settings.json' || p.startsWith(`.claude/${brand.id}/`);
  return changes.filter((c) => !allowed(c.path));
}
