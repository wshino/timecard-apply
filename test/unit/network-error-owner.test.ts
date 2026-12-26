import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

const REPO_ROOT = path.join(__dirname, '../..');
const SRC_DIR = path.join(REPO_ROOT, 'src');
const OWNER = path.join(SRC_DIR, 'utils/network-error.ts');

describe('network error owner', () => {
  it('keeps network error pattern matching in src/utils/network-error.ts', () => {
    const offenders = (fs.readdirSync(SRC_DIR, { recursive: true }) as string[])
      .filter((entry) => entry.endsWith('.ts'))
      .map((entry) => path.join(SRC_DIR, entry))
      .filter((file) => file !== OWNER)
      .filter((file) => /net::|NS_ERROR_/.test(fs.readFileSync(file, 'utf-8')))
      .map((file) => path.relative(REPO_ROOT, file));

    expect(
      offenders,
      `use isNetworkError() from src/utils/network-error.ts instead of repeating network error patterns: ${offenders.join(', ')}`
    ).toEqual([]);
  });
});
