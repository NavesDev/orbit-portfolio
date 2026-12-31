'use client';

import type { Locale, SkillCategory, SkillView } from '@portfolio/core';
import { useMemo, useRef, useState } from 'react';

import { NARROW_SCREEN_QUERY, REDUCED_MOTION_QUERY } from '../../constants/media-queries';
import type { SiteContent } from '../../content/types';
import { useMediaQuery } from '../../hooks/use-media-query';
import { buildOrbit } from '../../lib/skills/orbit';
import * as SKILLS_CONSTANTS from './constants/skills';
import { SkillModal } from './skill-modal';
import { SkillsOrbit } from './skills-orbit';
import styles from './skills-section.module.css';

/**
 * The orbit, its filters and the dialog a skill opens.
 *
 * On a narrow screen the orbit is only a picture, since its labels would not
 * fit, and the chosen category's skills are listed under it as buttons.
 */
export function SkillsMap({
  skills,
  content,
  locale,
}: {
  readonly skills: readonly SkillView[];
  readonly content: SiteContent['skills'];
  readonly locale: Locale;
}) {
  const isNarrow = useMediaQuery(NARROW_SCREEN_QUERY);
  const isStill = useMediaQuery(REDUCED_MOTION_QUERY);
  const [chosen, setChosen] = useState<SkillCategory | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [opened, setOpened] = useState<SkillView | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const orbit = useMemo(() => buildOrbit(skills), [skills]);

  const categories = SKILLS_CONSTANTS.CATEGORIES.filter((category) =>
    skills.some((skill) => skill.category === category),
  );
  const fallback = categories.includes(SKILLS_CONSTANTS.FIRST_CATEGORY_NARROW)
    ? SKILLS_CONSTANTS.FIRST_CATEGORY_NARROW
    : (categories[0] ?? null);
  const active = chosen ?? (isNarrow ? fallback : null);

  const open = (skill: SkillView, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    setOpened(skill);
  };

  return (
    <>
      <div className={styles.controls}>
        <div className={styles.filters} role="group" aria-label={content.filterLabel}>
          {(isNarrow ? categories : [null, ...categories]).map((category) => (
            <button
              key={category ?? 'all'}
              type="button"
              className={styles.filter}
              aria-pressed={category === active}
              onClick={() => {
                setChosen(category);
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
        isNarrow={isNarrow}
        isMoving={!isStill && !isPaused && opened === null}
        onOpen={open}
      />

      {isNarrow ? (
        <ul className={styles.list}>
          {skills
            .filter((skill) => skill.category === active)
            .map((skill) => (
              <li key={skill.name}>
                <button
                  type="button"
                  className={styles.listed}
                  onClick={(event) => {
                    open(skill, event.currentTarget);
                  }}
                >
                  {skill.name}
                </button>
              </li>
            ))}
        </ul>
      ) : null}

      {opened === null ? null : (
        <SkillModal
          skill={opened}
          content={content}
          locale={locale}
          onClose={() => {
            setOpened(null);
            triggerRef.current?.focus();
          }}
        />
      )}
    </>
  );
}
