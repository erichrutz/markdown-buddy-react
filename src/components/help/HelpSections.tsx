import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box } from '@mui/material';
import { Check, ExpandMore, Replay, ArrowBack, Search, ArrowForward } from '@mui/icons-material';
import { BRAND } from '../../theme/designTokens';
import { HelpSection, ShowMe, termId } from '../../help/types';
import { COACH_TARGETS } from '../../help/coachTargets';
import { HelpIcon } from './HelpIcons';
import { plainText } from '../../help/helpModel';
import { RichText, useHelp, useReveal, helpDomId, flashSx } from './helpContext';

type SectionOf<T extends HelpSection['type']> = Extract<HelpSection, { type: T }>;

const TRANSITION = 'background 180ms cubic-bezier(.4,0,.2,1), color 180ms cubic-bezier(.4,0,.2,1)';

// ---------------------------------------------------------------------------
// Shared building blocks
// ---------------------------------------------------------------------------

/** Text link that jumps inside the help. */
export const JumpLink: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => {
  const { jump } = useHelp();
  return (
    <Box component="button" type="button" onClick={() => jump(to)} sx={{
      font: 'inherit', fontSize: 13, fontWeight: 600, color: BRAND.ACCENT, background: 'transparent',
      border: 0, padding: 0, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px',
      '&:hover': { textDecoration: 'underline' },
    }}>
      {children}
      <ArrowForward sx={{ fontSize: 14 }} />
    </Box>
  );
};

/** "Zeig's mir": closes the help and points at the element in the app. */
export const ShowMeButton: React.FC<{ show?: ShowMe; returnTo: string }> = ({ show, returnTo }) => {
  const { t } = useTranslation();
  const { tokens, onShowMe, showMeAvailable } = useHelp();
  if (!show || !onShowMe) return null;
  const available = showMeAvailable(show.target);
  const needs = COACH_TARGETS[show.target];
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
      <Box component="button" type="button" disabled={!available}
        onClick={() => onShowMe(show, returnTo)}
        sx={{
          display: 'inline-flex', alignItems: 'center', gap: '6px', height: 30, padding: '0 12px',
          border: `1px solid ${available ? BRAND.ACCENT : tokens.border}`, background: tokens.paper,
          color: available ? BRAND.ACCENT : tokens.fg3, font: 'inherit', fontSize: 13, fontWeight: 600,
          cursor: available ? 'pointer' : 'not-allowed', transition: TRANSITION,
          '&:hover': available ? { background: tokens.selBg } : {},
        }}
      >
        <HelpIcon name="pointer" size={18} accent={BRAND.ACCENT} />{t('help.showMe')}
      </Box>
      {!available && (
        <Box component="span" sx={{ fontSize: 12, color: tokens.fg3 }}>
          {needs === 'file' ? t('help.showMeNeedsFile') : t('help.showMeNeedsFolder')}
        </Box>
      )}
    </Box>
  );
};

/** Expandable row used by troubleshooting and FAQ entries. */
const Accordion: React.FC<{
  id?: string; open: boolean; onToggle: () => void;
  title: React.ReactNode; sub?: React.ReactNode; badge?: string; children: React.ReactNode;
}> = ({ id, open, onToggle, title, sub, badge, children }) => {
  const { tokens, flashId } = useHelp();
  return (
    <Box id={id ? helpDomId(id) : undefined} sx={{
      border: `1px solid ${tokens.border}`, background: tokens.paper, scrollMarginTop: '16px',
      ...flashSx(!!id && flashId === id),
    }}>
      <Box component="button" type="button" aria-expanded={open} onClick={onToggle} sx={{
        width: '100%', display: 'flex', alignItems: 'flex-start', gap: '12px', textAlign: 'left',
        padding: '12px 14px', border: 0, background: open ? tokens.hover : 'transparent',
        color: tokens.fg1, font: 'inherit', cursor: 'pointer', transition: TRANSITION,
        '&:hover': { background: tokens.hover },
      }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ fontSize: 14, fontWeight: 600, lineHeight: 1.4 }}>{title}</Box>
          {sub && <Box sx={{ fontSize: 12.5, color: tokens.fg3, mt: '2px', lineHeight: 1.4 }}>{sub}</Box>}
        </Box>
        {badge && (
          <Box sx={{ fontSize: 11, color: tokens.fg2, border: `1px solid ${tokens.border}`, px: '6px', py: '1px', whiteSpace: 'nowrap', mt: '2px' }}>{badge}</Box>
        )}
        <ExpandMore sx={{ fontSize: 20, color: tokens.fg3, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }} />
      </Box>
      {open && (
        <Box sx={{ padding: '4px 14px 14px', fontSize: 14, lineHeight: 1.6, color: tokens.fg2 }}>{children}</Box>
      )}
    </Box>
  );
};

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { tokens } = useHelp();
  return (
    <Box sx={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: tokens.fg3, mt: '10px', mb: '2px' }}>
      {children}
    </Box>
  );
};

