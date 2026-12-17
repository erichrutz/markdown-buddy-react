/**
 * UI elements the help can point at ("Zeig's mir"). Each is marked in the
 * app with `data-help-target="<id>"`. `requires` says when it is on screen:
 * - none:   always
 * - folder: a folder or files are open (sidebar sections)
 * - file:   a document is open (toolbar, document area, outline)
 */
export const COACH_TARGETS = {
  'folder-picker': 'none',
  settings: 'none',
  files: 'folder',
  search: 'folder',
  'notes-section': 'folder',
  outline: 'file',
  'view-mode': 'file',
  present: 'file',
  'notes-button': 'file',
  reload: 'file',
  pdf: 'file',
  document: 'file',
} as const;

export type CoachTarget = keyof typeof COACH_TARGETS;
export type CoachRequirement = (typeof COACH_TARGETS)[CoachTarget];

export const isCoachTarget = (id: string): id is CoachTarget =>
  Object.prototype.hasOwnProperty.call(COACH_TARGETS, id);

/** Whether a target is on screen, given what is open. */
export const coachTargetAvailable = (
  target: CoachTarget,
  state: { hasFolder: boolean; hasFile: boolean },
): boolean => {
  const req = COACH_TARGETS[target];
  return req === 'none' || (req === 'folder' ? state.hasFolder || state.hasFile : state.hasFile);
};

export const coachSelector = (target: CoachTarget) => `[data-help-target="${target}"]`;
