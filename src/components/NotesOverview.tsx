import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box } from '@mui/material';
import { ChevronRight, Description, LinkOff, StickyNote2Outlined } from '@mui/icons-material';
import { SurfaceTokens, BRAND } from '../theme/designTokens';
import { relativeToFolder } from '../utils/filePathClipboard';

export interface NoteEntry {
  id: string;
  /** Highlighted text. */
  text: string;
  note: string;
  heading: string;
  /** Only known for the open document: the highlight could not be found again. */
  detached?: boolean;
}

export interface NoteGroup {
  path: string;
  name: string;
  scratchpad: string;
  marks: NoteEntry[];
}

interface NotesOverviewProps {
  tokens: SurfaceTokens;
  groups: NoteGroup[];
  currentPath: string | null;
  folderName?: string | null;
  /** `markId` null opens the document note. */
  onOpen: (path: string, markId: string | null, el: HTMLElement) => void;
}

const clamp = (lines: number) => ({
  display: '-webkit-box',
  WebkitLineClamp: lines,
  WebkitBoxOrient: 'vertical' as const,
  overflow: 'hidden',
});

/** Sidebar list of the highlights and notes of all documents in the folder. */
export const NotesOverview: React.FC<NotesOverviewProps> = ({ tokens, groups, currentPath, folderName, onOpen }) => {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  if (groups.length === 0) {
    return (
      <Box sx={{ px: '20px', pb: '12px', fontSize: 12, lineHeight: 1.5, color: tokens.fg3 }}>
        {t('notesOverview.empty')}
      </Box>
    );
  }

  const toggle = (path: string) => {
    const next = new Set(collapsed);
    if (next.has(path)) next.delete(path);
    else next.add(path);
    setCollapsed(next);
  };

  const entrySx = {
    display: 'block', width: '100%', textAlign: 'left' as const, border: 0, background: 'transparent',
    fontFamily: 'inherit', cursor: 'pointer', py: '4px', pl: '34px', pr: '12px',
    '&:hover': { background: tokens.hover },
  };

  return (
    <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto', pb: '8px' }}>
      {groups.map((g) => {
        const isCollapsed = collapsed.has(g.path);
        const isCurrent = g.path === currentPath;
        const count = g.marks.length + (g.scratchpad.trim() ? 1 : 0);
        const rel = relativeToFolder(g.path, folderName);
        return (
          <Box key={g.path}>
            <Box
              onClick={() => toggle(g.path)}
              title={rel}
              sx={{
                display: 'flex', alignItems: 'center', gap: '6px', height: 26, pl: '10px', pr: '12px',
                fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap', color: tokens.fg1,
                boxShadow: isCurrent ? `inset 3px 0 0 ${BRAND.ACCENT}` : 'none',
                '&:hover': { background: tokens.hover },
              }}
            >
              <ChevronRight sx={{ fontSize: 16, color: tokens.fg3, transform: isCollapsed ? 'none' : 'rotate(90deg)', transition: 'transform 150ms' }} />
              <Description sx={{ fontSize: 15, color: tokens.file, flexShrink: 0 }} />
              <Box sx={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', flex: 1, minWidth: 0 }}>{g.name}</Box>
              <Box sx={{ flexShrink: 0, fontSize: 11, color: tokens.fg2, background: tokens.hover, px: '6px', borderRadius: '8px' }}>
                {count}
              </Box>
            </Box>

            {!isCollapsed && g.scratchpad.trim() && (
              <Box
                component="button" type="button"
                onClick={(e: React.MouseEvent<HTMLElement>) => onOpen(g.path, null, e.currentTarget)}
                sx={entrySx}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: 11, fontWeight: 600, color: tokens.fg3, mb: '2px' }}>
                  <StickyNote2Outlined sx={{ fontSize: 13 }} />
                  {t('notes.documentNote')}
                </Box>
                <Box sx={{ fontSize: 12.5, lineHeight: 1.4, color: tokens.fg1, whiteSpace: 'pre-wrap', ...clamp(3) }}>
                  {g.scratchpad.trim()}
                </Box>
              </Box>
            )}

            {!isCollapsed && g.marks.map((m) => (
              <Box
                key={m.id}
                component="button" type="button"
                title={m.heading || undefined}
                onClick={(e: React.MouseEvent<HTMLElement>) => onOpen(g.path, m.id, e.currentTarget)}
                sx={entrySx}
              >
                <Box sx={{ fontSize: 12.5, lineHeight: 1.5, ...clamp(2) }}>
                  <Box
                    component="span"
                    sx={{
                      color: '#111827', background: '#ffe14d', px: '2px',
                      boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone',
                      opacity: m.detached ? 0.55 : 1,
                    }}
                  >
                    {m.text.trim()}
                  </Box>
                </Box>
                {m.note.trim() && (
                  <Box sx={{ mt: '3px', fontSize: 12.5, lineHeight: 1.4, color: tokens.fg2, whiteSpace: 'pre-wrap', ...clamp(3) }}>
                    {m.note.trim()}
                  </Box>
                )}
                {m.detached && (
                  <Box sx={{ mt: '3px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: 11, color: tokens.fg3 }}>
                    <LinkOff sx={{ fontSize: 13 }} />{t('notes.detached')}
                  </Box>
                )}
              </Box>
            ))}
          </Box>
        );
      })}
    </Box>
  );
};
