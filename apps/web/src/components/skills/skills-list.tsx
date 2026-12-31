'use client';

import type { SkillCategory, SkillView } from '@portfolio/core';
import type { CSSProperties } from 'react';

import type { SiteContent } from '../../content/types';
import type { SkillSearch } from '../../lib/skills/search';
import * as SKILLS_CONSTANTS from './constants/skills';
import { SkillLogo } from './skill-logo';
import styles from './skills-list.module.css';

interface Group {
  readonly heading: string;
  readonly skills: readonly SkillView[];
}

/**
 * The same skills with their names (FR-45): grouped by category or, during a
 * search, by what was found and what goes with it (FR-46).
 */
export function SkillsList({
  skills,
  search,
  categories,
  content,
  onOpen,
}: {
  readonly skills: readonly SkillView[];
  readonly search: SkillSearch | null;
  readonly categories: readonly SkillCategory[];
  readonly content: SiteContent['skills'];
  readonly onOpen: (skill: SkillView, trigger: HTMLButtonElement, byPointer: boolean) => void;
}) {
  const isListed = (skill: SkillView) => categories.includes(skill.category);
  const groups: Group[] =
    search === null
      ? categories.map((category) => ({
          heading: content.categoryLabels[category],
          skills: skills.filter((skill) => skill.category === category),
        }))
      : [
          { heading: content.found, skills: search.found.filter(isListed) },
          { heading: content.relatedToFound, skills: search.related.filter(isListed) },
        ];

  return (
    <div className={styles.list}>
      {groups
        .filter((group) => group.skills.length > 0)
        .map((group) => (
          <section key={group.heading} className={styles.group} aria-label={group.heading}>
            <h3 className={styles.heading}>
              {group.heading}
              <span className={styles.total} aria-hidden="true">
                {group.skills.length}
              </span>
            </h3>
            <ul className={styles.rows}>
              {group.skills.map((skill, index) => (
                <li
                  key={skill.name}
                  className={styles.item}
                  style={{ '--order': index } as CSSProperties}
                >
                  <SkillRow skill={skill} skills={skills} content={content} onOpen={onOpen} />
                </li>
              ))}
            </ul>
          </section>
        ))}
    </div>
  );
}

function SkillRow({
  skill,
  skills,
  content,
  onOpen,
}: {
  readonly skill: SkillView;
  readonly skills: readonly SkillView[];
  readonly content: SiteContent['skills'];
  readonly onOpen: (skill: SkillView, trigger: HTMLButtonElement, byPointer: boolean) => void;
}) {
  const related = skills.filter(({ name }) => skill.related.includes(name));
  const uses = skill.usages.length;

  return (
    <button
      type="button"
      className={styles.row}
      aria-label={`${skill.name}, ${uses} ${uses === 1 ? content.use : content.uses}`}
      onClick={(event) => {
        onOpen(skill, event.currentTarget, event.detail > 0);
      }}
    >
      <span className={styles.tile}>
        <SkillLogo
          skill={skill}
          className={styles.logo}
          fallback={<span className={styles.initial}>{skill.name.charAt(0)}</span>}
        />
      </span>

      <span className={styles.text}>
        <span className={styles.name}>{skill.name}</span>
        {related.length === 0 ? null : (
          <span className={styles.with}>{related.map(({ name }) => name).join(', ')}</span>
        )}
      </span>

      <span className={styles.stack}>
        {related.slice(0, SKILLS_CONSTANTS.STACK_SIZE).map((other) => (
          <span key={other.name} className={styles.mini}>
            <SkillLogo
              skill={other}
              className={styles.miniLogo}
              fallback={<span className={styles.miniInitial}>{other.name.charAt(0)}</span>}
            />
          </span>
        ))}
      </span>

      <span className={styles.uses}>
        <span className={styles.count}>{uses}</span>
        {uses === 1 ? content.use : content.uses}
      </span>
    </button>
  );
}
