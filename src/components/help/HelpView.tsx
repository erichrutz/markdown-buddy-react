import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box } from '@mui/material';
import { HelpOutline, Close, Search, AccessTime, PersonOutline } from '@mui/icons-material';
import { SurfaceTokens, BRAND, PRODUCT_NAME } from '../../theme/designTokens';
import { HelpContent, HelpSection, ShowMe } from '../../help/types';
import { CoachTarget } from '../../help/coachTargets';
import { HelpIcon } from './HelpIcons';
import { buildTargetIndex, searchHelp } from '../../help/helpModel';
import { HelpContext, HelpCtx, RichText, helpDomId, flashSx } from './helpContext';
import {
  HowtoSection, TroubleshootSection, DecisionSection, FaqSection, ShortcutsSection, GlossarySection, JumpLink,
} from './HelpSections';
import packageJson from '../../../package.json';

export interface HelpJumpRequest { to: string; seq: number }

interface HelpViewProps {
  tokens: SurfaceTokens;
  content: HelpContent;
  onClose: () => void;
  /** Jump requested from outside, e.g. the sidebar outline or the `?` key. */
  jumpRequest?: HelpJumpRequest | null;
  /** Reports the section currently at the top of the view. */
  onActiveSectionChange?: (id: string | null) => void;
  /** "Zeig's mir": close the help and point at an element of the app. */
  onShowMe?: (show: ShowMe, returnTo: string) => void;
  showMeAvailable?: (target: CoachTarget) => boolean;
}

const TRANSITION = 'background 180ms cubic-bezier(.4,0,.2,1), color 180ms cubic-bezier(.4,0,.2,1)';

const SectionBody: React.FC<{ section: HelpSection }> = ({ section }) => {
  switch (section.type) {
    case 'howto': return <HowtoSection section={section} />;
    case 'troubleshoot': return <TroubleshootSection section={section} />;
    case 'decision': return <DecisionSection section={section} />;
    case 'faq': return <FaqSection section={section} />;
    case 'shortcuts': return <ShortcutsSection section={section} />;
    case 'glossary': return <GlossarySection />;
  }
};

