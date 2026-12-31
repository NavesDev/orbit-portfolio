'use client';

import type { SkillView } from '@portfolio/core';
import { type ReactNode, useState } from 'react';

import * as SKILLS_CONSTANTS from './constants/skills';

/**
 * A skill's logo, or `fallback` when it has none or the file does not load.
 *
 * Unnamed, because the skill's name is always next to it. A plain `<img>` for
 * the reason `ProjectVisual` records.
 */
export function SkillLogo({
  skill,
  className,
  fallback = null,
}: {
  readonly skill: Pick<SkillView, 'imageUrl'>;
  readonly className: string | undefined;
  readonly fallback?: ReactNode;
}) {
  const [hasFailed, setHasFailed] = useState(false);

  if (skill.imageUrl === null || hasFailed) {
    return fallback;
  }

  return (
    <img
      className={className}
      src={skill.imageUrl}
      alt=""
      width={SKILLS_CONSTANTS.LOGO_SIZE}
      height={SKILLS_CONSTANTS.LOGO_SIZE}
      decoding="async"
      draggable={false}
      onError={() => {
        setHasFailed(true);
      }}
    />
  );
}
