'use client';

import type { Locale, SkillView } from '@portfolio/core';
import { useMemo } from 'react';

import { skillsInUse } from '../lib/api/content-api';
import { useContent } from './use-content';

/** The logo of each skill, by the skill's name. */
export type SkillLogos = ReadonlyMap<string, SkillView['imageUrl']>;

/** Empty until the skills load, and if they do not: a logo only decorates a name. */
export function useSkillLogos(locale: Locale): SkillLogos {
  const { state } = useContent(skillsInUse(locale));

  return useMemo(
    () =>
      new Map(
        state.status === 'ready' ? state.data.skills.map(({ name, imageUrl }) => [name, imageUrl]) : [],
      ),
    [state],
  );
}
