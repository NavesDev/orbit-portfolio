'use client';

import type { Locale } from '@portfolio/core';

import type { SiteContent } from '../../content/types';
import { useContent } from '../../hooks/use-content';
import { useSkillLogos } from '../../hooks/use-skill-logos';
import { allProjects } from '../../lib/api/content-api';
import { ContentView } from '../ui/content-view';
import { Skeleton } from '../ui/skeleton';
import styles from './all-projects.module.css';
import { ProjectTile } from './project-tile';

const PLACEHOLDERS = ['first', 'second', 'third', 'fourth'] as const;

/** Every published project (FR-25), or whatever stands in for them. */
export function AllProjects({
  content,
  loading,
  locale,
}: {
  readonly content: SiteContent['projects'];
  readonly loading: SiteContent['loading'];
  readonly locale: Locale;
}) {
  const logos = useSkillLogos(locale);

  return (
    <ContentView
      content={useContent(allProjects(locale))}
      copy={loading}
      message={loading.messages.projects}
      skeleton={
        <div className={styles.grid}>
          {PLACEHOLDERS.map((key) => (
            <div key={key}>
              <div className={styles.visual}>
                <Skeleton isLoading width="100%" height="100%" radius="0" />
              </div>
              <div className={styles.bars}>
                <Skeleton isLoading width="140px" height="16px" />
                <Skeleton isLoading width="60%" height="28px" />
                <Skeleton isLoading width="90%" height="14px" />
              </div>
            </div>
          ))}
        </div>
      }
    >
      {({ projects }) =>
        projects.length === 0 ? (
          <p className={styles.empty}>{content.allEmpty}</p>
        ) : (
          <ul className={styles.grid}>
            {projects.map((project) => (
              <li key={project.slug}>
                <ProjectTile project={project} logos={logos} content={content} locale={locale} />
              </li>
            ))}
          </ul>
        )
      }
    </ContentView>
  );
}
