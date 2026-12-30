import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { REPO_ROOT, SRC_DIR, listSourceFiles } from './source-files';

const OWNER = path.join(SRC_DIR, 'utils/error-handler.ts');
const MANUAL_THROW = /throw\s+new\s+KingOfTimeError\([^;]*?ErrorCodes\.ELEMENT_NOT_FOUND/g;

describe('element not found owner', () => {
  it('throws ELEMENT_NOT_FOUND errors only through handleElementNotFound()', () => {
    const offenders = listSourceFiles(SRC_DIR)
      .filter((file) => file !== OWNER)
      .flatMap((file) => {
        const matches = fs.readFileSync(file, 'utf-8').match(MANUAL_THROW) ?? [];
        return matches.length > 0 ? [`${path.relative(REPO_ROOT, file)} (${matches.length})`] : [];
      });

    expect(
      offenders,
      `call handleElementNotFound() from src/utils/error-handler.ts instead of constructing ELEMENT_NOT_FOUND errors by hand: ${offenders.join(', ')}`
    ).toEqual([]);
  });
});
