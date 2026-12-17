import { useCallback, useEffect, useRef, useState } from 'react';
import { MarkdownFile } from '../types';
import { FileSystemService } from '../services/fileSystemService';
import { SearchDocument } from '../utils/fullTextSearch';

export interface IndexStatus {
  state: 'idle' | 'indexing' | 'ready';
  done: number;
  total: number;
}

const BATCH = 20;

/**
 * Keeps the text of all Markdown files in memory for full-text search.
 * The index is built on demand (first call to `ensureIndex`) and rebuilt when
 * the set of files changes; single entries can be refreshed with `updateDocument`.
 */
export function useFullTextSearch(files: MarkdownFile[]) {
  const [documents, setDocuments] = useState<SearchDocument[]>([]);
  const [status, setStatus] = useState<IndexStatus>({ state: 'idle', done: 0, total: 0 });
  const builtFor = useRef<MarkdownFile[] | null>(null);
  const runId = useRef(0);

  const build = useCallback(async () => {
    const id = ++runId.current;
    const markdown = files.filter((f) => f.type === 'markdown');
    builtFor.current = files;
    setStatus({ state: 'indexing', done: 0, total: markdown.length });

    const docs: SearchDocument[] = [];
    for (let i = 0; i < markdown.length; i += BATCH) {
      const batch = markdown.slice(i, i + BATCH);
      const texts = await Promise.all(
        batch.map((f) =>
          FileSystemService.readMarkdownFileContent(f).catch((e) => {
            console.warn('Full-text search: could not read', f.path, e);
            return null;
          }),
        ),
      );
      if (id !== runId.current) return; // superseded by a newer build
      batch.forEach((f, j) => {
        const text = texts[j];
        if (text != null) docs.push({ path: f.path, name: f.name, text });
      });
      setStatus({ state: 'indexing', done: Math.min(i + BATCH, markdown.length), total: markdown.length });
      // Let the UI breathe between batches.
      await new Promise((r) => setTimeout(r, 0));
    }
    if (id !== runId.current) return;
    setDocuments(docs);
    setStatus({ state: 'ready', done: markdown.length, total: markdown.length });
  }, [files]);

  /** Build the index unless it is current (or being built) for these files. */
  const ensureIndex = useCallback(() => {
    if (builtFor.current !== files) void build();
  }, [build, files]);

  /** Force a full re-read of all files. */
  const rebuild = useCallback(() => {
    void build();
  }, [build]);

  /** Replace the text of one file, e.g. after it was (re)loaded in the viewer. */
  const updateDocument = useCallback((path: string, text: string) => {
    setDocuments((docs) => {
      const i = docs.findIndex((d) => d.path === path);
      if (i < 0 || docs[i]!.text === text) return docs;
      const next = docs.slice();
      next[i] = { ...docs[i]!, text };
      return next;
    });
  }, []);

  // Folder changed while an index exists: drop it, so the next search rebuilds.
  useEffect(() => {
    if (builtFor.current && builtFor.current !== files) {
      runId.current++;
      builtFor.current = null;
      setDocuments([]);
      setStatus({ state: 'idle', done: 0, total: 0 });
    }
  }, [files]);

  return { documents, status, ensureIndex, rebuild, updateDocument };
}
