import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box } from '@mui/material';
import { Search, Close, ChevronRight, Description } from '@mui/icons-material';
import { SurfaceTokens, BRAND } from '../theme/designTokens';
import { SearchDocument, SearchHit, searchDocuments, MIN_QUERY_LENGTH } from '../utils/fullTextSearch';
import { IndexStatus } from '../hooks/useFullTextSearch';
import { relativeToFolder } from '../utils/filePathClipboard';

const HITS_PER_FILE = 5;
const DEBOUNCE_MS = 200;

export interface SearchHitTarget {
  path: string;
  hit: SearchHit;
  /** Number of matches in that file. */
  total: number;
  query: string;
}

interface SearchPanelProps {
  tokens: SurfaceTokens;
  query: string;
  onQueryChange: (q: string) => void;
  documents: SearchDocument[];
  status: IndexStatus;
  folderName?: string | null;
  /** Increment to move keyboard focus into the search field. */
  focusSignal: number;
  onHitClick: (target: SearchHitTarget) => void;
}

const Snippet: React.FC<{ hit: SearchHit }> = ({ hit }) => (
  <>
    {hit.snippet.slice(0, hit.matchStart)}
    <Box
      component="mark"
      sx={{ background: 'rgba(250, 204, 21, .45)', color: 'inherit', borderRadius: '2px', px: '1px' }}
    >
      {hit.snippet.slice(hit.matchStart, hit.matchStart + hit.matchLength)}
    </Box>
    {hit.snippet.slice(hit.matchStart + hit.matchLength)}
  </>
);

