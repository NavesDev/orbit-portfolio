'use client';

import type { Locale } from '@portfolio/core';

import type { SiteContent } from '../../content/types';
import { useContent } from '../../hooks/use-content';
import { useSkillLogos } from '../../hooks/use-skill-logos';
import { featuredProjects } from '../../lib/api/content-api';
import { ContentView } from '../ui/content-view';
import { Skeleton } from '../ui/skeleton';
import { ProjectCard } from './project-card';
import cardStyles from './project-card.module.css';
import styles from './projects-section.module.css';

/** As many as the section shows by default (FR-05). The real number comes with the cards. */
const PLACEHOLDERS = ['first', 'second', 'third'] as const;

/** The section's cards, or whatever stands in for them. */
export function FeaturedProjects({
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
      content={useContent(featuredProjects(locale))}
      copy={loading}
      message={loading.messages.projects}
      skeleton={PLACEHOLDERS.map((key) => (
        <ProjectCardSkeleton key={key} />
      ))}
    >
      {({ projects }) =>
        projects.length === 0 ? (
          <p className={styles.empty}>{content.empty}</p>
        ) : (
          projects.map((card, index) => (
            <ProjectCard
              key={card.slug}
              ordinal={index + 1}
              card={card}
              logos={logos}
              content={content}
              locale={locale}
            />
          ))
        )
      }
    </ContentView>
  );
}

/** The card's own grid with bars in it, so both take the same room. */
function ProjectCardSkeleton() {
  return (
    <div className={cardStyles.card}>
      <div className={cardStyles.visual}>
        <Skeleton isLoading width="100%" height="100%" radius="0" />
      </div>
      <div className={cardStyles.meta}>
        <Skeleton isLoading width="140px" height="16px" />
        <Skeleton isLoading width="min(320px, 80%)" height="34px" />
        <div className={styles.lines}>
          <Skeleton isLoading width="100%" height="14px" />
          <Skeleton isLoading width="94%" height="14px" />
          <Skeleton isLoading width="60%" height="14px" />
        </div>
        <div className={styles.tagBars}>
          <Skeleton isLoading width="min(260px, 100%)" height="24px" />
          <Skeleton isLoading width="80px" height="24px" />
        </div>
        <Skeleton isLoading width="min(230px, 70%)" height="36px" />
      </div>
    </div>
  );
}
