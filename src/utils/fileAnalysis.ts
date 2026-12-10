import { marked, Token, Tokens } from 'marked';

export type ImageStatus = 'local' | 'missing' | 'external' | 'embedded';

export interface ImageReference {
  src: string;
  alt: string;
  status: ImageStatus;
  /** Path the image resolves to inside the opened folder (local/missing only). */
  resolvedPath?: string;
}

export interface DiagramInfo {
  count: number;
  /** Diagram kinds found, e.g. "flowchart" → 2. */
  kinds: Record<string, number>;
}

export interface FileAnalysis {
  lines: number;
  words: number;
  characters: number;
  readingMinutes: number;
  headings: number[]; // index 0 = H1 … index 5 = H6
  codeBlocks: number;
  codeLanguages: Record<string, number>;
  tables: number;
  tasks: { total: number; done: number };
  links: { internal: number; external: number; anchors: number };
  mermaid: DiagramInfo;
  plantuml: DiagramInfo;
  images: ImageReference[];
  hasFrontMatter: boolean;
}

const WORDS_PER_MINUTE = 200;

const MERMAID_KINDS = [
  'flowchart', 'graph', 'sequenceDiagram', 'classDiagram', 'stateDiagram-v2', 'stateDiagram',
  'erDiagram', 'journey', 'gantt', 'pie', 'quadrantChart', 'requirementDiagram', 'gitGraph',
  'C4Context', 'C4Container', 'C4Component', 'C4Dynamic', 'C4Deployment', 'mindmap', 'timeline',
  'sankey-beta', 'xychart-beta', 'block-beta', 'packet-beta', 'kanban', 'architecture-beta', 'radar-beta',
];

function mermaidKind(source: string): string {
  const lines = source
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('%%'));
  // Skip an optional YAML front matter block (--- … ---).
  let i = 0;
  if (lines[0] === '---') {
    i = lines.indexOf('---', 1) + 1;
  }
  const first = (lines[i] || '').split(/\s+/)[0];
  const kind = MERMAID_KINDS.find((k) => k === first);
  if (!kind) return 'other';
  if (kind === 'graph') return 'flowchart';
  if (kind === 'stateDiagram-v2') return 'stateDiagram';
  return kind;
}

function plantumlKind(source: string): string {
  const text = source.toLowerCase();
  const start = text.match(/@start(\w+)/);
  if (start?.[1] && start[1] !== 'uml') return start[1]; // @startmindmap, @startgantt, …
  if (/\b(participant|actor)\b.*|->>|-->>|\s->\s/.test(text) && !/\bclass\b/.test(text)) return 'sequence';
  if (/\bclass\b|\binterface\b|\benum\b/.test(text)) return 'class';
  if (/\busecase\b|\(.*\)\s*as\b/.test(text)) return 'usecase';
  if (/\bstate\b|\[\*\]/.test(text)) return 'state';
  if (/\bcomponent\b|\bnode\b|\bpackage\b/.test(text)) return 'component';
  if (/^\s*start\s*$|:.*;/m.test(text)) return 'activity';
  return 'other';
}

function addKind(info: DiagramInfo, kind: string) {
  info.count++;
  info.kinds[kind] = (info.kinds[kind] || 0) + 1;
}