const smallBtnSx = (tokens: ReturnType<typeof useHelp>['tokens']) => ({
  display: 'inline-flex', alignItems: 'center', gap: '6px', height: 30, padding: '0 12px',
  border: `1px solid ${tokens.border}`, background: tokens.paper, color: tokens.fg1,
  font: 'inherit', fontSize: 13, cursor: 'pointer', transition: TRANSITION,
  '&:hover': { background: tokens.hover },
});

// ---------------------------------------------------------------------------
// How-to: steps to tick off, progress kept in localStorage
// ---------------------------------------------------------------------------

const progressKey = (sectionId: string) => `markdownBuddy.help.progress.${sectionId}`;

function loadProgress(sectionId: string): string[] {
  try {
    const raw = localStorage.getItem(progressKey(sectionId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveProgress(sectionId: string, done: string[]) {
  try {
    if (done.length) localStorage.setItem(progressKey(sectionId), JSON.stringify(done));
    else localStorage.removeItem(progressKey(sectionId));
  } catch { /* storage unavailable: progress is just not kept */ }
}

export const HowtoSection: React.FC<{ section: SectionOf<'howto'> }> = ({ section }) => {
  const { t } = useTranslation();
  const { tokens, flashId } = useHelp();
  const keys = section.steps.map((s, i) => s.id ?? `step-${i}`);
  const [done, setDone] = useState<string[]>(() => loadProgress(section.id));
  const firstOpen = keys.findIndex(k => !done.includes(k));
  const [openIdx, setOpenIdx] = useState<number>(firstOpen);

  useReveal(keys, id => setOpenIdx(keys.indexOf(id)));

  const update = (next: string[]) => { setDone(next); saveProgress(section.id, next); };
  const toggleDone = (i: number) => {
    const key = keys[i] ?? '';
    if (done.includes(key)) {
      update(done.filter(k => k !== key));
    } else {
      const next = [...done, key];
      update(next);
      const after = keys.findIndex((k, j) => j > i && !next.includes(k));
      setOpenIdx(after);
    }
  };
  const count = keys.filter(k => done.includes(k)).length;
  const allDone = count === keys.length;

  return (
    <Box>
      {/* Progress */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px', mb: '12px' }}>
        <Box sx={{ flex: 1, height: 4, background: tokens.border, position: 'relative' }}>
          <Box sx={{ position: 'absolute', inset: 0, width: `${(count / keys.length) * 100}%`, background: BRAND.ACCENT, transition: 'width 250ms' }} />
        </Box>
        <Box sx={{ fontSize: 12, color: tokens.fg3, whiteSpace: 'nowrap' }}>{t('help.progress', { done: count, total: keys.length })}</Box>
        {count > 0 && (
          <Box component="button" type="button" onClick={() => { update([]); setOpenIdx(0); }} sx={{ ...smallBtnSx(tokens), height: 26, fontSize: 12 }}>
            <Replay sx={{ fontSize: 14 }} />{t('help.restart')}
          </Box>
        )}
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {section.steps.map((step, i) => {
          const key = keys[i] ?? '';
          const isDone = done.includes(key);
          const isOpen = openIdx === i;
          return (
            <Box key={key} id={step.id ? helpDomId(step.id) : undefined} sx={{
              border: `1px solid ${isOpen ? BRAND.ACCENT : tokens.border}`, background: tokens.paper,
              scrollMarginTop: '16px', ...flashSx(!!step.id && flashId === step.id),
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px' }}>
                <Box
                  component="button" type="button" role="checkbox" aria-checked={isDone}
                  title={isDone ? t('help.markUndone') : t('help.markDone')}
                  onClick={() => toggleDone(i)}
                  sx={{
                    width: 26, height: 26, flexShrink: 0, borderRadius: '50%', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: `2px solid ${isDone ? BRAND.ACCENT : tokens.border2}`,
                    background: isDone ? BRAND.ACCENT : 'transparent',
                    color: isDone ? '#fff' : tokens.fg2, font: 'inherit', fontSize: 12, fontWeight: 700,
                  }}
                >
                  {isDone ? <Check sx={{ fontSize: 16 }} /> : i + 1}
                </Box>
                <Box component="button" type="button" aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? -1 : i)}
                  sx={{
                    flex: 1, minWidth: 0, textAlign: 'left', border: 0, background: 'transparent', padding: 0,
                    font: 'inherit', fontSize: 14.5, fontWeight: 600, cursor: 'pointer',
                    color: isDone && !isOpen ? tokens.fg3 : tokens.fg1,
                    textDecoration: isDone && !isOpen ? 'line-through' : 'none',
                  }}
                >{step.title}</Box>
                <ExpandMore sx={{ fontSize: 20, color: tokens.fg3, transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }} />
              </Box>
              {isOpen && (
                <Box sx={{ padding: '0 14px 14px 52px', fontSize: 14, lineHeight: 1.6, color: tokens.fg2 }}>
                  {step.text && <Box><RichText text={step.text} /></Box>}
                  {step.list && (
                    <Box component="ul" sx={{ m: '6px 0 0', pl: '20px' }}>
                      {step.list.map((li, j) => <li key={j}><RichText text={li} /></li>)}
                    </Box>
                  )}
                  {step.result && (
                    <Box sx={{ mt: '10px', padding: '8px 12px', background: tokens.selBg, color: tokens.fg1, borderLeft: `3px solid ${BRAND.ACCENT}` }}>
                      <Box component="span" sx={{ fontWeight: 600 }}>{t('help.result')}</Box>{' '}<RichText text={step.result} />
                    </Box>
                  )}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px', mt: '12px', flexWrap: 'wrap' }}>
                    {!isDone && (
                      <Box component="button" type="button" onClick={() => toggleDone(i)} sx={{
                        ...smallBtnSx(tokens), background: BRAND.ACCENT, borderColor: BRAND.ACCENT, color: '#fff',
                        '&:hover': { background: BRAND.ACCENT_HOVER },
                      }}>
                        <Check sx={{ fontSize: 16 }} />{t('help.markDone')}
                      </Box>
                    )}
                    <ShowMeButton show={step.show} returnTo={step.id ?? section.id} />
                    {step.trouble && (
                      <Box sx={{ fontSize: 13, color: tokens.fg3, display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {t('help.trouble')} <JumpLink to={step.trouble.to}>{step.trouble.label}</JumpLink>
                      </Box>
                    )}
                  </Box>
                </Box>
              )}
            </Box>
          );
        })}
      </Box>

      {allDone && section.done && (
        <Box sx={{ mt: '12px', padding: '12px 14px', background: tokens.selBg, color: tokens.fg1, display: 'flex', gap: '10px', alignItems: 'center', fontSize: 14 }}>
          <Check sx={{ fontSize: 20, color: BRAND.ACCENT }} />
          <span><RichText text={section.done} /></span>
        </Box>
      )}
    </Box>
  );
};

// ---------------------------------------------------------------------------
// Troubleshooting: filter by words and category
// ---------------------------------------------------------------------------

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

export const TroubleshootSection: React.FC<{ section: SectionOf<'troubleshoot'> }> = ({ section }) => {
  const { t } = useTranslation();
  const { tokens } = useHelp();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const keys = section.items.map((it, i) => it.id ?? `trouble-${i}`);

  useReveal(keys, id => { setQuery(''); setCat(null); setOpenId(id); });

  const cats = useMemo(() => Array.from(new Set(section.items.map(it => it.cat).filter((c): c is string => !!c))), [section.items]);
  const words = norm(query).split(/\s+/).filter(Boolean);
  const visible = section.items.map((it, i) => ({ it, key: keys[i] ?? '' })).filter(({ it }) => {
    if (cat && it.cat !== cat) return false;
    if (!words.length) return true;
    const hay = norm([it.symptom, it.sub, it.cause, it.fix, ...(it.steps ?? []), ...(it.keywords ?? [])].filter(Boolean).map(s => plainText(s as string)).join(' '));
    return words.every(w => hay.includes(w));
  });

  const chip = (label: string, active: boolean, onClick: () => void) => (
    <Box key={label} component="button" type="button" onClick={onClick} aria-pressed={active} sx={{
      height: 28, padding: '0 12px', font: 'inherit', fontSize: 12.5, cursor: 'pointer',
      border: `1px solid ${active ? BRAND.ACCENT : tokens.border}`,
      background: active ? tokens.selBg : tokens.paper, color: active ? tokens.selFg : tokens.fg2,
      fontWeight: active ? 600 : 400, transition: TRANSITION,
      '&:hover': { background: active ? tokens.selBg : tokens.hover },
    }}>{label}</Box>
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', border: `1px solid ${tokens.border}`, background: tokens.field, padding: '0 10px', height: 38, mb: '10px' }}>
        <Search sx={{ fontSize: 18, color: tokens.fg3 }} />
        <Box component="input" value={query} placeholder={section.placeholder}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
          sx={{ flex: 1, minWidth: 0, border: 0, outline: 'none', background: 'transparent', color: tokens.fg1, font: 'inherit', fontSize: 14 }}
        />
      </Box>
      {cats.length > 1 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '6px', mb: '12px' }}>
          {chip(t('help.all'), cat === null, () => setCat(null))}
          {cats.map(c => chip(c, cat === c, () => setCat(cat === c ? null : c)))}
        </Box>
      )}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {visible.map(({ it, key }) => (
          <Accordion key={key} id={it.id} open={openId === key} onToggle={() => setOpenId(openId === key ? null : key)}
            title={it.symptom} sub={it.sub} badge={cat ? undefined : it.cat}>
            {it.cause && <><Label>{t('help.cause')}</Label><Box><RichText text={it.cause} /></Box></>}
            {(it.fix || it.steps) && <Label>{t('help.fix')}</Label>}
            {it.fix && <Box><RichText text={it.fix} /></Box>}
            {it.steps && (
              <Box component="ol" sx={{ m: '4px 0 0', pl: '22px' }}>
                {it.steps.map((s, j) => <li key={j}><RichText text={s} /></li>)}
              </Box>
            )}
            {it.show && <Box sx={{ mt: '12px' }}><ShowMeButton show={it.show} returnTo={it.id ?? section.id} /></Box>}
            {it.who && (
              <Box sx={{ mt: '10px', padding: '8px 12px', borderLeft: `3px solid ${tokens.border2}`, background: tokens.hover, color: tokens.fg1 }}>
                <RichText text={it.who} />
              </Box>
            )}
          </Accordion>
        ))}
        {visible.length === 0 && (
          <Box sx={{ fontSize: 13, color: tokens.fg3, padding: '12px 0' }}>{t('help.noTroubleMatch')}</Box>
        )}
      </Box>
    </Box>
  );
};

// ---------------------------------------------------------------------------
// Decision helper: answer questions until a result is reached
// ---------------------------------------------------------------------------

export const DecisionSection: React.FC<{ section: SectionOf<'decision'> }> = ({ section }) => {
  const { t } = useTranslation();
  const { tokens } = useHelp();
  const [path, setPath] = useState<string[]>([section.start]);
  const current = path[path.length - 1] ?? section.start;
  const node = section.nodes[current];
  const result = section.results[current];

  const answers = path.slice(0, -1).map((nid, i) => {
    const opt = section.nodes[nid]?.options.find(o => o.to === path[i + 1]);
    return { q: section.nodes[nid]?.q ?? '', a: opt?.label ?? '' };
  });

  return (
    <Box sx={{ border: `1px solid ${tokens.border}`, background: tokens.paper, padding: '16px' }}>
      {answers.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '6px', mb: '12px', fontSize: 12.5, color: tokens.fg3 }}>
          {answers.map((a, i) => (
            <Box key={i} title={a.q} sx={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '2px 8px', background: tokens.hover, color: tokens.fg2 }}><Check sx={{ fontSize: 14, color: BRAND.ACCENT }} />{a.a}</Box>
          ))}
        </Box>
      )}

      {node && (
        <>
          <Box sx={{ fontSize: 16, fontWeight: 600, color: tokens.fg1, mb: node.hint ? '4px' : '12px' }}>{node.q}</Box>
          {node.hint && <Box sx={{ fontSize: 13, color: tokens.fg3, mb: '12px' }}><RichText text={node.hint} /></Box>}
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '8px' }}>
            {node.options.map(o => (
              <Box key={o.label} component="button" type="button" onClick={() => setPath([...path, o.to])} sx={{
                textAlign: 'left', padding: '12px 14px', font: 'inherit', cursor: 'pointer',
                border: `1px solid ${tokens.border}`, background: tokens.paper, color: tokens.fg1,
                transition: TRANSITION,
                '&:hover': { borderColor: BRAND.ACCENT, background: tokens.selBg },
              }}>
                <Box sx={{ fontSize: 14, fontWeight: 600 }}>{o.label}</Box>
                {o.sub && <Box sx={{ fontSize: 12.5, color: tokens.fg3, mt: '2px' }}>{o.sub}</Box>}
              </Box>
            ))}
          </Box>
        </>
      )}

      {result && (
        <Box sx={{ borderLeft: `3px solid ${BRAND.ACCENT}`, background: tokens.selBg, padding: '12px 14px' }}>
          <Box sx={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: BRAND.ACCENT }}>
            {section.resultLabel ?? t('help.result_default')}
          </Box>
          <Box sx={{ fontSize: 16, fontWeight: 600, color: tokens.fg1, mt: '2px' }}>{result.title}</Box>
          {result.text && <Box sx={{ fontSize: 14, lineHeight: 1.6, color: tokens.fg2, mt: '6px' }}><RichText text={result.text} /></Box>}
          {result.steps && (
            <Box component="ol" sx={{ m: '6px 0 0', pl: '22px', fontSize: 14, lineHeight: 1.6, color: tokens.fg2 }}>
              {result.steps.map((s, j) => <li key={j}><RichText text={s} /></li>)}
            </Box>
          )}
          {(result.go || result.show) && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap', mt: '10px' }}>
              <ShowMeButton show={result.show} returnTo={section.id} />
              {result.go && <JumpLink to={result.go.to}>{result.go.label}</JumpLink>}
            </Box>
          )}
        </Box>
      )}

      {path.length > 1 && (
        <Box sx={{ display: 'flex', gap: '8px', mt: '14px' }}>
          <Box component="button" type="button" onClick={() => setPath(path.slice(0, -1))} sx={smallBtnSx(tokens)}>
            <ArrowBack sx={{ fontSize: 16 }} />{t('help.back')}
          </Box>
          <Box component="button" type="button" onClick={() => setPath([section.start])} sx={smallBtnSx(tokens)}>
            <Replay sx={{ fontSize: 16 }} />{t('help.startOver')}
          </Box>
        </Box>
      )}
    </Box>
  );
};

