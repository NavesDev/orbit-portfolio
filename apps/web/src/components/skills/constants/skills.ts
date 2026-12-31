import type { SkillCategory } from '@portfolio/core';

export const HEADING_ID = 'skills-heading';

/** The order of the filters. */
export const CATEGORIES: readonly SkillCategory[] = ['backend', 'frontend', 'data', 'tooling'];

/** A narrow screen has no room for every label, so it opens on one category. */
export const FIRST_CATEGORY_NARROW: SkillCategory = 'backend';

export const MAX_PIXEL_RATIO = 2;