/** Resolve an image reference relative to the markdown file, like the renderer does. */
export function resolveRelativePath(filePath: string, href: string): string {
  const clean = decodeURIComponent(href.split(/[?#]/)[0] ?? '');
  const dir = filePath.includes('/') ? filePath.slice(0, filePath.lastIndexOf('/')) : '';
  const parts = clean.startsWith('/') ? [] : dir.split('/').filter(Boolean);
  for (const part of clean.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') parts.pop();
    else parts.push(part);
  }
  return parts.join('/');
}

function classifyImage(
  src: string,
  alt: string,
  filePath: string,
  availableFiles: Set<string>,
): ImageReference {
  if (/^data:/i.test(src)) return { src: src.slice(0, 40) + '…', alt, status: 'embedded' };
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(src) || src.startsWith('//')) {
    return { src, alt, status: 'external' };
  }
  const resolvedPath = resolveRelativePath(filePath, src);
  // Folder trees may or may not carry the root folder name as first segment.
  const found =
    availableFiles.has(resolvedPath) ||
    [...availableFiles].some((p) => p.endsWith(`/${resolvedPath}`) || resolvedPath.endsWith(`/${p}`));
  return { src, alt, status: found ? 'local' : 'missing', resolvedPath };
}

const HTML_IMG = /<img\b[^>]*?\bsrc\s*=\s*(["'])(.*?)\1[^>]*>/gi;
const HTML_ALT = /\balt\s*=\s*(["'])(.*?)\1/i;

/**
 * Collects statistics about a markdown document: size, structure, diagrams and
 * the images it references (and whether those can be loaded).
 */
export function analyzeMarkdown(
  content: string,
  filePath: string,
  availableFiles: Iterable<string> = [],
): FileAnalysis {
  const files = new Set(availableFiles);
  const result: FileAnalysis = {
    lines: content.length === 0 ? 0 : content.split('\n').length,
    words: 0,
    characters: content.length,
    readingMinutes: 0,
    headings: [0, 0, 0, 0, 0, 0],
    codeBlocks: 0,
    codeLanguages: {},
    tables: 0,
    tasks: { total: 0, done: 0 },
    links: { internal: 0, external: 0, anchors: 0 },
    mermaid: { count: 0, kinds: {} },
    plantuml: { count: 0, kinds: {} },
    images: [],
    hasFrontMatter: /^---\r?\n[\s\S]*?\r?\n---\r?\n/.test(content),
  };

  let prose = '';
  const addHtmlImages = (html: string) => {
    for (const m of html.matchAll(HTML_IMG)) {
      const alt = m[0].match(HTML_ALT)?.[2] || '';
      result.images.push(classifyImage(m[2] ?? '', alt, filePath, files));
    }
  };

  const walk = (tokens: Token[] | undefined) => {
    if (!tokens) return;
    for (const token of tokens) {
      switch (token.type) {
        case 'heading': {
          const h = token as Tokens.Heading;
          const idx = Math.min(h.depth, 6) - 1;
          result.headings[idx] = (result.headings[idx] ?? 0) + 1;
          break;
        }
        case 'code': {
          const c = token as Tokens.Code;
          const lang = ((c.lang || '').trim().split(/\s+/)[0] ?? '').toLowerCase();
          if (lang === 'mermaid') addKind(result.mermaid, mermaidKind(c.text));
          else if (lang === 'plantuml' || lang === 'puml') addKind(result.plantuml, plantumlKind(c.text));
          else {
            result.codeBlocks++;
            const key = lang || '—';
            result.codeLanguages[key] = (result.codeLanguages[key] || 0) + 1;
          }
          continue; // code is not prose and has no children
        }
        case 'table':
          result.tables++;
          break;
        case 'list_item': {
          const li = token as Tokens.ListItem;
          if (li.task) {
            result.tasks.total++;
            if (li.checked) result.tasks.done++;
          }
          break;
        }
        case 'image': {
          const img = token as Tokens.Image;
          result.images.push(classifyImage(img.href, img.text, filePath, files));
          continue;
        }
        case 'link': {
          const l = token as Tokens.Link;
          if (l.href.startsWith('#')) result.links.anchors++;
          else if (/^[a-z][a-z0-9+.-]*:/i.test(l.href) || l.href.startsWith('//')) result.links.external++;
          else result.links.internal++;
          break;
        }
        case 'html':
          addHtmlImages((token as Tokens.HTML).text);
          continue;
        case 'text':
        case 'codespan':
          if (!('tokens' in token && token.tokens)) prose += ' ' + (token as Tokens.Text).text;
          break;
      }

      if ('tokens' in token && Array.isArray(token.tokens)) walk(token.tokens as Token[]);
      if (token.type === 'list') walk((token as Tokens.List).items as unknown as Token[]);
      if (token.type === 'table') {
        const t = token as Tokens.Table;
        t.header.forEach((cell) => walk(cell.tokens));
        t.rows.forEach((row) => row.forEach((cell) => walk(cell.tokens)));
      }
    }
  };

  const body = result.hasFrontMatter ? content.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '') : content;
  walk(marked.lexer(body));

  result.words = (prose.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length;
  result.readingMinutes = result.words === 0 ? 0 : Math.max(1, Math.round(result.words / WORDS_PER_MINUTE));
  return result;
}