// ---------------------------------------------------------------------------
// FAQ, shortcuts and glossary
// ---------------------------------------------------------------------------

export const FaqSection: React.FC<{ section: SectionOf<'faq'> }> = ({ section }) => {
  const [openId, setOpenId] = useState<string | null>(null);
  const keys = section.items.map((it, i) => it.id ?? `faq-${i}`);
  useReveal(keys, setOpenId);
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {section.items.map((it, i) => {
        const key = keys[i] ?? '';
        return (
        <Accordion key={key} id={it.id} open={openId === key} onToggle={() => setOpenId(openId === key ? null : key)} title={it.q}>
          <RichText text={it.a} />
        </Accordion>
        );
      })}
    </Box>
  );
};

const KeyCombo: React.FC<{ keys: string }> = ({ keys }) => {
  const { tokens } = useHelp();
  return (
    <>
      {keys.split(/( \+ | \/ )/).map((part, i) => (part === ' + ' || part === ' / ')
        ? <Box key={i} component="span" sx={{ color: tokens.fg3, mx: '3px' }}>{part.trim()}</Box>
        : (
          <Box key={i} component="kbd" sx={{
            display: 'inline-block', minWidth: 22, textAlign: 'center', padding: '1px 6px',
            fontFamily: 'inherit', fontSize: 12, color: tokens.fg1, background: tokens.chrome,
            border: `1px solid ${tokens.border2}`, borderBottomWidth: 2,
          }}>{part}</Box>
        ))}
    </>
  );
};

