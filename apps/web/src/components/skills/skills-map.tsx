'use client';

import type { Locale, SkillCategory, SkillView } from '@portfolio/core';
import { useMemo, useRef, useState } from 'react';

import { PHONE_QUERY, REDUCED_MOTION_QUERY } from '../../constants/media-queries';
import type { SiteContent } from '../../content/types';
import { useMediaQuery } from '../../hooks/use-media-query';
import * as ORBIT_CONSTANTS from '../../lib/skills/constants/orbit';
import { buildOrbit } from '../../lib/skills/orbit';
import { searchSkills } from '../../lib/skills/search';
import * as SKILLS_CONSTANTS from './constants/skills';
import { SkillModal } from './skill-modal';
import { SkillsList } from './skills-list';
import { SkillsOrbit } from './skills-orbit';
import { SkillsSearch } from './skills-search';
import styles from './skills-section.module.css';

/** The two views of the skills, what narrows them down, and the dialog a skill opens. */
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
  const [isList, setIsList] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<SkillCategory | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [opened, setOpened] = useState<SkillView | null>(null);
  const triggerRef = useRef<{ button: HTMLButtonElement; byPointer: boolean } | null>(null);
  const orbit = useMemo(
    () =>
      buildOrbit(skills, isPhone ? ORBIT_CONSTANTS.PHONE_LAYOUT : ORBIT_CONSTANTS.WIDE_LAYOUT),
    [skills, isPhone],
  );

  const categories = SKILLS_CONSTANTS.CATEGORIES.filter((category) =>
    skills.some((skill) => skill.category === category),
  );
  const search = searchSkills(skills, query);
  const found = (search?.found ?? skills).filter(
    (skill) => active === null || skill.category === active,
  );

  const open = (skill: SkillView, button: HTMLButtonElement, byPointer: boolean) => {
    triggerRef.current = { button, byPointer };
    setOpened(skill);
  };

  return (
    <>
      <div className={styles.tools}>
        <SkillsSearch query={query} content={content} onChange={setQuery} />

        <div className={styles.views} role="group" aria-label={content.viewLabel}>
          {[false, true].map((list) => (
            <button
              key={String(list)}
              type="button"
              className={styles.view}
              aria-pressed={list === isList}
              onClick={() => {
                setIsList(list);
              }}
            >
              {list ? content.listView : content.orbitView}
            </button>
          ))}
        </div>
      </div>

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

        {isStill || isList ? null : (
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

      <p className={styles.result} role="status">
        {search !== null && found.length === 0 ? content.notFound : null}
      </p>

      {isList ? (
        <SkillsList
          skills={skills}
          search={search}
          categories={active === null ? categories : [active]}
          content={content}
          onOpen={open}
        />
      ) : (
        <SkillsOrbit
          orbit={orbit}
          lit={found}
          isNaming={search !== null}
          center={content.center}
          isMoving={!isStill && !isPaused && opened === null}
          onOpen={open}
        />
      )}

      {opened === null ? null : (
        <SkillModal
          skill={opened}
          related={skills.filter(({ name }) => opened.related.includes(name))}
          content={content}
          locale={locale}
          onOpen={setOpened}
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
