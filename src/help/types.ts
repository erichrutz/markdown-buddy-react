/**
 * Data model of the in-app help.
 *
 * A subset of the data model of the "interaktive Erklärseite" skill
 * (PAGE / SECTIONS / GLOSSARY with the section types howto, troubleshoot,
 * decision, faq and glossary), plus a `shortcuts` section for this app.
 * Content is kept separate from the components (one file per language), so
 * it can be revised without touching code.
 *
 * Text fields support `**bold**`, `` `code` ``, `{Term}` and `{Term|label}`
 * (links to the glossary), and `[icon:play]` for an inline SVG icon.
 */

import type { CoachTarget } from './coachTargets';

/** Jump target: a section id, or the id of a step, problem, question or term. */
export type HelpTarget = string;

/** Icons drawn as SVG in the help (no emoji). */
export type HelpIconName = 'start' | 'present' | 'notes' | 'trouble' | 'play' | 'pointer';

/** "Zeig's mir": highlight an element of the app and explain it in a bubble. */
export interface ShowMe {
  target: CoachTarget;
  /** Bubble text; supports the same markup as other help texts. */
  text: string;
}

export interface HelpIntroPoint {
  /** Short value shown large (e.g. "0 Bytes"); only with its meaning in `text`. */
  value?: string;
  text: string;
}

export interface HelpEntry {
  icon?: HelpIconName;
  label: string;
  sub?: string;
  to: HelpTarget;
}

export interface HelpPage {
  title: string;
  intro: {
    /** Core message: what readers should know after five minutes. */
    message: string;
    text?: string;
    audience?: string;
    time?: string;
    points?: HelpIntroPoint[];
    entries?: HelpEntry[];
  };
  next?: { text: string; links?: Array<{ to: HelpTarget; label: string }> };
  footer?: string;
}

export interface HowtoStep {
  id?: string;
  title: string;
  text?: string;
  list?: string[];
  /** What readers see afterwards ("Danach sehen Sie: …"). */
  result?: string;
  trouble?: { label: string; to: HelpTarget };
  show?: ShowMe;
}

export interface TroubleItem {
  id?: string;
  /** What readers see, in their words. */
  symptom: string;
  sub?: string;
  cat?: string;
  cause?: string;
  fix?: string;
  steps?: string[];
  /** What to do if it does not help. */
  who?: string;
  keywords?: string[];
  show?: ShowMe;
}

export interface DecisionNode {
  q: string;
  hint?: string;
  options: Array<{ label: string; sub?: string; to: string }>;
}

export interface DecisionResult {
  title: string;
  text?: string;
  steps?: string[];
  go?: { label: string; to: HelpTarget };
  show?: ShowMe;
}

export interface FaqItem {
  id?: string;
  q: string;
  a: string;
}

export interface ShortcutGroup {
  title: string;
  /** [keys, description]; keys separated by " / " are alternatives, "+" combines. */
  rows: Array<[string, string]>;
}

interface SectionBase {
  id: string;
  title: string;
  /** Short label for the sidebar outline. */
  nav?: string;
  desc?: string;
}

export type HelpSection =
  | (SectionBase & { type: 'howto'; steps: HowtoStep[]; done?: string })
  | (SectionBase & { type: 'troubleshoot'; items: TroubleItem[]; placeholder?: string })
  | (SectionBase & { type: 'decision'; start: string; nodes: Record<string, DecisionNode>; results: Record<string, DecisionResult>; resultLabel?: string })
  | (SectionBase & { type: 'faq'; items: FaqItem[] })
  | (SectionBase & { type: 'glossary' })
  | (SectionBase & { type: 'shortcuts'; groups: ShortcutGroup[]; note?: string });

export interface GlossaryEntry {
  long?: string;
  def: string;
}

export interface HelpContent {
  PAGE: HelpPage;
  SECTIONS: HelpSection[];
  GLOSSARY: Record<string, GlossaryEntry>;
}

/** Id of a glossary term as jump target. */
export const termId = (term: string) =>
  'term-' + term.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
