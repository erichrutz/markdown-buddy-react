/**
 * Path of a file tree node relative to the opened folder. Depending on how the
 * folder was picked, tree paths may or may not start with the folder's own name.
 */
export function relativeToFolder(nodePath: string, folderName: string | null | undefined): string {
  if (folderName && nodePath.startsWith(`${folderName}/`)) {
    return nodePath.slice(folderName.length + 1);
  }
  return nodePath;
}
