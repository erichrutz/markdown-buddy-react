import { describe, it, expect } from 'vitest';
import {
  splitFrontmatter,
  parseFrontmatter,
  propertyKind,
  renderFrontmatterProperties,
} from '../frontmatterProperties';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const doc = `---
title: "Agenten-Klassifizierung: Governance"
type: concept
wiki: true
summary: >
  Vierstufiger Entscheidungsbaum
  inkl. EU-AI-Act-Risiko
tags: [governance, eu-ai-act, "human-oversight"]
sources:
  - raw/Architektur/entscheidungsbaum.md
created: 2026-08-06
version: 3
homepage: https://example.com/docs
notes: |
  Zeile eins
  Zeile zwei
aliases:
- Klassifizierung
---
# Body
`;

describe('frontmatter properties', () => {
  const { block, body } = splitFrontmatter(doc);
  const entries = parseFrontmatter(block!);
  const byKey = Object.fromEntries(entries.map((e) => [e.key, e]));

  it('splits off the body', () => {
    expect(body).toBe('# Body\n');
    expect(splitFrontmatter('# No frontmatter').block).toBeNull();
  });

  it('parses scalars, block scalars and lists', () => {
    expect(byKey.title!.values).toEqual(['Agenten-Klassifizierung: Governance']);
    expect(byKey.summary!.values).toEqual(['Vierstufiger Entscheidungsbaum inkl. EU-AI-Act-Risiko']);
    expect(byKey.tags!.values).toEqual(['governance', 'eu-ai-act', 'human-oversight']);
    expect(byKey.sources!.values).toEqual(['raw/Architektur/entscheidungsbaum.md']);
    expect(byKey.notes!.values).toEqual(['Zeile eins\nZeile zwei']);
    expect(byKey.aliases!.values).toEqual(['Klassifizierung']);
  });

  it('detects property kinds', () => {
    const kinds = Object.fromEntries(entries.map((e) => [e.key, propertyKind(e)]));
    expect(kinds).toMatchObject({
      title: 'text',
      type: 'text',
      wiki: 'boolean',
      tags: 'tags',
      sources: 'links',
      created: 'date',
      version: 'number',
      homepage: 'url',
      aliases: 'tags',
    });
  });

  it('renders a collapsible block, closed unless requested', () => {
    const closed = renderFrontmatterProperties(entries, { label: 'Page properties', open: false, escape: esc });
    expect(closed).toMatch(/^<details class="frontmatter-properties" data-frontmatter="true">/);
    expect(closed).toContain('<summary>');
    expect(closed).toContain('<span class="fm-chip">eu-ai-act</span>');
    expect(closed).toContain('class="fm-pill internal-md-link" data-md-path="raw/Architektur/entscheidungsbaum.md"');
    expect(closed).toContain('Zeile eins<br>Zeile zwei');
    const open = renderFrontmatterProperties(entries, { label: 'x', open: true, escape: esc });
    expect(open).toContain(' open>');
  });

  it('escapes values', () => {
    const html = renderFrontmatterProperties(parseFrontmatter('name: <script>x</script>'), {
      label: 'P',
      open: false,
      escape: esc,
    });
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });
});
