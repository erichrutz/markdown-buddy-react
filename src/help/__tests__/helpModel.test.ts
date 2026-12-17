import { describe, it, expect } from 'vitest';
import { parseRichText, plainText, buildTargetIndex, collectLinks, collectTexts, collectShowMes, referencedTerms, searchHelp } from '../helpModel';
import { isCoachTarget, coachTargetAvailable } from '../coachTargets';
import { helpDe } from '../content.de';
import { helpEn } from '../content.en';
import { getHelpContent, termId } from '..';

describe('parseRichText', () => {
  it('splits bold, code and terms', () => {
    expect(parseRichText('a **b** `c` {Term} {Term|label} d')).toEqual([
      { kind: 'text', text: 'a ' },
      { kind: 'bold', children: [{ kind: 'text', text: 'b' }] },
      { kind: 'text', text: ' ' },
      { kind: 'code', text: 'c' },
      { kind: 'text', text: ' ' },
      { kind: 'term', term: 'Term', label: 'Term' },
      { kind: 'text', text: ' ' },
      { kind: 'term', term: 'Term', label: 'label' },
      { kind: 'text', text: ' d' },
    ]);
  });

  it('parses terms inside bold text', () => {
    expect(parseRichText('**see {Outline}**')).toEqual([
      { kind: 'bold', children: [{ kind: 'text', text: 'see ' }, { kind: 'term', term: 'Outline', label: 'Outline' }] },
    ]);
  });

  it('parses inline icons and keeps unknown ones as text', () => {
    expect(parseRichText('start [icon:play] here')).toEqual([
      { kind: 'text', text: 'start ' },
      { kind: 'icon', name: 'play' },
      { kind: 'text', text: ' here' },
    ]);
    expect(parseRichText('[icon:nope]')).toEqual([{ kind: 'text', text: '[icon:nope]' }]);
    expect(plainText('a [icon:play] b')).toBe('a  b');
  });

  it('leaves plain text untouched', () => {
    expect(parseRichText('no markup')).toEqual([{ kind: 'text', text: 'no markup' }]);
    expect(plainText('**a** `b` {C|d}')).toBe('a b d');
  });
});

describe('termId', () => {
  it('builds stable ids without diacritics', () => {
    expect(termId('PlantUML-Server')).toBe('term-plantuml-server');
    expect(termId('Überschrift')).toBe('term-uberschrift');
  });
});

describe.each([['de', helpDe], ['en', helpEn]])('help content (%s)', (_lang, content) => {
  const targets = buildTargetIndex(content);

  it('has unique section and item ids', () => {
    const ids: string[] = [];
    for (const s of content.SECTIONS) {
      ids.push(s.id);
      if (s.type === 'howto') s.steps.forEach(st => st.id && ids.push(st.id));
      if (s.type === 'troubleshoot' || s.type === 'faq') s.items.forEach(it => it.id && ids.push(it.id));
    }
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('only links to existing targets', () => {
    const broken = collectLinks(content).filter(l => !targets.has(l.to));
    expect(broken).toEqual([]);
  });

  it('only references terms that are in the glossary', () => {
    const missing = collectTexts(content).flatMap(referencedTerms).filter(term => !content.GLOSSARY[term]);
    expect(missing).toEqual([]);
  });

  it('points "show me" only at known UI elements', () => {
    const shows = collectShowMes(content);
    expect(shows.length).toBeGreaterThan(0);
    expect(shows.filter(m => !isCoachTarget(m.show.target))).toEqual([]);
  });

  it('uses no emoji (icons are SVG)', () => {
    const json = JSON.stringify(content);
    expect(json.match(/\p{Extended_Pictographic}/gu) ?? []).toEqual([]);
  });

  it('has decision trees whose options all lead somewhere', () => {
    for (const s of content.SECTIONS) {
      if (s.type !== 'decision') continue;
      expect(s.nodes[s.start]).toBeDefined();
      for (const node of Object.values(s.nodes)) {
        for (const o of node.options) {
          expect(s.nodes[o.to] ?? s.results[o.to]).toBeDefined();
        }
      }
    }
  });
});

describe('DE and EN content', () => {
  it('share the same structure, so links and progress work in both languages', () => {
    const shape = (c: typeof helpDe) => c.SECTIONS.map(s => [s.id, s.type]);
    expect(shape(helpEn)).toEqual(shape(helpDe));
    expect([...buildTargetIndex(helpEn).keys()].filter(k => !k.startsWith('term-')))
      .toEqual([...buildTargetIndex(helpDe).keys()].filter(k => !k.startsWith('term-')));
  });

  it('offers "show me" at the same places', () => {
    const where = (c: typeof helpDe) => collectShowMes(c).map(m => m.show.target);
    expect(where(helpEn)).toEqual(where(helpDe));
  });

  it('picks the content by language', () => {
    expect(getHelpContent('de')).toBe(helpDe);
    expect(getHelpContent('de-AT')).toBe(helpDe);
    expect(getHelpContent('en')).toBe(helpEn);
    expect(getHelpContent(undefined)).toBe(helpEn);
  });
});

describe('searchHelp', () => {
  it('ignores queries shorter than two characters', () => {
    expect(searchHelp(helpDe, 'a')).toEqual([]);
  });

  it('finds troubleshooting entries by keyword and jumps to them', () => {
    const results = searchHelp(helpDe, 'plantuml');
    expect(results.some(r => r.to === 'p-plantuml')).toBe(true);
  });

  it('ranks title hits before body hits', () => {
    const results = searchHelp(helpEn, 'notes');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]!.title.toLowerCase()).toContain('notes');
  });

  it('finds glossary terms', () => {
    expect(searchHelp(helpDe, 'frontmatter').some(r => r.to === termId('Frontmatter'))).toBe(true);
  });

  it('matches regardless of accents and case', () => {
    expect(searchHelp(helpDe, 'TASTENKURZEL').length).toBeGreaterThan(0);
  });
});

describe('coachTargetAvailable', () => {
  it('knows which elements need a folder or a document', () => {
    const none = { hasFolder: false, hasFile: false };
    expect(coachTargetAvailable('folder-picker', none)).toBe(true);
    expect(coachTargetAvailable('search', none)).toBe(false);
    expect(coachTargetAvailable('search', { hasFolder: true, hasFile: false })).toBe(true);
    expect(coachTargetAvailable('present', { hasFolder: true, hasFile: false })).toBe(false);
    expect(coachTargetAvailable('present', { hasFolder: true, hasFile: true })).toBe(true);
  });
});
