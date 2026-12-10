import { describe, it, expect } from 'vitest';
import { analyzeMarkdown, resolveRelativePath } from '../fileAnalysis';

const doc = `---
title: Test
---
# Titel

Ein kurzer Absatz mit [Link](https://example.com), [intern](other.md) und [Anker](#x).

## Bilder

![Logo](img/logo.png) ![Fehlt](../missing.png) ![Web](https://example.com/a.png)

<img src="img/inline.svg" alt="Inline">

- [x] erledigt
- [ ] offen

| a | b |
|---|---|
| ![T](img/logo.png) | 2 |

\`\`\`mermaid
sequenceDiagram
  A->>B: hi
\`\`\`

\`\`\`mermaid
graph TD
  A-->B
\`\`\`

\`\`\`plantuml
@startuml
class Foo
@enduml
\`\`\`

\`\`\`ts
const x = 1;
\`\`\`
`;

describe('analyzeMarkdown', () => {
  const a = analyzeMarkdown(doc, 'docs/page.md', ['docs/img/logo.png', 'docs/img/inline.svg']);

  it('counts diagrams and their kinds', () => {
    expect(a.mermaid).toEqual({ count: 2, kinds: { sequenceDiagram: 1, flowchart: 1 } });
    expect(a.plantuml).toEqual({ count: 1, kinds: { class: 1 } });
    expect(a.codeBlocks).toBe(1);
    expect(a.codeLanguages).toEqual({ ts: 1 });
  });

  it('classifies images', () => {
    expect(a.images.map((i) => i.status)).toEqual(['local', 'missing', 'external', 'local', 'local']);
    expect(a.images[1]?.resolvedPath).toBe('missing.png');
  });

  it('counts structure', () => {
    expect(a.hasFrontMatter).toBe(true);
    expect(a.headings.slice(0, 2)).toEqual([1, 1]);
    expect(a.links).toEqual({ internal: 1, external: 1, anchors: 1 });
    expect(a.tasks).toEqual({ total: 2, done: 1 });
    expect(a.tables).toBe(1);
    expect(a.words).toBeGreaterThan(5);
  });

  it('resolves relative paths', () => {
    expect(resolveRelativePath('a/b/c.md', '../img/x%20y.png?v=1')).toBe('a/img/x y.png');
    expect(resolveRelativePath('c.md', './x.png')).toBe('x.png');
  });
});
