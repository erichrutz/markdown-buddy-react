import { HelpContent, HelpSection, HelpIconName, ShowMe, termId } from './types';

// ---------------------------------------------------------------------------
// Inline markup: **bold**, `code`, {Term}, {Term|label} and [icon:name]
// ---------------------------------------------------------------------------

export type RichToken =
  | { kind: 'text'; text: string }
  | { kind: 'bold'; children: RichToken[] }
  | { kind: 'code'; text: string }
  | { kind: 'term'; term: string; label: string }
  | { kind: 'icon'; name: HelpIconName };

const ICONS: readonly HelpIconName[] = ['start', 'present', 'notes', 'trouble', 'play', 'pointer'];
const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\{[^{}|]+(?:\|[^{}]+)?\}|\[icon:[a-z]+\])/g;

export function parseRichText(input: string): RichToken[] {
  const tokens: RichToken[] = [];
  let last = 0;
  for (const match of input.matchAll(INLINE)) {
    const raw = match[0];
    const at = match.index ?? 0;
    if (at > last) tokens.push({ kind: 'text', text: input.slice(last, at) });
    if (raw.startsWith('**')) {
      tokens.push({ kind: 'bold', children: parseRichText(raw.slice(2, -2)) });
    } else if (raw.startsWith('`')) {
      tokens.push({ kind: 'code', text: raw.slice(1, -1) });
    } else if (raw.startsWith('[icon:')) {
      const name = raw.slice(6, -1) as HelpIconName;
      tokens.push(ICONS.includes(name) ? { kind: 'icon', name } : { kind: 'text', text: raw });
    } else {
      const [term = '', label] = raw.slice(1, -1).split('|');
      tokens.push({ kind: 'term', term: term.trim(), label: (label ?? term).trim() });
    }
    last = at + raw.length;
  }
  if (last < input.length) tokens.push({ kind: 'text', text: input.slice(last) });
  return tokens;
}

/** The text a reader sees, without markup — used for searching. */
export function plainText(input: string): string {
  return parseRichText(input).map(function flat(tok): string {
    switch (tok.kind) {
      case 'text': case 'code': return tok.text;
      case 'term': return tok.label;
      case 'icon': return '';
      case 'bold': return tok.children.map(flat).join('');
    }
  }).join('');
}

/** All terms referenced with {Term} anywhere in a string. */
export function referencedTerms(input: string): string[] {
  const out: string[] = [];
  const walk = (toks: RichToken[]) => toks.forEach(t => {
    if (t.kind === 'term') out.push(t.term);
    else if (t.kind === 'bold') walk(t.children);
  });
  walk(parseRichText(input));
  return out;
}

// ---------------------------------------------------------------------------
// Jump targets: every id a link may point to, and what has to open for it
// ---------------------------------------------------------------------------

export interface TargetInfo {
  /** Id of the section the target lives in. */
  sectionId: string;
  /** Item that must be expanded to show the target (step, trouble item, FAQ). */
  openId?: string;
}

export function buildTargetIndex(content: HelpContent): Map<string, TargetInfo> {
  const index = new Map<string, TargetInfo>();
  for (const s of content.SECTIONS) {
    index.set(s.id, { sectionId: s.id });
    if (s.type === 'howto') s.steps.forEach(st => st.id && index.set(st.id, { sectionId: s.id, openId: st.id }));
    if (s.type === 'troubleshoot' || s.type === 'faq') s.items.forEach(it => it.id && index.set(it.id, { sectionId: s.id, openId: it.id }));
    if (s.type === 'glossary') {
      Object.keys(content.GLOSSARY).forEach(term => index.set(termId(term), { sectionId: s.id }));
    }
  }
  return index;
}

/** Every link target used in the content, with where it was found. */
export function collectLinks(content: HelpContent): Array<{ to: string; from: string }> {
  const links: Array<{ to: string; from: string }> = [];
  content.PAGE.intro.entries?.forEach(e => links.push({ to: e.to, from: `intro:${e.label}` }));
  content.PAGE.next?.links?.forEach(l => links.push({ to: l.to, from: `next:${l.label}` }));
  for (const s of content.SECTIONS) {
    if (s.type === 'howto') s.steps.forEach(st => st.trouble && links.push({ to: st.trouble.to, from: `${s.id}:${st.title}` }));
    if (s.type === 'decision') Object.values(s.results).forEach(r => r.go && links.push({ to: r.go.to, from: `${s.id}:${r.title}` }));
  }
  return links;
}

