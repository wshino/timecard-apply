import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { REPO_ROOT, SRC_DIR, listSourceFiles } from './source-files';

const OWNER = path.join(SRC_DIR, 'utils/retry.ts');

describe('retry options owner', () => {
  it('maps config retry settings to withRetry options only in src/utils/retry.ts', () => {
    const offenders = listSourceFiles(SRC_DIR)
      .filter((file) => file !== OWNER)
      .filter((file) =>
        /config\.maxRetries|config\.retryDelayMs|config\.retryBackoffFactor/.test(fs.readFileSync(file, 'utf-8'))
      )
      .map((file) => path.relative(REPO_ROOT, file));

    expect(
      offenders,
      `use retryOptionsFromConfig() from src/utils/retry.ts instead of mapping retry settings by hand: ${offenders.join(', ')}`
    ).toEqual([]);
  });
});
