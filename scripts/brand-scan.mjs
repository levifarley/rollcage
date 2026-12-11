// SPDX-License-Identifier: MIT
// Brand-leak scan (D35, ADR 0008): the product name and legacy names may appear only in brand.json and the
// allowlist below. Generated files (README.md) are allowed here because a freshness test compares them to a render.
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

// Exact file paths, or folder prefixes ending in "/". Paths are relative to the repo root, "/"-separated.
// The private state folder (brand.stateDir) is added from brand.json, so the name isn't written here.
export const ALLOWLIST = [
  'brand.json',
  'LICENSE',
  'CHANGELOG.md',
  '.gitignore', // names the state folder; a rename edits it by the runbook
  'README.md', // generated, checked against a fresh render
  'package-lock.json', // npm writes the folder name into it
  'NOTES.md', // design record
  'CLAUDE.md', // design record
  'docs/', // design record: DESIGN, PLAN, ADRs, practices
  '.claude/', // the owner's dev tooling, not shipped
  '.git/',
  'node_modules/',
  'coverage/',
];

function isAllowed(rel, brand) {
  const entries = [...ALLOWLIST, `${brand.stateDir}/`];
  return entries.some((entry) => (entry.endsWith('/') ? rel.startsWith(entry) : rel === entry));
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function* walk(root, dir, brand) {
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    const rel = relative(root, abs).split(sep).join('/');
    const stat = lstatSync(abs);
    if (stat.isDirectory()) {
      if (!isAllowed(`${rel}/`, brand)) yield* walk(root, abs, brand);
    } else if (stat.isFile() && !isAllowed(rel, brand)) {
      yield { abs, rel };
    }
    // Symlinks, devices and sockets are skipped: they are not repo content.
  }
}

/** Returns every brand-string occurrence outside the allowlist, as { file, line, match }. */
export function findLeaks(root, brand) {
  const words = [brand.name, brand.id, ...(brand.legacyNames ?? [])].filter(Boolean);
  const pattern = new RegExp([...new Set(words)].map(escapeRegExp).join('|'), 'gi');
  const leaks = [];
  for (const { abs, rel } of walk(root, root, brand)) {
    const lines = readFileSync(abs, 'utf8').split('\n');
    lines.forEach((text, i) => {
      for (const m of text.matchAll(pattern)) leaks.push({ file: rel, line: i + 1, match: m[0] });
    });
  }
  return leaks.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = process.cwd();
  const brand = JSON.parse(readFileSync(join(root, 'brand.json'), 'utf8'));
  const leaks = findLeaks(root, brand);
  for (const l of leaks) console.error(`${l.file}:${l.line}: brand string "${l.match}" outside brand.json`);
  process.exitCode = leaks.length ? 1 : 0;
}
