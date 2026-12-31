'use client';

import type { Locale, SkillCategory, SkillView } from '@portfolio/core';
import { useMemo, useRef, useState } from 'react';

import { PHONE_QUERY, REDUCED_MOTION_QUERY } from '../../constants/media-queries';
import type { SiteContent } from '../../content/types';
import { useMediaQuery } from '../../hooks/use-media-query';
import * as ORBIT_CONSTANTS from '../../lib/skills/constants/orbit';
import { buildOrbit } from '../../lib/skills/orbit';
import * as SKILLS_CONSTANTS from './constants/skills';
import { SkillModal } from './skill-modal';
import { SkillsOrbit } from './skills-orbit';
import styles from './skills-section.module.css';

/** The orbit, its filters and the dialog a skill opens. */
export function SkillsMap({
  skills,
  content,
  locale,
}: {
  readonly skills: readonly SkillView[];
  readonly content: SiteContent['skills'];
  readonly locale: Locale;
}) {
  const isPhone = useMediaQuery(PHONE_QUERY);
  const isStill = useMediaQuery(REDUCED_MOTION_QUERY);
  const [active, setActive] = useState<SkillCategory | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [opened, setOpened] = useState<SkillView | null>(null);
  const triggerRef = useRef<{ button: HTMLButtonElement; byPointer: boolean } | null>(null);
  const orbit = useMemo(
    () =>
      buildOrbit(
        skills,
        isPhone ? ORBIT_CONSTANTS.MAX_RINGS_PHONE : ORBIT_CONSTANTS.MAX_RINGS,
      ),
    [skills, isPhone],
  );

  const categories = SKILLS_CONSTANTS.CATEGORIES.filter((category) =>
    skills.some((skill) => skill.category === category),
  );

  const open = (skill: SkillView, button: HTMLButtonElement, byPointer: boolean) => {
    triggerRef.current = { button, byPointer };
    setOpened(skill);
  };

  return (
    <>
      <div className={styles.controls}>
        <div className={styles.filters} role="group" aria-label={content.filterLabel}>
          {[null, ...categories].map((category) => (
            <button
              key={category ?? 'all'}
              type="button"
              className={styles.filter}
              aria-pressed={category === active}
              onClick={() => {
                setActive(category);
              }}
            >
              {category === null ? content.allCategories : content.categoryLabels[category]}
            </button>
          ))}
        </div>

        {isStill ? null : (
          <button
            type="button"
            className={styles.pause}
            onClick={() => {
              setIsPaused((current) => !current);
            }}
          >
            {isPaused ? content.play : content.pause}
          </button>
        )}
      </div>

      <SkillsOrbit
        orbit={orbit}
        active={active}
        center={content.center}
        isMoving={!isStill && !isPaused && opened === null}
        onOpen={open}
      />

      {opened === null ? null : (
        <SkillModal
          skill={opened}
          content={content}
          locale={locale}
          onClose={() => {
            setOpened(null);

            const trigger = triggerRef.current;

            trigger?.button.toggleAttribute('data-returned', trigger.byPointer);
            trigger?.button.focus();
          }}
        />
      )}
    </>
  );
}
