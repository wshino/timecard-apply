import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { REPO_ROOT, SRC_DIR, listSourceFiles } from './source-files';

const OWNER = path.join(SRC_DIR, 'utils/network-error.ts');

describe('network error owner', () => {
  it('keeps network error pattern matching in src/utils/network-error.ts', () => {
    const offenders = listSourceFiles(SRC_DIR)
      .filter((file) => file !== OWNER)
      .filter((file) => /net::|NS_ERROR_/.test(fs.readFileSync(file, 'utf-8')))
      .map((file) => path.relative(REPO_ROOT, file));

    expect(
      offenders,
      `use isNetworkError() from src/utils/network-error.ts instead of repeating network error patterns: ${offenders.join(', ')}`
    ).toEqual([]);
  });
});
