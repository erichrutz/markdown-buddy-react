import { describe, it, expect } from 'vitest';
import { searchDocuments, locateHit } from '../fullTextSearch';

const docs = [
  { path: 'a.md', name: 'a.md', text: '# Titel\n\nDas Governance-Modell regelt **Governance** für Agenten.\nKein Treffer hier.' },
  { path: 'sub/b.md', name: 'b.md', text: 'governance einmal' },
  { path: 'c.md', name: 'c.md', text: 'nichts' },
];

describe('searchDocuments', () => {
  it('finds case-insensitive matches per line and orders files by hit count', () => {
    const r = searchDocuments(docs, 'governance');
    expect(r.totalHits).toBe(3);
    expect(r.files.map((f) => f.path)).toEqual(['a.md', 'sub/b.md']);
    const [first, second] = r.files[0]!.hits;
    expect(first).toMatchObject({ line: 3, occurrence: 0, column: 4 });
    expect(second).toMatchObject({ line: 3, occurrence: 1 });
    expect(first!.snippet.slice(first!.matchStart, first!.matchStart + first!.matchLength)).toBe('Governance');
  });

  it('ignores queries shorter than two characters', () => {
    expect(searchDocuments(docs, ' g ').files).toEqual([]);
  });

  it('caps the number of stored hits', () => {
    const many = [{ path: 'x.md', name: 'x.md', text: 'aa '.repeat(50) }];
    const r = searchDocuments(many, 'aa', 10);
    expect(r.totalHits).toBe(50);
    expect(r.files[0]!.hits).toHaveLength(10);
    expect(r.truncated).toBe(true);
  });

  it('shortens long lines around the match', () => {
    const long = 'x'.repeat(200) + ' treffer ' + 'y'.repeat(200);
    const hit = searchDocuments([{ path: 'l.md', name: 'l.md', text: long }], 'treffer').files[0]!.hits[0]!;
    expect(hit.snippet.startsWith('…')).toBe(true);
    expect(hit.snippet.endsWith('…')).toBe(true);
    expect(hit.snippet.slice(hit.matchStart, hit.matchStart + 7)).toBe('treffer');
  });
});

describe('locateHit', () => {
  it('maps the n-th source match to the rendered text, also across elements', () => {
    const root = document.createElement('div');
    root.innerHTML = '<h1>Titel</h1><p>Das Governance-Modell regelt <strong>Governance</strong> für Agenten.</p>';
    const r = searchDocuments(docs.slice(0, 1), 'governance');
    const hit = r.files[0]!.hits[1]!;
    const range = locateHit(root, 'governance', hit, r.files[0]!.total)!;
    expect(range.toString()).toBe('Governance');
    expect(range.startContainer.parentElement?.tagName).toBe('STRONG');
  });

  it('finds a match split over several text nodes', () => {
    const root = document.createElement('div');
    root.innerHTML = '<p>foo <em>ba</em>r baz</p>';
    const hit = searchDocuments([{ path: 'f.md', name: 'f.md', text: 'foo *ba*r baz' }], 'bar').files;
    // "*ba*r" does not match "bar" in the source, so search the rendered text directly.
    expect(hit).toEqual([]);
    const fake = { line: 1, snippet: '', matchStart: 0, matchLength: 3, occurrence: 0, lineText: 'foo bar baz', column: 4 };
    expect(locateHit(root, 'bar', fake, 1)!.toString()).toBe('bar');
  });
});
