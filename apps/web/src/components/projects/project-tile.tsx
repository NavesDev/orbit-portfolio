'use client';

import type { Locale, ProjectCardView } from '@portfolio/core';
import Link from 'next/link';

import type { SiteContent } from '../../content/types';
import { useIsCentered } from '../../hooks/use-is-centered';
import styles from './all-projects.module.css';
import { ProjectVisual } from './project-visual';

/**
 * One project in the full list. The title is the link and covers the whole
 * tile, so the link's name stays short for a screen reader.
 */
export function ProjectTile({
  project,
  content,
  locale,
}: {
  readonly project: ProjectCardView;
  readonly content: SiteContent['projects'];
  readonly locale: Locale;
}) {
  const [ref, isCentered] = useIsCentered<HTMLElement>();

  return (
    <article ref={ref} className={styles.tile} data-centered={isCentered || undefined}>
      <ProjectVisual project={project} content={content} className={styles.visual} />

      {project.category === null ? null : <p className={styles.category}>{project.category}</p>}
      <h2 className={styles.title}>
        <Link href={`/${locale}/projetos/${project.slug}`}>{project.title}</Link>
      </h2>
      {project.summary === null ? null : <p className={styles.summary}>{project.summary}</p>}

      <div className={styles.tags}>
        {project.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
    </article>
  );
}
