import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

const REPO_ROOT = path.join(__dirname, '../..');
const SRC_DIR = path.join(REPO_ROOT, 'src');
const ENTRY = path.join(SRC_DIR, 'timecard-apply.ts');

function listSourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return listSourceFiles(full);
    return entry.name.endsWith('.ts') ? [full] : [];
  });
}

function collectImports(start: string): Set<string> {
  const seen = new Set<string>();
  const stack = [start];
  while (stack.length > 0) {
    const file = stack.pop() as string;
    if (seen.has(file)) continue;
    seen.add(file);
    const source = fs.readFileSync(file, 'utf-8');
    for (const match of source.matchAll(/from\s+['"](\.[^'"]+)['"]/g)) {
      const resolved = path.resolve(path.dirname(file), match[1]);
      const candidate = resolved.endsWith('.ts') ? resolved : `${resolved}.ts`;
      if (fs.existsSync(candidate)) stack.push(candidate);
    }
  }
  return seen;
}

describe('entry wiring', () => {
  it('imports every module under src/ from src/timecard-apply.ts', () => {
    const reachable = collectImports(ENTRY);
    const orphans = listSourceFiles(SRC_DIR)
      .filter((file) => !reachable.has(file))
      .map((file) => path.relative(REPO_ROOT, file));

    expect(
      orphans,
      `wire these modules into src/timecard-apply.ts or delete them: ${orphans.join(', ')}`
    ).toEqual([]);
  });
});