/** Every "Zeig's mir" of the content, with where it was found. */
export function collectShowMes(content: HelpContent): Array<{ show: ShowMe; from: string }> {
  const out: Array<{ show: ShowMe; from: string }> = [];
  for (const s of content.SECTIONS) {
    if (s.type === 'howto') s.steps.forEach(st => st.show && out.push({ show: st.show, from: `${s.id}:${st.title}` }));
    if (s.type === 'troubleshoot') s.items.forEach(it => it.show && out.push({ show: it.show, from: `${s.id}:${it.symptom}` }));
    if (s.type === 'decision') Object.values(s.results).forEach(r => r.show && out.push({ show: r.show, from: `${s.id}:${r.title}` }));
  }
  return out;
}

/** All strings of the content that may carry inline markup. */
export function collectTexts(content: HelpContent): string[] {
  const texts: string[] = [];
  const add = (...xs: Array<string | undefined>) => xs.forEach(x => x && texts.push(x));
  const { intro, next } = content.PAGE;
  add(intro.message, intro.text, next?.text);
  intro.points?.forEach(p => add(p.text));
  for (const s of content.SECTIONS) {
    add(s.desc);
    switch (s.type) {
      case 'howto': s.steps.forEach(st => { add(st.text, st.result); st.list?.forEach(l => add(l)); }); add(s.done); break;
      case 'troubleshoot': s.items.forEach(it => { add(it.cause, it.fix, it.who); it.steps?.forEach(x => add(x)); }); break;
      case 'decision': Object.values(s.results).forEach(r => { add(r.text); r.steps?.forEach(x => add(x)); }); break;
      case 'faq': s.items.forEach(it => add(it.a)); break;
      default: break;
    }
  }
  Object.values(content.GLOSSARY).forEach(g => add(g.def));
  collectShowMes(content).forEach(m => add(m.show.text));
  return texts;
}

// ---------------------------------------------------------------------------
// Help search
// ---------------------------------------------------------------------------

export interface HelpSearchResult {
  /** Jump target (section, item or term id). */
  to: string;
  title: string;
  /** Title of the section the hit lives in. */
  section: string;
  snippet?: string;
}

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

function snippetAround(text: string, needle: string): string | undefined {
  const at = norm(text).indexOf(needle);
  if (at < 0) return undefined;
  const start = Math.max(0, at - 40);
  const end = Math.min(text.length, at + needle.length + 60);
  return (start > 0 ? '…' : '') + text.slice(start, end).trim() + (end < text.length ? '…' : '');
}

export function searchHelp(content: HelpContent, query: string, limit = 12): HelpSearchResult[] {
  const q = norm(query.trim());
  if (q.length < 2) return [];
  const results: Array<HelpSearchResult & { score: number }> = [];

  const consider = (to: string, title: string, section: HelpSection | null, body: Array<string | undefined>) => {
    const titlePlain = plainText(title);
    const inTitle = norm(titlePlain).includes(q);
    const bodyPlain = body.filter((b): b is string => !!b).map(plainText);
    const hitBody = bodyPlain.find(b => norm(b).includes(q));
    if (!inTitle && !hitBody) return;
    results.push({
      to,
      title: titlePlain,
      section: section ? (section.nav ?? section.title) : '',
      snippet: hitBody ? snippetAround(hitBody, q) : undefined,
      score: inTitle ? 2 : 1,
    });
  };

  for (const s of content.SECTIONS) {
    consider(s.id, s.title, s, [s.desc]);
    switch (s.type) {
      case 'howto':
        s.steps.forEach(st => consider(st.id ?? s.id, st.title, s, [st.text, st.result, ...(st.list ?? [])]));
        break;
      case 'troubleshoot':
        s.items.forEach(it => consider(it.id ?? s.id, it.symptom, s,
          [it.sub, it.cause, it.fix, it.who, ...(it.steps ?? []), ...(it.keywords ?? [])]));
        break;
      case 'decision':
        Object.values(s.results).forEach(r => consider(s.id, r.title, s, [r.text, ...(r.steps ?? [])]));
        break;
      case 'faq':
        s.items.forEach(it => consider(it.id ?? s.id, it.q, s, [it.a]));
        break;
      case 'shortcuts':
        s.groups.forEach(g => g.rows.forEach(([keys, what]) => consider(s.id, `${keys} – ${what}`, s, [])));
        break;
      case 'glossary':
        Object.entries(content.GLOSSARY).forEach(([term, g]) => consider(termId(term), term, s, [g.long, g.def]));
        break;
    }
  }

  // Stable sort: title hits first, document order otherwise; one hit per target.
  const seen = new Set<string>();
  return results
    .map((r, i) => ({ r, i }))
    .sort((a, b) => b.r.score - a.r.score || a.i - b.i)
    .map(({ r }) => r)
    .filter(r => {
      const key = r.to + '|' + r.title;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, limit)
    .map(r => ({ to: r.to, title: r.title, section: r.section, snippet: r.snippet }));
}
