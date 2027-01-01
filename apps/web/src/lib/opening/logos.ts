import type { SkillView } from '@portfolio/core';

import * as LOGOS_CONSTANTS from './constants/logos';

/** The skills that circle the head: the most used ones that have a logo. */
export function pickLogos(skills: readonly SkillView[]): readonly SkillView[] {
  return skills
    .filter(({ imageUrl }) => imageUrl !== null)
    .sort((left, right) => right.usages.length - left.usages.length)
    .slice(0, LOGOS_CONSTANTS.MOST_LOGOS);
}
