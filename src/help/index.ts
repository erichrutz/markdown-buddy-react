import { HelpContent } from './types';
import { helpDe } from './content.de';
import { helpEn } from './content.en';

export const getHelpContent = (language: string | undefined): HelpContent =>
  language?.toLowerCase().startsWith('de') ? helpDe : helpEn;

export * from './types';
