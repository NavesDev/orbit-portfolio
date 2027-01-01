'use client';

import type { Locale } from '@portfolio/core';

import type { SiteContent } from '../../content/types';
import { useContent } from '../../hooks/use-content';
import { useSkillLogos } from '../../hooks/use-skill-logos';
import { projectDetail } from '../../lib/api/content-api';
import { ContentView } from '../ui/content-view';
import { Skeleton } from '../ui/skeleton';
import { ProjectDetail } from './project-detail';
import styles from './project-detail.module.css';
import sectionStyles from './projects-section.module.css';

/** The project page's content, or whatever stands in for it. */
export function LiveProject({
  slug,
  content,
  loading,
  locale,
}: {
  readonly slug: string;
  readonly content: SiteContent['projects'];
  readonly loading: SiteContent['loading'];
  readonly locale: Locale;
}) {
  const logos = useSkillLogos(locale);

  return (
    <ContentView
      content={useContent(projectDetail(locale, slug))}
      copy={loading}
      message={loading.messages.project}
      skeleton={<ProjectDetailSkeleton />}
    >
      {(detail) => <ProjectDetail detail={detail} logos={logos} content={content} />}
    </ContentView>
  );
}

function ProjectDetailSkeleton() {
  return (
    <>
      <div className={styles.visual}>
        <Skeleton isLoading width="100%" height="100%" radius="0" />
      </div>
      <p className={styles.kicker}>
        <Skeleton isLoading width="140px" height="16px" />
      </p>
      <div className={styles.title}>
        <Skeleton isLoading width="min(420px, 90%)" height="1.1em" />
      </div>
      <div className={sectionStyles.lines}>
        <Skeleton isLoading width="100%" height="15px" />
        <Skeleton isLoading width="96%" height="15px" />
        <Skeleton isLoading width="98%" height="15px" />
        <Skeleton isLoading width="64%" height="15px" />
      </div>
    </>
  );
}
