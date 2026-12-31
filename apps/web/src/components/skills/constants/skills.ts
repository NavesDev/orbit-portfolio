import type { SkillCategory } from '@portfolio/core';

export const HEADING_ID = 'skills-heading';

/** The order of the filters. */
export const CATEGORIES: readonly SkillCategory[] = ['backend', 'frontend', 'data', 'tooling'];

/** How many related logos a row of the list has room for. */
export const STACK_SIZE = 4;

/** Twice the largest size a logo is shown at, for dense screens. */
export const LOGO_SIZE = 112;
