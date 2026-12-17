import React, { createContext, useContext, useEffect, useRef } from 'react';
import { Box, Tooltip } from '@mui/material';
import { SurfaceTokens, BRAND } from '../../theme/designTokens';
import { GlossaryEntry, ShowMe, termId } from '../../help/types';
import { CoachTarget } from '../../help/coachTargets';
import { HelpIcon } from './HelpIcons';
import { parseRichText, plainText, RichToken } from '../../help/helpModel';

export interface HelpCtx {
  tokens: SurfaceTokens;
  glossary: Record<string, GlossaryEntry>;
  /** Scroll to a section, item or term and expand what is needed to show it. */
  jump: (to: string) => void;
  /** The last jump target; sections expand their item when it is one of theirs. */
  revealed: { id: string; seq: number } | null;
  /** Target that is briefly highlighted after a jump. */
  flashId: string | null;
  /** "Zeig's mir": leave the help and point at an element of the app. */
  onShowMe?: (show: ShowMe, returnTo: string) => void;
  /** Whether an element is on screen once the help is closed. */
  showMeAvailable: (target: CoachTarget) => boolean;
}

export const HelpContext = createContext<HelpCtx | null>(null);

export const useHelp = (): HelpCtx => {
  const ctx = useContext(HelpContext);
  if (!ctx) throw new Error('useHelp outside HelpView');
  return ctx;
};

/** DOM id of a jump target. */
export const helpDomId = (id: string) => `help-${id}`;

/** Calls `onReveal` when a jump targets one of `ids`. */
export function useReveal(ids: string[], onReveal: (id: string) => void) {
  const { revealed } = useHelp();
  const cb = useRef(onReveal);
  cb.current = onReveal;
  const key = ids.join('|');
  useEffect(() => {
    if (revealed && key.split('|').includes(revealed.id)) cb.current(revealed.id);
  }, [revealed, key]);
}

/** Highlight style for the target of the last jump. */
export const flashSx = (active: boolean) => (active ? {
  animation: 'helpFlash 1.6s ease-out',
  '@keyframes helpFlash': {
    '0%': { boxShadow: `0 0 0 3px ${BRAND.ACCENT}` },
    '100%': { boxShadow: '0 0 0 3px transparent' },
  },
} : {});

const TokenView: React.FC<{ tok: RichToken }> = ({ tok }) => {
  const { tokens, glossary, jump } = useHelp();
  switch (tok.kind) {
    case 'text':
      return <>{tok.text}</>;
    case 'bold':
      return <strong>{tok.children.map((c, i) => <TokenView key={i} tok={c} />)}</strong>;
    case 'code':
      return (
        <Box component="code" sx={{
          fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontSize: '0.86em',
          background: tokens.code, color: tokens.fg1, padding: '1px 5px',
          border: `1px solid ${tokens.border}`, whiteSpace: 'nowrap',
        }}>{tok.text}</Box>
      );
    case 'icon':
      return <Box component="span" sx={{ color: BRAND.ACCENT, mx: '1px' }}><HelpIcon name={tok.name} size="1em" /></Box>;
    case 'term': {
      const entry = glossary[tok.term];
      if (!entry) return <>{tok.label}</>;
      return (
        <Tooltip arrow title={<span style={{ fontSize: 12, lineHeight: 1.45 }}><strong>{tok.term}</strong>{entry.long ? ` (${entry.long})` : ''}: {plainText(entry.def)}</span>}>
          <Box
            component="button" type="button"
            onClick={() => jump(termId(tok.term))}
            sx={{
              font: 'inherit', color: 'inherit', background: 'transparent', border: 0, padding: 0,
              cursor: 'help', textDecoration: `underline dotted ${BRAND.ACCENT}`, textUnderlineOffset: '3px',
              '&:hover': { color: BRAND.ACCENT },
            }}
          >{tok.label}</Box>
        </Tooltip>
      );
    }
  }
};

/** Renders help text with **bold**, `code` and {Term} markup. */
export const RichText: React.FC<{ text: string }> = ({ text }) => (
  <>{parseRichText(text).map((tok, i) => <TokenView key={i} tok={tok} />)}</>
);
