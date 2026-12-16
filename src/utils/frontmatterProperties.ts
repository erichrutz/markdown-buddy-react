/**
 * YAML frontmatter → collapsible "page properties" block.
 *
 * The parser is intentionally small (no YAML dependency) and supports the
 * shapes typically found in docs, wikis and agent skill files:
 *
 *   key: value
 *   key: "quoted value"
 *   key: [a, b, "c"]  (inline list)
 *   key: >            (folded block scalar: lines joined with spaces)
 *   key: |            (literal block scalar: line breaks kept)
 *   key:              (followed by "- item" lines)
 *
 * Nested maps are flattened into their text lines.
 */

export interface FrontmatterEntry {
  key: string;
  values: string[];
  /** True when the value was written as a YAML list. */
  isList: boolean;
  /** True for a literal block scalar ("|") whose line breaks must be kept. */
  multiline?: boolean;
}

export type PropertyKind = 'text' | 'tags' | 'list' | 'links' | 'date' | 'boolean' | 'number' | 'url';

export const FRONTMATTER_OPEN_KEY = 'markdownBuddy.frontmatterOpen';

const FRONTMATTER_RE = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

function unquote(s: string): string {
  return s.trim().replace(/^(["'])(.*)\1$/, '$2');
}

function splitInlineList(s: string): string[] {
  const out: string[] = [];
  let cur = '';
  let quote: string | null = null;
  for (const ch of s) {
    if (quote) {
      if (ch === quote) quote = null;
      else cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ',') {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(Boolean);
}

/** Split content into the frontmatter block (without delimiters) and the body. */
export function splitFrontmatter(content: string): { block: string | null; body: string } {
  const m = content.match(FRONTMATTER_RE);
  if (!m) return { block: null, body: content };
  return { block: m[1] ?? '', body: content.slice(m[0].length) };
}

export function parseFrontmatter(block: string): FrontmatterEntry[] {
  const lines = block.split(/\r?\n/);
  const entries: FrontmatterEntry[] = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i] ?? '';
    if (!line.trim() || /^\s*#/.test(line)) {
      i++;
      continue;
    }
    const kv = line.match(/^([^\s:#-][^:]*?):(?:[ \t]+(.*))?$/);
    if (!kv) {
      i++;
      continue;
    }

    const key = (kv[1] ?? '').trim();
    let inline = (kv[2] ?? '').trim();
    let mode: 'plain' | 'folded' | 'literal' = 'plain';
    if (/^>[-+]?$/.test(inline)) {
      mode = 'folded';
      inline = '';
    } else if (/^\|[-+]?$/.test(inline)) {
      mode = 'literal';
      inline = '';
    }

    const collected: string[] = [];
    let sawListItem = false;
    let j = i + 1;
    while (j < lines.length) {
      const next = lines[j] ?? '';
      if (!next.trim()) {
        if (/^\s+\S/.test(lines[j + 1] || '')) {
          if (mode === 'literal') collected.push('');
          j++;
          continue;
        }
        break;
      }
      // Indented continuation, or a "- item" list directly under the key.
      if (!/^\s+/.test(next) && !/^-\s/.test(next)) break;
      const item = next.match(/^\s*-\s+(.*)$/);
      if (item && mode === 'plain') {
        sawListItem = true;
        collected.push(unquote(item[1] ?? ''));
      } else {
        collected.push(mode === 'plain' ? unquote(next) : next.trim());
      }
      j++;
    }

    let entry: FrontmatterEntry;
    if (/^\[.*\]$/.test(inline)) {
      entry = { key, values: splitInlineList(inline.slice(1, -1)), isList: true };
    } else if (sawListItem) {
      entry = { key, values: collected, isList: true };
    } else if (mode === 'literal') {
      entry = { key, values: [collected.join('\n')], isList: false, multiline: true };
    } else {
      const text = [unquote(inline), ...collected].filter(Boolean).join(' ');
      entry = { key, values: text ? [text] : [], isList: false };
    }
    entries.push(entry);
    i = j;
  }
  return entries;
}

const TAG_KEYS = /^(tags?|keywords?|labels?|categor(y|ies)|aliases)$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;
const URL_RE = /^(https?:\/\/|mailto:)/i;
const PATH_RE = /^(\.{0,2}\/)?[^\s/]+(\/[^\s/]+)+\/?$|^[^\s/]+\.(md|markdown|txt|pdf|png|jpe?g|svg|gif|json|ya?ml)$/i;

export function propertyKind(entry: FrontmatterEntry): PropertyKind {
  const v = entry.values;
  if (entry.isList) {
    if (TAG_KEYS.test(entry.key)) return 'tags';
    if (v.length > 0 && v.every((x) => URL_RE.test(x) || PATH_RE.test(x))) return 'links';
    return 'list';
  }
  const single = v[0] ?? '';
  if (TAG_KEYS.test(entry.key) && single.includes(',')) return 'tags';
  if (DATE_RE.test(single)) return 'date';
  if (/^(true|false|yes|no)$/i.test(single)) return 'boolean';
  if (/^-?\d+(\.\d+)?$/.test(single)) return 'number';
  if (URL_RE.test(single)) return 'url';
  if (PATH_RE.test(single)) return 'links';
  return 'text';
}

// Material Design icon paths (24×24).
const ICONS: Record<PropertyKind | 'chevron', string> = {
  text: 'M14 17H4v2h10v-2zm6-8H4v2h16V9zM4 15h16v-2H4v2zM4 5v2h16V5H4z',
  tags: 'm21.41 11.58-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58s1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41s-.23-1.06-.59-1.42zM13 20.01 4 11V4h7v-.01l9 9-7 7.02zM6.5 5C5.67 5 5 5.67 5 6.5S5.67 8 6.5 8 8 7.33 8 6.5 7.33 5 6.5 5z',
  list: 'M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5zm0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5zM7 19h14v-2H7v2zm0-6h14v-2H7v2zm0-8v2h14V5H7z',
  links: 'M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z',
  url: 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z',
  date: 'M20 3h-1V1h-2v2H7V1H5v2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H4V10h16v11zm0-13H4V5h16v3z',
  boolean: 'M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z',
  number: 'M20 10V8h-4V4h-2v4h-4V4H8v4H4v2h4v4H4v2h4v4h2v-4h4v4h2v-4h4v-2h-4v-4h4zm-6 4h-4v-4h4v4z',
  chevron: 'M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z',
};

function icon(name: keyof typeof ICONS, cls: string): string {
  return `<svg class="${cls}" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="${ICONS[name]}"></path></svg>`;
}

function renderLink(value: string, esc: (s: string) => string): string {
  const v = esc(value);
  if (URL_RE.test(value)) {
    return `<a class="fm-pill" href="${v}" target="_blank" rel="noopener noreferrer">${v}</a>`;
  }
  if (/\.(md|markdown)$/i.test(value)) {
    return `<a href="#" class="fm-pill internal-md-link" data-md-path="${v}">${v}</a>`;
  }
  return `<span class="fm-pill">${v}</span>`;
}

function renderValue(entry: FrontmatterEntry, kind: PropertyKind, esc: (s: string) => string): string {
  const values =
    kind === 'tags' && !entry.isList
      ? (entry.values[0] ?? '').split(',').map((s) => s.trim()).filter(Boolean)
      : entry.values;
  if (values.length === 0) return '<span class="fm-empty">—</span>';

  switch (kind) {
    case 'tags':
    case 'list':
      return `<span class="fm-chips">${values.map((v) => `<span class="fm-chip">${esc(v)}</span>`).join('')}</span>`;
    case 'links':
    case 'url':
      return `<span class="fm-chips">${values.map((v) => renderLink(v, esc)).join('')}</span>`;
    default:
      return entry.multiline ? esc(values[0] ?? '').replace(/\n/g, '<br>') : esc(values.join(' '));
  }
}

export function renderFrontmatterProperties(
  entries: FrontmatterEntry[],
  options: { label: string; open: boolean; escape: (s: string) => string },
): string {
  const { label, open, escape: esc } = options;
  const rows = entries
    .map((entry) => {
      const kind = propertyKind(entry);
      return (
        `<div class="fm-row" data-kind="${kind}">` +
        icon(kind, 'fm-icon') +
        `<span class="fm-key">${esc(entry.key)}</span>` +
        `<span class="fm-value">${renderValue(entry, kind, esc)}</span>` +
        `</div>`
      );
    })
    .join('');

  return (
    `<details class="frontmatter-properties" data-frontmatter="true"${open ? ' open' : ''}>` +
    `<summary>${icon('chevron', 'fm-chevron')}<span>${esc(label)}</span>` +
    `<span class="fm-count">${entries.length}</span></summary>` +
    `<div class="fm-rows">${rows}</div>` +
    `</details>`
  );
}

export function isFrontmatterOpen(): boolean {
  try {
    return localStorage.getItem(FRONTMATTER_OPEN_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setFrontmatterOpen(open: boolean): void {
  try {
    localStorage.setItem(FRONTMATTER_OPEN_KEY, String(open));
  } catch {
    /* ignore */
  }
}

/** Key/value pairs of a rendered properties block, values as plain text. */
export function readPropertyRows(details: Element): Array<[string, string]> {
  return Array.from(details.querySelectorAll('.fm-row')).map((row) => {
    const key = row.querySelector('.fm-key')?.textContent?.trim() || '';
    const value = row.querySelector('.fm-value');
    const chips = value ? Array.from(value.querySelectorAll('.fm-chip, .fm-pill')) : [];
    const text = chips.length
      ? chips.map((c) => c.textContent?.trim() || '').join(', ')
      : value?.textContent?.trim() || '';
    return [key, text];
  });
}
