import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { REPO_ROOT } from './source-files';

const UNIT_DIR = path.join(REPO_ROOT, 'test/unit');

function topLevelFunctions(file: string): string[] {
  const source = fs.readFileSync(file, 'utf-8');
  return [...source.matchAll(/^function\s+([A-Za-z0-9_]+)\s*\(/gm)].map((match) => match[1]);
}

describe('test helper ownership', () => {
  it('does not redefine the same helper function in more than one unit test file', () => {
    const owners = new Map<string, string[]>();
    for (const name of fs.readdirSync(UNIT_DIR)) {
      if (!name.endsWith('.test.ts')) continue;
      const file = path.join(UNIT_DIR, name);
      for (const fn of topLevelFunctions(file)) {
        owners.set(fn, [...(owners.get(fn) ?? []), path.relative(REPO_ROOT, file)]);
      }
    }

    const duplicates = [...owners.entries()].filter(([, files]) => files.length > 1);
    const detail = duplicates
      .map(([name, files]) => `${name}: ${files.join(', ')}`)
      .join('\n');

    expect(
      duplicates.map(([name]) => name),
      `import the shared helper from test/unit/source-files.ts instead of redefining it:\n${detail}`
    ).toEqual([]);
  });
});