export const HelpView: React.FC<HelpViewProps> = ({
  tokens, content, onClose, jumpRequest, onActiveSectionChange, onShowMe, showMeAvailable = () => true,
}) => {
  const { t } = useTranslation();
  const scrollRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [revealed, setRevealed] = useState<HelpCtx['revealed']>(null);
  const [flashId, setFlashId] = useState<string | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [query, setQuery] = useState('');
  const [resultIdx, setResultIdx] = useState(0);

  const targets = useMemo(() => buildTargetIndex(content), [content]);
  const results = useMemo(() => searchHelp(content, query), [content, query]);
  useEffect(() => setResultIdx(0), [query]);

  const jump = useCallback((to: string) => {
    if (!targets.has(to)) return;
    setRevealed(r => ({ id: to, seq: (r?.seq ?? 0) + 1 }));
    // Let the sections expand the target before scrolling to it.
    setTimeout(() => {
      const el = document.getElementById(helpDomId(to));
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (flashTimer.current) clearTimeout(flashTimer.current);
      setFlashId(null);
      requestAnimationFrame(() => setFlashId(to));
      flashTimer.current = setTimeout(() => setFlashId(null), 1700);
    }, 60);
  }, [targets]);

  useEffect(() => () => { if (flashTimer.current) clearTimeout(flashTimer.current); }, []);

  // Jumps requested from outside (sidebar, keyboard).
  useEffect(() => {
    if (jumpRequest) jump(jumpRequest.to);
  }, [jumpRequest, jump]);

  // Track the section at the top of the view for the sidebar outline.
  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller || !onActiveSectionChange) return;
    const update = () => {
      const top = scroller.getBoundingClientRect().top + 96;
      let active: string | null = null;
      for (const s of content.SECTIONS) {
        const el = document.getElementById(helpDomId(s.id));
        if (el && el.getBoundingClientRect().top <= top) active = s.id;
      }
      onActiveSectionChange(active);
    };
    update();
    scroller.addEventListener('scroll', update, { passive: true });
    return () => scroller.removeEventListener('scroll', update);
  }, [content, onActiveSectionChange]);

  const ctx: HelpCtx = { tokens, glossary: content.GLOSSARY, jump, revealed, flashId, onShowMe, showMeAvailable };
  const { intro, next } = content.PAGE;

  const pickResult = (i: number) => {
    const r = results[i];
    if (!r) return;
    setQuery('');
    searchRef.current?.blur();
    jump(r.to);
  };

  return (
    <HelpContext.Provider value={ctx}>
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* ===== Header ===== */}
        <Box sx={{
          height: 72, flexShrink: 0, display: 'flex', alignItems: 'center', gap: '16px',
          padding: '0 16px 0 24px', borderBottom: `1px solid ${tokens.border}`, background: tokens.chrome,
          position: 'relative', zIndex: 20,
        }}>
          <HelpOutline sx={{ fontSize: 22, color: BRAND.ACCENT }} />
          <Box sx={{ fontSize: 17, fontWeight: 600, letterSpacing: '-0.01em', color: tokens.fg1, whiteSpace: 'nowrap' }}>{content.PAGE.title}</Box>
          <Box sx={{ flex: 1 }} />

          {/* Help search */}
          <Box sx={{ position: 'relative', width: 'min(360px, 40vw)' }}>
            <Box sx={{
              display: 'flex', alignItems: 'center', gap: '8px', height: 36, padding: '0 10px',
              border: `1px solid ${tokens.border}`, background: tokens.field,
              '&:focus-within': { borderColor: BRAND.ACCENT },
            }}>
              <Search sx={{ fontSize: 18, color: tokens.fg3 }} />
              <Box component="input" ref={searchRef} value={query} placeholder={t('help.searchPlaceholder')}
                aria-label={t('help.searchPlaceholder')}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
                onKeyDown={(e: React.KeyboardEvent) => {
                  if (e.key === 'Escape') { setQuery(''); }
                  else if (e.key === 'ArrowDown') { e.preventDefault(); setResultIdx(i => Math.min(i + 1, results.length - 1)); }
                  else if (e.key === 'ArrowUp') { e.preventDefault(); setResultIdx(i => Math.max(i - 1, 0)); }
                  else if (e.key === 'Enter') { pickResult(resultIdx); }
                }}
                sx={{ flex: 1, minWidth: 0, border: 0, outline: 'none', background: 'transparent', color: tokens.fg1, font: 'inherit', fontSize: 13.5 }}
              />
            </Box>
            {query.trim().length >= 2 && (
              <Box role="listbox" sx={{
                position: 'absolute', top: 40, right: 0, width: 'max(100%, 420px)', maxHeight: '60vh', overflow: 'auto',
                background: tokens.chrome, border: `1px solid ${tokens.border}`, boxShadow: '0 8px 24px rgba(17,24,39,.12)',
              }}>
                {results.length === 0 && (
                  <Box sx={{ padding: '12px 14px', fontSize: 13, color: tokens.fg3 }}>{t('help.noResults')}</Box>
                )}
                {results.map((r, i) => (
                  <Box key={r.to + r.title} role="option" aria-selected={i === resultIdx}
                    onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); pickResult(i); }}
                    onMouseEnter={() => setResultIdx(i)}
                    sx={{
                      padding: '8px 14px', cursor: 'pointer', borderBottom: `1px solid ${tokens.border}`,
                      background: i === resultIdx ? tokens.hover : 'transparent',
                      boxShadow: i === resultIdx ? `inset 3px 0 0 ${BRAND.ACCENT}` : 'none',
                    }}>
                    <Box sx={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
                      <Box sx={{ flex: 1, minWidth: 0, fontSize: 13.5, fontWeight: 600, color: tokens.fg1 }}>{r.title}</Box>
                      <Box sx={{ fontSize: 11, color: tokens.fg3, whiteSpace: 'nowrap' }}>{r.section}</Box>
                    </Box>
                    {r.snippet && <Box sx={{ fontSize: 12, color: tokens.fg2, mt: '2px', lineHeight: 1.4 }}>{r.snippet}</Box>}
                  </Box>
                ))}
              </Box>
            )}
          </Box>

          <Box component="button" type="button" onClick={onClose} sx={{
            display: 'inline-flex', alignItems: 'center', gap: '6px', height: 36, padding: '0 12px',
            border: `1px solid ${tokens.border}`, background: tokens.paper, color: tokens.fg1,
            font: 'inherit', fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap', transition: TRANSITION,
            '&:hover': { background: tokens.hover },
          }}>
            <Close sx={{ fontSize: 18 }} />{t('help.close')}
          </Box>
        </Box>

        {/* ===== Content ===== */}
        <Box ref={scrollRef} sx={{ flex: 1, minHeight: 0, overflow: 'auto', background: tokens.canvas }}>
          <Box sx={{ maxWidth: 880, margin: '0 auto', padding: '32px 32px 48px' }}>

            {/* Intro */}
            <Box component="section" sx={{ background: tokens.paper, border: `1px solid ${tokens.border}`, borderTop: `3px solid ${BRAND.ACCENT}`, padding: '24px 28px', mb: '32px' }}>
              <Box sx={{ fontSize: 22, lineHeight: 1.35, fontWeight: 400, color: tokens.fg1, letterSpacing: '-0.01em' }}>
                <RichText text={intro.message} />
              </Box>
              {intro.text && <Box sx={{ fontSize: 14.5, lineHeight: 1.6, color: tokens.fg2, mt: '10px' }}><RichText text={intro.text} /></Box>}
              {(intro.audience || intro.time) && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '16px', mt: '12px', fontSize: 12.5, color: tokens.fg3 }}>
                  {intro.audience && <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}><PersonOutline sx={{ fontSize: 16 }} />{t('help.audience')}: {intro.audience}</Box>}
                  {intro.time && <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}><AccessTime sx={{ fontSize: 16 }} />{t('help.time')}: {intro.time}</Box>}
                </Box>
              )}
              {intro.points && (
                <Box component="ul" sx={{ listStyle: 'none', m: '18px 0 0', p: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {intro.points.map((p, i) => (
                    <Box component="li" key={i} sx={{ display: 'flex', gap: '10px', fontSize: 14.5, lineHeight: 1.55, color: tokens.fg2 }}>
                      <Box sx={{ width: 6, height: 6, background: BRAND.ACCENT, flexShrink: 0, mt: '8px' }} />
                      <span>{p.value && <strong>{p.value} </strong>}<RichText text={p.text} /></span>
                    </Box>
                  ))}
                </Box>
              )}
              {intro.entries && (
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px', mt: '22px' }}>
                  {intro.entries.map(e => (
                    <Box key={e.to + e.label} component="button" type="button" onClick={() => jump(e.to)} sx={{
                      textAlign: 'left', padding: '14px', font: 'inherit', cursor: 'pointer',
                      border: `1px solid ${tokens.border}`, background: tokens.paper, color: tokens.fg1,
                      display: 'flex', flexDirection: 'column', gap: '4px', transition: TRANSITION,
                      '&:hover': { borderColor: BRAND.ACCENT, background: tokens.selBg },
                    }}>
                      {e.icon && (
                        <Box sx={{ width: 44, height: 44, mb: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: tokens.selBg, color: BRAND.ACCENT }}>
                          <HelpIcon name={e.icon} size={28} accent={BRAND.ACCENT} />
                        </Box>
                      )}
                      <Box sx={{ fontSize: 14, fontWeight: 600 }}>{e.label}</Box>
                      {e.sub && <Box sx={{ fontSize: 12.5, color: tokens.fg3 }}>{e.sub}</Box>}
                    </Box>
                  ))}
                </Box>
              )}
            </Box>

            {/* Sections */}
            {content.SECTIONS.map((s, i) => (
              <Box component="section" key={s.id} id={helpDomId(s.id)} aria-labelledby={helpDomId(s.id) + '-title'}
                sx={{ mb: '40px', scrollMarginTop: '16px' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px', mb: s.desc ? '4px' : '14px', ...flashSx(flashId === s.id) }}>
                  <Box sx={{
                    width: 28, height: 28, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: BRAND.ACCENT, color: '#fff', fontSize: 13, fontWeight: 700,
                  }}>{i + 1}</Box>
                  <Box component="h2" id={helpDomId(s.id) + '-title'} sx={{ m: 0, fontSize: 20, fontWeight: 600, color: tokens.fg1, letterSpacing: '-0.01em' }}>{s.title}</Box>
                </Box>
                {s.desc && <Box sx={{ fontSize: 14, color: tokens.fg3, mb: '14px', pl: '40px' }}><RichText text={s.desc} /></Box>}
                <SectionBody section={s} />
              </Box>
            ))}

            {/* What next */}
            {next && (
              <Box component="section" sx={{ border: `1px solid ${tokens.border}`, background: tokens.paper, padding: '18px 22px' }}>
                <Box sx={{ fontSize: 16, fontWeight: 600, color: tokens.fg1, mb: '6px' }}>{t('help.next')}</Box>
                <Box sx={{ fontSize: 14, lineHeight: 1.6, color: tokens.fg2 }}><RichText text={next.text} /></Box>
                {next.links && (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '18px', mt: '10px' }}>
                    {next.links.map(l => <JumpLink key={l.to} to={l.to}>{l.label}</JumpLink>)}
                  </Box>
                )}
              </Box>
            )}

            <Box sx={{ mt: '24px', fontSize: 12, color: tokens.fg3, textAlign: 'center' }}>
              {content.PAGE.footer ?? t('help.footer', { product: PRODUCT_NAME, version: packageJson.version })}
            </Box>
          </Box>
        </Box>
      </Box>
    </HelpContext.Provider>
  );
};
