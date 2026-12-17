/**
 * Full-text search over the Markdown sources of the opened folder, and
 * locating a hit inside the rendered document.
 */

export interface SearchDocument {
  path: string;
  name: string;
  text: string;
}

export interface SearchHit {
  /** 1-based line number in the source. */
  line: number;
  /** Shortened line text around the match. */
  snippet: string;
  /** Position of the match inside `snippet`. */
  matchStart: number;
  matchLength: number;
  /** 0-based index of this match among all matches in the document. */
  occurrence: number;
  /** Full source line, used to find the matching spot in the rendered page. */
  lineText: string;
  /** Offset of the match inside `lineText`. */
  column: number;
}

export interface FileHits {
  path: string;
  name: string;
  /** Total number of matches in this file (may exceed hits.length). */
  total: number;
  hits: SearchHit[];
}

export interface SearchResult {
  files: FileHits[];
  totalHits: number;
  /** True when hits were dropped because of the overall limit. */
  truncated: boolean;
}

export const MIN_QUERY_LENGTH = 2;
const SNIPPET_BEFORE = 14;
const SNIPPET_MAX = 140;

function makeSnippet(lineText: string, column: number, length: number) {
  const indent = lineText.length - lineText.trimStart().length;
  let start = Math.max(indent, column - SNIPPET_BEFORE);
  // Start at a word boundary when cutting.
  if (start > indent) {
    const space = lineText.lastIndexOf(' ', start);
    if (space >= indent && column - space <= SNIPPET_BEFORE + 6) start = space + 1;
  }
  const prefix = start > indent ? '…' : '';
  let end = Math.min(lineText.length, start + SNIPPET_MAX);
  if (end < column + length) end = column + length;
  const suffix = end < lineText.length ? '…' : '';
  return {
    snippet: prefix + lineText.slice(start, end) + suffix,
    matchStart: prefix.length + (column - start),
  };
}

/**
 * Case-insensitive phrase search. Results are ordered by number of matches,
 * then by path. `maxHits` caps the number of hit entries over all files.
 */
export function searchDocuments(
  docs: SearchDocument[],
  query: string,
  maxHits = 1000,
): SearchResult {
  const q = query.trim().toLowerCase();
  if (q.length < MIN_QUERY_LENGTH) return { files: [], totalHits: 0, truncated: false };

  const files: FileHits[] = [];
  let totalHits = 0;
  let stored = 0;
  let truncated = false;

  for (const doc of docs) {
    const lines = doc.text.split('\n');
    const hits: SearchHit[] = [];
    let occurrence = 0;
    for (let i = 0; i < lines.length; i++) {
      const lineText = (lines[i] ?? '').replace(/\r$/, '');
      const lower = lineText.toLowerCase();
      let from = 0;
      let idx: number;
      while ((idx = lower.indexOf(q, from)) !== -1) {
        if (stored < maxHits) {
          hits.push({
            line: i + 1,
            ...makeSnippet(lineText, idx, q.length),
            matchLength: q.length,
            occurrence,
            lineText,
            column: idx,
          });
          stored++;
        } else {
          truncated = true;
        }
        occurrence++;
        from = idx + q.length;
      }
    }
    if (occurrence > 0) {
      files.push({ path: doc.path, name: doc.name, total: occurrence, hits });
      totalHits += occurrence;
    }
  }

  files.sort((a, b) => b.total - a.total || a.path.localeCompare(b.path));
  return { files, totalHits, truncated };
}

// ---------------------------------------------------------------------------
// Locating a hit in the rendered document
// ---------------------------------------------------------------------------

/** Strip common Markdown syntax so a source line can be compared with rendered text. */
function plain(text: string): string {
  return text
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~#>|]/g, '')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/**
 * Find the range in the rendered `root` that corresponds to `hit`.
 * Matches may span several text nodes (e.g. "foo **bar**").
 */
export function locateHit(root: HTMLElement, query: string, hit: SearchHit, sourceTotal: number): Range | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      node.parentElement?.closest('script, style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  const nodes: Text[] = [];
  const starts: number[] = [];
  let full = '';
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    nodes.push(n as Text);
    starts.push(full.length);
    full += (n as Text).data;
  }
  const lower = full.toLowerCase();

  const matches: number[] = [];
  for (let i = lower.indexOf(q); i !== -1; i = lower.indexOf(q, i + q.length)) matches.push(i);
  if (matches.length === 0) return null;

  let pick: number | undefined;
  if (matches.length === sourceTotal) {
    pick = matches[hit.occurrence];
  } else {
    // Source and rendered text differ (code fences, link URLs, diagrams …):
    // prefer the match whose surroundings look like the source line.
    const before = plain(hit.lineText.slice(0, hit.column)).trimStart().slice(-16);
    const after = plain(hit.lineText.slice(hit.column + hit.matchLength)).trimEnd().slice(0, 16);
    const around = (m: number) => lower.slice(Math.max(0, m - 80), m + q.length + 80).replace(/\s+/g, ' ');
    const scored = matches.map((m) => {
      const ctx = around(m);
      return (before && ctx.includes(before + q) ? 2 : 0) + (after && ctx.includes(q + after) ? 2 : 0) +
        (before.trim() && ctx.includes(before.trim()) ? 1 : 0) + (after.trim() && ctx.includes(after.trim()) ? 1 : 0);
    });
    const best = Math.max(...scored);
    if (best > 0) {
      // Among equally good candidates take the one closest to the expected position.
      const expected = (hit.occurrence / Math.max(1, sourceTotal)) * matches.length;
      let bestIdx = -1;
      scored.forEach((s, i) => {
        if (s === best && (bestIdx < 0 || Math.abs(i - expected) < Math.abs(bestIdx - expected))) bestIdx = i;
      });
      pick = matches[bestIdx];
    } else {
      const idx = Math.min(matches.length - 1, Math.round((hit.occurrence / Math.max(1, sourceTotal)) * matches.length));
      pick = matches[idx];
    }
  }
  if (pick === undefined) return null;

  const position = (offset: number, isEnd: boolean): [Text, number] | null => {
    for (let i = nodes.length - 1; i >= 0; i--) {
      const s = starts[i] ?? 0;
      if (offset > s || (!isEnd && offset === s)) {
        const node = nodes[i]!;
        return [node, Math.min(offset - s, node.data.length)];
      }
    }
    return nodes[0] ? [nodes[0], 0] : null;
  };
  const start = position(pick, false);
  const end = position(pick + q.length, true);
  if (!start || !end) return null;
  const range = document.createRange();
  range.setStart(start[0], start[1]);
  range.setEnd(end[0], end[1]);
  return range;
}
