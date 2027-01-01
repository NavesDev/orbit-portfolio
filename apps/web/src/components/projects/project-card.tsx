'use client';

import type { ProjectCardView, Locale } from '@portfolio/core';
import Link from 'next/link';

import type { SiteContent } from '../../content/types';
import { useIsCentered } from '../../hooks/use-is-centered';
import type { SkillLogos } from '../../hooks/use-skill-logos';
import { GithubIcon } from '../ui/github-icon';
import * as PROJECT_VISUAL_CONSTANTS from './constants/project-visual';
import { ProgressBar } from './progress-bar';
import { ProjectTag } from './project-tag';
import { ProjectVisual } from './project-visual';
import styles from './project-card.module.css';

/**
 * One project card (FR-05–FR-09).
 *
 * `data-centered` marks the card at the center of the screen. Where nothing
 * can hover, that is what reveals its second screenshot.
 *
 * The eyebrow's ordinal is `ordinal`, a prop, not a field on `card` (U-6): it
 * is the project's position among the others on this render, computed by
 * `ProjectsSection` from array index, so reordering `sort_order` changes it
 * for free.
 *
 * `summary` is the opening paragraph of the project's description, resolved
 * by `toCardView` — plain text by the time it arrives here, so the card
 * renders it directly rather than reaching for the Markdown renderer the
 * detail page needs. Absent when the project has no description to open with.
 *
 * `card` is the whole of the card's data, `repoUrl` included, so nothing here
 * reaches into the fuller `ProjectDetailView` the project's own page is built
 * from. `logos` only decorates its tags.
 */
export function ProjectCard({
  ordinal,
  card,
  logos,
  content,
  locale,
}: {
  readonly ordinal: number;
  readonly card: ProjectCardView;
  readonly logos: SkillLogos;
  readonly content: SiteContent['projects'];
  readonly locale: Locale;
}) {
  const [ref, isCentered] = useIsCentered<HTMLElement>();
  const eyebrow = `${ordinal
    .toString()
    .padStart(
      PROJECT_VISUAL_CONSTANTS.ORDINAL_PAD_LENGTH,
      PROJECT_VISUAL_CONSTANTS.ORDINAL_PAD_CHARACTER,
    )} — ${card.category ?? ''}`;

  return (
    <article ref={ref} className={styles.card} data-centered={isCentered || undefined}>
      <ProjectVisual project={card} content={content} className={styles.visual} />

      <div className={styles.meta}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h3 className={styles.title}>{card.title}</h3>

        {card.summary === null ? null : <p className={styles.summary}>{card.summary}</p>}

        <div className={styles.tags}>
          {card.tags.map((tag) => (
            <ProjectTag key={tag} name={tag} logos={logos} />
          ))}
        </div>

        {card.progressPercent === null ? null : (
          <ProgressBar percent={card.progressPercent} label={`${card.title}: ${card.progressPercent}%`} />
        )}

        <div className={styles.actions}>
          <Link href={`/${locale}/projetos/${card.slug}`} className={styles.detailsButton}>
            {content.detailsCta}
          </Link>

          {card.repoUrl === null ? null : (
            <a className={styles.repoLink} href={card.repoUrl} target="_blank" rel="noopener">
              <GithubIcon className={styles.repoIcon} />
              {content.repoCta}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
