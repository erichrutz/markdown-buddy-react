import React from 'react';
import { HelpIconName } from '../../help/types';

/**
 * Icons of the help, drawn as inline SVG (24×24 grid, 1.6 px strokes).
 * Lines use `currentColor`; the soft fill uses `accent`, so the icons
 * follow the brand and work in light and dark mode.
 */
interface HelpIconProps {
  name: HelpIconName;
  size?: number | string;
  accent?: string;
  title?: string;
}

const paths: Record<HelpIconName, (accent: string) => React.ReactNode> = {
  // A flag on a winding path: "start here".
  start: (accent) => (
    <>
      <path d="M6 21V4" />
      <path d="M6 4.5c2.2-1.3 4.2-1.3 6.2 0s4 1.3 5.8 0v8c-1.8 1.3-3.8 1.3-5.8 0s-4-1.3-6.2 0" fill={accent} fillOpacity={0.18} />
      <path d="M3.5 21h5" />
      <path d="M13 21c1.5-1.6 3.5-1.6 5 0" strokeDasharray="1.6 2" />
    </>
  ),
  // A screen on a stand with a play triangle.
  present: (accent) => (
    <>
      <rect x="2.8" y="3.8" width="18.4" height="12.4" rx="0.6" fill={accent} fillOpacity={0.14} />
      <path d="M10.3 7.6v5l4.2-2.5z" fill="currentColor" stroke="none" />
      <path d="M12 16.2v3.6" />
      <path d="M8 20.2h8" />
    </>
  ),
  // A highlighter over a marked line of text.
  notes: (accent) => (
    <>
      <rect x="2.5" y="16.5" width="11" height="4" fill={accent} fillOpacity={0.3} stroke="none" />
      <path d="M3 18.5h10" />
      <path d="M3 22h16" opacity={0.45} />
      <path d="M13.6 13.9l6.6-6.6a1.8 1.8 0 0 0-2.5-2.5l-6.6 6.6z" fill={accent} fillOpacity={0.18} />
      <path d="M11.1 11.4l-1.4 3.9 3.9-1.4" />
      <path d="M16.4 6.1l2.5 2.5" />
    </>
  ),
  // A lifebuoy: help when something goes wrong.
  trouble: (accent) => (
    <>
      <circle cx="12" cy="12" r="6.4" stroke={accent} strokeOpacity={0.2} strokeWidth={5.2} />
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3.8" />
      <path d="M5.6 5.6l3.5 3.5M14.9 14.9l3.5 3.5M18.4 5.6l-3.5 3.5M9.1 14.9l-3.5 3.5" />
    </>
  ),
  // Inline play triangle, as on the outline and slide buttons.
  play: () => <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" />,
  // A pointer arrow on a target: "show me".
  pointer: (accent) => (
    <>
      <circle cx="9.5" cy="9.5" r="6.5" fill={accent} fillOpacity={0.16} strokeDasharray="2.2 2" />
      <circle cx="9.5" cy="9.5" r="1.6" fill="currentColor" stroke="none" />
      <path d="M12.6 12.6l8.4 3.1-3.4 1.6-1.6 3.4z" fill="currentColor" strokeLinejoin="round" />
    </>
  ),
};

export const HelpIcon: React.FC<HelpIconProps> = ({ name, size = 24, accent = 'currentColor', title }) => (
  <svg
    width={size} height={size} viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"
    role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}
    style={{ display: 'inline-block', flexShrink: 0, verticalAlign: name === 'play' ? '-0.12em' : 'middle' }}
  >
    {title && <title>{title}</title>}
    {paths[name](accent)}
  </svg>
);
