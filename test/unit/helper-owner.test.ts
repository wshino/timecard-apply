import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { REPO_ROOT, listSourceFiles } from './source-files';

const UNIT_DIR = path.join(REPO_ROOT, 'test/unit');
const SHARED = 'test/unit/source-files.ts';

function unitFiles(): string[] {
  return listSourceFiles(UNIT_DIR).filter((file) => file !== path.join(UNIT_DIR, 'source-files.ts'));
}

function topLevelFunctions(file: string): string[] {
  const source = fs.readFileSync(file, 'utf-8');
  return [...source.matchAll(/^(?:export\s+)?(?:async\s+)?function\s+([A-Za-z0-9_]+)\s*\(/gm)].map((match) => match[1]);
}

describe('test helper ownership', () => {
  it('does not redefine the same helper function across unit test files and shared helpers', () => {
    const owners = new Map<string, string[]>();
    for (const file of unitFiles()) {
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
      `import the shared helper from ${SHARED} instead of redefining it:\n${detail}`
    ).toEqual([]);
  });

  it('imports shared path constants and the source walker from test/unit/source-files.ts', () => {
    const offenders: string[] = [];
    for (const file of unitFiles()) {
      const source = fs.readFileSync(file, 'utf-8');
      const rel = path.relative(REPO_ROOT, file);
      for (const name of ['REPO_ROOT', 'SRC_DIR']) {
        if (new RegExp(`^(?:export\\s+)?const\\s+${name}\\b`, 'm').test(source)) {
          offenders.push(`${rel}: redefines ${name}`);
        }
      }
      if (/\breaddirSync\s*\(/.test(source)) {
        offenders.push(`${rel}: walks files with readdirSync instead of listSourceFiles()`);
      }
    }

    expect(
      offenders,
      `import REPO_ROOT, SRC_DIR and listSourceFiles() from ${SHARED} instead of redefining or re-walking:\n${offenders.join('\n')}`
    ).toEqual([]);
  });
});
