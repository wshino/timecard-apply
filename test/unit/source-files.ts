import * as fs from 'fs';
import * as path from 'path';

export const REPO_ROOT = path.join(__dirname, '../..');
export const SRC_DIR = path.join(REPO_ROOT, 'src');

export function listSourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return listSourceFiles(full);
    return entry.name.endsWith('.ts') ? [full] : [];
  });
}
