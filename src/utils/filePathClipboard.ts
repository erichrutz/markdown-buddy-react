/**
 * Helpers for copying file names/paths from the file tree.
 *
 * Browsers never expose the absolute location of a picked folder, so the user
 * tells us once where the opened folder lives on disk. That base path is
 * remembered per folder name in localStorage.
 */

const STORAGE_KEY = 'markdownBuddy.folderBasePaths';

function readMap(): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getFolderBasePath(folderName: string): string | null {
  return readMap()[folderName] || null;
}

export function setFolderBasePath(folderName: string, basePath: string | null): void {
  const map = readMap();
  if (basePath && basePath.trim()) map[folderName] = basePath.trim();
  else delete map[folderName];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}

/**
 * Path of a tree node relative to the opened folder. Depending on how the folder
 * was picked, tree paths may or may not start with the folder's own name.
 */
export function relativeToFolder(nodePath: string, folderName: string | null | undefined): string {
  if (folderName && nodePath.startsWith(`${folderName}/`)) {
    return nodePath.slice(folderName.length + 1);
  }
  return nodePath;
}

/** Join the folder's absolute location with a folder-relative path, keeping the base's separator style. */
export function joinAbsolutePath(basePath: string, relativePath: string): string {
  const sep = basePath.includes('\\') && !basePath.includes('/') ? '\\' : '/';
  const base = basePath.replace(/[\\/]+$/, '');
  if (!relativePath) return base;
  return `${base}${sep}${relativePath.split('/').join(sep)}`;
}
