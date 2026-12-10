import { describe, it, expect, beforeEach } from 'vitest';
import {
  getFolderBasePath,
  setFolderBasePath,
  relativeToFolder,
  joinAbsolutePath,
} from '../filePathClipboard';

describe('filePathClipboard', () => {
  beforeEach(() => localStorage.clear());

  it('strips the folder name prefix when present', () => {
    expect(relativeToFolder('docs/a/b.md', 'docs')).toBe('a/b.md');
    expect(relativeToFolder('a/b.md', 'docs')).toBe('a/b.md');
    expect(relativeToFolder('docs2/b.md', 'docs')).toBe('docs2/b.md');
  });

  it('joins with forward slashes for POSIX bases', () => {
    expect(joinAbsolutePath('/Users/me/docs/', 'a/b.md')).toBe('/Users/me/docs/a/b.md');
  });

  it('joins with backslashes for Windows bases', () => {
    expect(joinAbsolutePath('C:\\Users\\me\\docs', 'a/b.md')).toBe('C:\\Users\\me\\docs\\a\\b.md');
  });

  it('remembers base paths per folder', () => {
    setFolderBasePath('docs', ' /Users/me/docs ');
    expect(getFolderBasePath('docs')).toBe('/Users/me/docs');
    expect(getFolderBasePath('other')).toBeNull();
    setFolderBasePath('docs', '');
    expect(getFolderBasePath('docs')).toBeNull();
  });
});
