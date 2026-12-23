import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { REPO_ROOT, SRC_DIR, listSourceFiles } from './source-files';

function envVarsReadInSources(): string[] {
  const names = new Set<string>();
  for (const file of listSourceFiles(SRC_DIR)) {
    const source = fs.readFileSync(file, 'utf-8');
    for (const match of source.matchAll(/process\.env\.([A-Z][A-Z0-9_]*)/g)) {
      names.add(match[1]);
    }
  }
  return [...names].sort();
}

function envVarsDocumentedInExample(): Set<string> {
  const documented = new Set<string>();
  for (const line of fs.readFileSync(path.join(REPO_ROOT, '.env.example'), 'utf-8').split('\n')) {
    const match = line.trim().match(/^(?:#\s*)?([A-Z][A-Z0-9_]*)=/);
    if (match) documented.add(match[1]);
  }
  return documented;
}

describe('env docs', () => {
  it('documents every process.env variable read in src/ in .env.example', () => {
    const documented = envVarsDocumentedInExample();
    const undocumented = envVarsReadInSources().filter((name) => !documented.has(name));

    expect(
      undocumented,
      `add these variables to .env.example: ${undocumented.join(', ')}`
    ).toEqual([]);
  });
});
