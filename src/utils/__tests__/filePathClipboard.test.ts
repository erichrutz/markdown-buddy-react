import { describe, it, expect } from 'vitest';
import { relativeToFolder } from '../filePathClipboard';

describe('relativeToFolder', () => {
  it('strips the folder name prefix when present', () => {
    expect(relativeToFolder('docs/a/b.md', 'docs')).toBe('a/b.md');
    expect(relativeToFolder('a/b.md', 'docs')).toBe('a/b.md');
    expect(relativeToFolder('docs2/b.md', 'docs')).toBe('docs2/b.md');
  });
});