export const SearchPanel: React.FC<SearchPanelProps> = ({
  tokens, query, onQueryChange, documents, status, folderName, focusSignal, onHitClick,
}) => {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [debounced, setDebounced] = useState(query);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [showAll, setShowAll] = useState<Set<string>>(new Set());
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(query), DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [query]);

  useEffect(() => {
    if (focusSignal > 0) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [focusSignal]);

  // New query: reset per-file expansion state.
  useEffect(() => {
    setCollapsed(new Set());
    setShowAll(new Set());
    setActive(null);
  }, [debounced]);

  const result = useMemo(() => searchDocuments(documents, debounced), [documents, debounced]);
  const tooShort = debounced.trim().length > 0 && debounced.trim().length < MIN_QUERY_LENGTH;

  const open = (path: string, hit: SearchHit, total: number) => {
    setActive(`${path}#${hit.occurrence}`);
    onHitClick({ path, hit, total, query: debounced });
  };

  const toggle = (set: Set<string>, setter: (s: Set<string>) => void, key: string) => {
    const next = new Set(set);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setter(next);
  };

  let statusText: string | null = null;
  if (status.state === 'indexing') {
    statusText = t('fullTextSearch.indexing', { done: status.done, total: status.total });
  } else if (tooShort) {
    statusText = t('fullTextSearch.minChars', { count: MIN_QUERY_LENGTH });
  } else if (debounced.trim() && status.state === 'ready') {
    statusText = result.totalHits === 0
      ? t('fullTextSearch.noResults')
      : `${t('fullTextSearch.hits', { count: result.totalHits })} ${t('fullTextSearch.inFiles', { count: result.files.length })}`;
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
      {/* Search field */}
      <Box sx={{ px: '12px', pb: '6px', flexShrink: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', height: 32, px: '10px', background: tokens.hover }}>
          <Search sx={{ fontSize: 15, color: tokens.fg3 }} />
          <Box
            component="input"
            ref={inputRef}
            value={query}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onQueryChange(e.target.value)}
            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
              if (e.key === 'Escape') onQueryChange('');
              if (e.key === 'Enter') {
                const first = result.files[0];
                const hit = first?.hits[0];
                if (first && hit) open(first.path, hit, first.total);
              }
            }}
            placeholder={t('fullTextSearch.placeholder')}
            aria-label={t('fullTextSearch.placeholder')}
            sx={{
              flex: 1, minWidth: 0, border: 0, outline: 'none',
              background: 'transparent', fontSize: 13, fontFamily: 'inherit',
              color: tokens.fg1, '&::placeholder': { color: tokens.fg3 },
            }}
          />
          {query && (
            <Box
              component="button" type="button" title={t('fullTextSearch.clear')}
              onClick={() => { onQueryChange(''); inputRef.current?.focus(); }}
              sx={{ display: 'flex', p: 0, border: 0, background: 'transparent', color: tokens.fg3, cursor: 'pointer', '&:hover': { color: tokens.fg1 } }}
            >
              <Close sx={{ fontSize: 15 }} />
            </Box>
          )}
        </Box>
        {statusText && (
          <Box role="status" sx={{ fontSize: 11.5, color: tokens.fg3, pt: '6px', px: '2px' }}>
            {statusText}
          </Box>
        )}
      </Box>

      {/* Results */}
      {result.files.length > 0 && (
        <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto', pb: '8px' }}>
          {result.files.map((f) => {
            const isCollapsed = collapsed.has(f.path);
            const all = showAll.has(f.path);
            const visible = all ? f.hits : f.hits.slice(0, HITS_PER_FILE);
            const rel = relativeToFolder(f.path, folderName);
            const dir = rel.includes('/') ? rel.slice(0, rel.lastIndexOf('/')) : '';
            const more = f.hits.length - visible.length;
            return (
              <Box key={f.path}>
                <Box
                  onClick={() => toggle(collapsed, setCollapsed, f.path)}
                  title={rel}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: '6px', height: 26, pl: '10px', pr: '12px',
                    fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap', color: tokens.fg1,
                    '&:hover': { background: tokens.hover },
                  }}
                >
                  <ChevronRight sx={{ fontSize: 16, color: tokens.fg3, transform: isCollapsed ? 'none' : 'rotate(90deg)', transition: 'transform 150ms' }} />
                  <Description sx={{ fontSize: 15, color: tokens.file, flexShrink: 0 }} />
                  <Box sx={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', flexShrink: 1 }}>{f.name}</Box>
                  {dir && (
                    <Box sx={{ color: tokens.fg3, fontSize: 11.5, overflow: 'hidden', textOverflow: 'ellipsis', flex: 1, minWidth: 0 }}>{dir}</Box>
                  )}
                  <Box sx={{ ml: 'auto', flexShrink: 0, fontSize: 11, color: tokens.fg2, background: tokens.hover, px: '6px', borderRadius: '8px' }}>
                    {f.total}
                  </Box>
                </Box>
                {!isCollapsed && visible.map((hit) => {
                  const key = `${f.path}#${hit.occurrence}`;
                  const isActive = active === key;
                  return (
                    <Box
                      key={key}
                      onClick={() => open(f.path, hit, f.total)}
                      title={hit.lineText.trim()}
                      sx={{
                        display: 'flex', alignItems: 'baseline', gap: '8px', py: '3px', pl: '34px', pr: '12px',
                        fontSize: 12.5, lineHeight: 1.4, cursor: 'pointer', color: tokens.fg2,
                        boxShadow: isActive ? `inset 3px 0 0 ${BRAND.ACCENT}` : 'none',
                        background: isActive ? tokens.selBg : 'transparent',
                        '&:hover': { background: isActive ? tokens.selBg : tokens.hover, color: tokens.fg1 },
                      }}
                    >
                      <Box sx={{ flexShrink: 0, minWidth: 24, textAlign: 'right', fontSize: 11, color: tokens.fg3, fontVariantNumeric: 'tabular-nums' }}>
                        {hit.line}
                      </Box>
                      <Box sx={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <Snippet hit={hit} />
                      </Box>
                    </Box>
                  );
                })}
                {!isCollapsed && more > 0 && (
                  <Box
                    component="button" type="button"
                    onClick={() => toggle(showAll, setShowAll, f.path)}
                    sx={{
                      display: 'block', pl: '66px', py: '3px', border: 0, background: 'transparent',
                      fontSize: 12, fontFamily: 'inherit', color: BRAND.ACCENT, cursor: 'pointer',
                      '&:hover': { textDecoration: 'underline' },
                    }}
                  >
                    {t('fullTextSearch.more', { count: more })}
                  </Box>
                )}
              </Box>
            );
          })}
          {result.truncated && (
            <Box sx={{ px: '20px', pt: '8px', fontSize: 11.5, color: tokens.fg3 }}>
              {t('fullTextSearch.truncated')}
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
};
