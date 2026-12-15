import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function sourceFiles(directory: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      // Tests intentionally mention forbidden APIs to verify they are absent.
      if (entry.name === 'test' || entry.name === '__tests__') continue;
      files.push(...sourceFiles(path));
    } else if (/\.(ts|tsx|css)$/.test(entry.name)) files.push(path);
  }
  return files;
}

describe('privacy constraints', () => {
  it('contains no network APIs that could send student data', () => {
    const sources = sourceFiles('src').map((path) => readFileSync(path, 'utf8')).join('\n');
    for (const forbidden of ['fetch(', 'XMLHttpRequest', 'sendBeacon(', 'new WebSocket', 'axios']) {
      expect(sources).not.toContain(forbidden);
    }
  });

  it('contains no runtime third-party URLs', () => {
    const sources = sourceFiles('src').map((path) => readFileSync(path, 'utf8')).join('\n');
    const urls = sources.match(/https?:\/\/[^\s'"`)]+/g) ?? [];
    const unexpected = urls.filter((url) => !url.startsWith('http://www.w3.org/2000/svg'));
    expect(unexpected).toEqual([]);
  });
});
