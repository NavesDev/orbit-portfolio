'use client';

import type { Locale } from '@portfolio/core';

import type { SiteContent } from '../../content/types';
import { useContent } from '../../hooks/use-content';
import { skillsInUse } from '../../lib/api/content-api';
import { ContentView } from '../ui/content-view';
import { Skeleton } from '../ui/skeleton';
import { SkillsMap } from './skills-map';
import styles from './skills-section.module.css';

const FILTERS = ['80px', '92px', '96px', '80px', '116px'];

/** The skills, or whatever stands in for them. */
export function LiveSkills({
  content,
  loading,
  locale,
}: {
  readonly content: SiteContent['skills'];
  readonly loading: SiteContent['loading'];
  readonly locale: Locale;
}) {
  return (
    <ContentView
      content={useContent(skillsInUse(locale))}
      copy={loading}
      message={loading.messages.skills}
      skeleton={<SkillsSkeleton />}
    >
      {({ skills }) =>
        skills.length === 0 ? (
          <p className={styles.empty}>{content.empty}</p>
        ) : (
          <SkillsMap skills={skills} content={content} locale={locale} />
        )
      }
    </ContentView>
  );
}

function SkillsSkeleton() {
  return (
    <>
      <div className={styles.panel}>
        <div className={styles.tools}>
          <Skeleton isLoading width="min(360px, 58%)" height="46px" radius="24px" />
          <Skeleton isLoading width="132px" height="46px" radius="24px" />
        </div>
        <div className={styles.filters}>
          {FILTERS.map((width, index) => (
            <Skeleton key={index} isLoading width={width} height="44px" radius="24px" />
          ))}
        </div>
      </div>
      <div className={styles.stage}>
        <div className={styles.sky}>
          <span className={styles.ghostRing} />
          <span className={styles.ghostRing} />
          <span className={styles.ghostRing} />
        </div>
      </div>
    </>
  );
}
