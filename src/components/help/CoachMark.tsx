import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { SurfaceTokens, BRAND } from '../../theme/designTokens';
import { GlossaryEntry, ShowMe } from '../../help/types';
import { coachSelector } from '../../help/coachTargets';
import { HelpContext, HelpCtx, RichText } from './helpContext';
import { HelpIcon } from './HelpIcons';

export interface CoachState { show: ShowMe; returnTo: string }

interface CoachMarkProps {
  tokens: SurfaceTokens;
  isDark?: boolean;
  glossary: Record<string, GlossaryEntry>;
  coach: CoachState | null;
  onClose: () => void;
  onBackToHelp: (returnTo: string) => void;
}

const PAD = 6;
const BUBBLE_W = 320;
const GAP = 14;

interface Box4 { top: number; left: number; width: number; height: number }

/** Where the bubble goes: beside the target if there is room, else below or above. */
export function placeBubble(target: Box4, bubbleH: number, view: { width: number; height: number }) {
  const clampX = (x: number) => Math.max(12, Math.min(x, view.width - BUBBLE_W - 12));
  const clampY = (y: number) => Math.max(12, Math.min(y, view.height - bubbleH - 12));
  const right = target.left + target.width + GAP;
  if (right + BUBBLE_W + 12 <= view.width) return { left: right, top: clampY(target.top), side: 'right' as const };
  const below = target.top + target.height + GAP;
  if (below + bubbleH + 12 <= view.height) return { left: clampX(target.left), top: below, side: 'below' as const };
  const above = target.top - GAP - bubbleH;
  if (above >= 12) return { left: clampX(target.left), top: above, side: 'above' as const };
  const left = target.left - GAP - BUBBLE_W;
  return { left: Math.max(12, left), top: clampY(target.top), side: 'left' as const };
}

/**
 * "Zeig's mir": dims the app, outlines one element and explains it in a
 * bubble. The element stays clickable; any click outside the bubble ends
 * the coach mark, so the click still does what it normally does.
 */
export const CoachMark: React.FC<CoachMarkProps> = ({ tokens, isDark, glossary, coach, onClose, onBackToHelp }) => {
  const { t } = useTranslation();
  const [rect, setRect] = useState<Box4 | null>(null);
  const [missing, setMissing] = useState(false);
  const [bubbleH, setBubbleH] = useState(160);
  const bubbleRef = useRef<HTMLDivElement>(null);

  // Follow the element: layout settles after the help closes and may change later.
  useEffect(() => {
    if (!coach) return;
    setRect(null);
    setMissing(false);
    const started = performance.now();
    let frame = 0;
    let scrolled = false;
    const tick = () => {
      const el = document.querySelector<HTMLElement>(coachSelector(coach.show.target));
      if (el) {
        if (!scrolled) { el.scrollIntoView({ block: 'nearest' }); scrolled = true; }
        const r = el.getBoundingClientRect();
        setRect(prev => (prev && prev.top === r.top && prev.left === r.left && prev.width === r.width && prev.height === r.height)
          ? prev : { top: r.top, left: r.left, width: r.width, height: r.height });
        setMissing(false);
      } else if (performance.now() - started > 1200) {
        setMissing(true);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [coach]);

  useLayoutEffect(() => {
    if (bubbleRef.current) setBubbleH(bubbleRef.current.offsetHeight);
  });

  // Esc or any click outside the bubble ends it.
  useEffect(() => {
    if (!coach) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    const onDown = (e: MouseEvent) => {
      if (bubbleRef.current?.contains(e.target as Node)) return;
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('mousedown', onDown, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('mousedown', onDown, true);
    };
  }, [coach, onClose]);

  if (!coach) return null;
  const dim = isDark ? 'rgba(0, 0, 0, 0.68)' : 'rgba(15, 23, 42, 0.45)';

  const view = { width: window.innerWidth, height: window.innerHeight };
  // Padded around the element, but kept inside the window.
  const spot = rect && (() => {
    const top = Math.max(2, rect.top - PAD);
    const left = Math.max(2, rect.left - PAD);
    const bottom = Math.min(view.height - 2, rect.top + rect.height + PAD);
    const right = Math.min(view.width - 2, rect.left + rect.width + PAD);
    return { top, left, width: right - left, height: bottom - top };
  })();
  const pos = spot ? placeBubble(spot, bubbleH, view)
    : { left: (view.width - BUBBLE_W) / 2, top: view.height / 2 - bubbleH / 2, side: 'center' as const };

  const ctx: HelpCtx = {
    tokens, glossary, jump: () => {}, revealed: null, flashId: null, showMeAvailable: () => true,
  };

  const btn = {
    display: 'inline-flex', alignItems: 'center', gap: '6px', height: 30, padding: '0 12px',
    font: 'inherit', fontSize: 13, cursor: 'pointer', border: `1px solid ${tokens.border}`,
  };

  return (
    <HelpContext.Provider value={ctx}>
      {/* Spotlight: the huge shadow dims everything around the target. */}
      {spot && (
        <Box aria-hidden sx={{
          position: 'fixed', zIndex: 1250, pointerEvents: 'none',
          top: spot.top, left: spot.left, width: spot.width, height: spot.height,
          border: `2px solid ${BRAND.ACCENT}`,
          boxShadow: `0 0 0 9999px ${dim}`,
          transition: 'top 150ms, left 150ms, width 150ms, height 150ms',
          '&::after': {
            content: '""', position: 'absolute', inset: -2, border: `2px solid ${BRAND.ACCENT}`,
            animation: 'coachPulse 1.6s ease-out infinite',
          },
          '@keyframes coachPulse': {
            '0%': { opacity: 0.9, transform: 'scale(1)' },
            '100%': { opacity: 0, transform: 'scale(1.08)' },
          },
        }} />
      )}
      {!spot && (
        <Box aria-hidden sx={{ position: 'fixed', inset: 0, zIndex: 1250, pointerEvents: 'none', background: dim }} />
      )}

      {/* Bubble */}
      <Box ref={bubbleRef} role="dialog" aria-live="polite" aria-label={t('help.showMe')} sx={{
        position: 'fixed', zIndex: 1260, top: pos.top, left: pos.left, width: BUBBLE_W,
        background: tokens.chrome, color: tokens.fg1, border: `1px solid ${tokens.border}`,
        borderTop: `3px solid ${BRAND.ACCENT}`, boxShadow: '0 12px 32px rgba(17,24,39,.25)',
        padding: '14px 16px', transition: 'top 150ms, left 150ms',
      }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
          <Box sx={{ color: BRAND.ACCENT, mt: '1px' }}><HelpIcon name="pointer" size={22} accent={BRAND.ACCENT} /></Box>
          <Box sx={{ fontSize: 14, lineHeight: 1.55 }}>
            {missing ? t('help.showMeMissing') : <RichText text={coach.show.text} />}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', mt: '14px' }}>
          <Box component="button" type="button" onClick={() => onBackToHelp(coach.returnTo)}
            sx={{ ...btn, background: tokens.paper, color: tokens.fg1, '&:hover': { background: tokens.hover } }}>
            <ArrowBack sx={{ fontSize: 16 }} />{t('help.backToHelp')}
          </Box>
          <Box component="button" type="button" onClick={onClose} autoFocus
            sx={{ ...btn, borderColor: BRAND.ACCENT, background: BRAND.ACCENT, color: '#fff', fontWeight: 600, '&:hover': { background: BRAND.ACCENT_HOVER } }}>
            {t('help.gotIt')}
          </Box>
        </Box>
      </Box>
    </HelpContext.Provider>
  );
};