export const ShortcutsSection: React.FC<{ section: SectionOf<'shortcuts'> }> = ({ section }) => {
  const { tokens } = useHelp();
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
      {section.groups.map(g => (
        <Box key={g.title} sx={{ border: `1px solid ${tokens.border}`, background: tokens.paper }}>
          <Box sx={{ padding: '10px 14px', fontSize: 13, fontWeight: 600, color: tokens.fg1, borderBottom: `1px solid ${tokens.border}`, background: tokens.chrome }}>{g.title}</Box>
          {g.rows.map(([keys, what]) => (
            <Box key={keys} sx={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '7px 14px', borderBottom: `1px solid ${tokens.border}`, '&:last-of-type': { borderBottom: 0 } }}>
              <Box sx={{ flex: '0 0 auto', minWidth: 150, whiteSpace: 'nowrap' }}><KeyCombo keys={keys} /></Box>
              <Box sx={{ flex: 1, fontSize: 13.5, color: tokens.fg2 }}>{what}</Box>
            </Box>
          ))}
        </Box>
      ))}
    </Box>
  );
};

export const GlossarySection: React.FC = () => {
  const { tokens, glossary, flashId } = useHelp();
  const terms = Object.keys(glossary).sort((a, b) => a.localeCompare(b));
  return (
    <Box component="dl" sx={{ m: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {terms.map(term => {
        const id = termId(term);
        const g = glossary[term];
        if (!g) return null;
        return (
          <Box key={term} id={helpDomId(id)} sx={{
            border: `1px solid ${tokens.border}`, background: tokens.paper, padding: '10px 14px',
            scrollMarginTop: '16px', ...flashSx(flashId === id),
          }}>
            <Box component="dt" sx={{ fontSize: 14, fontWeight: 600, color: tokens.fg1 }}>
              {term}{g.long && <Box component="span" sx={{ fontWeight: 400, color: tokens.fg3, fontSize: 12.5 }}> · {g.long}</Box>}
            </Box>
            <Box component="dd" sx={{ m: '2px 0 0', fontSize: 14, lineHeight: 1.6, color: tokens.fg2 }}><RichText text={g.def} /></Box>
          </Box>
        );
      })}
    </Box>
  );
};
