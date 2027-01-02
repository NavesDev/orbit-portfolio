'use client';

import type { Locale } from '@portfolio/core';

import type { SiteContent } from '../../content/types';
import { useContent } from '../../hooks/use-content';
import { timelinePage } from '../../lib/api/content-api';
import { ContentView } from '../ui/content-view';
import { Skeleton } from '../ui/skeleton';
import itemStyles from './timeline-item.module.css';
import styles from './timeline-section.module.css';
import { TimelineTrack } from './timeline-track';
import trackStyles from './timeline-track.module.css';

/** The default page of entries, on alternating sides (FR-14). The real size comes with them. */
const PLACEHOLDERS = ['left', 'right', 'left', 'right'] as const;

/** The first page of the timeline, or whatever stands in for it. */
export function LiveTimeline({
  content,
  loading,
  locale,
}: {
  readonly content: SiteContent['timeline'];
  readonly loading: SiteContent['loading'];
  readonly locale: Locale;
}) {
  return (
    <ContentView
      content={useContent(timelinePage(locale))}
      copy={loading}
      message={loading.messages.timeline}
      skeleton={<TimelineSkeleton />}
    >
      {(initial) =>
        initial.entries.length === 0 ? (
          <p className={styles.empty}>{content.empty}</p>
        ) : (
          <TimelineTrack initial={initial} content={content} locale={locale} />
        )
      }
    </ContentView>
  );
}

function TimelineSkeleton() {
  return (
    <div className={trackStyles.wrap}>
      <div className={trackStyles.track}>
        <div className={trackStyles.spine} />
        {PLACEHOLDERS.map((side, index) => (
          <div key={index} className={itemStyles.item} data-side={side}>
            <div className={`${itemStyles.card} ${styles.placeholder}`}>
              <Skeleton isLoading width="96px" height="13px" />
              <Skeleton isLoading width="150px" height="16px" />
              <Skeleton isLoading width="90%" height="18px" />
              <Skeleton isLoading width="55%" height="14px" />
              <Skeleton isLoading width="80%" height="20px" />
              <Skeleton isLoading width="84px" height="14px" />
            </div>
            <span className={itemStyles.node}>
              <span className={itemStyles.dot} />
            </span>
          </div>
        ))}
      </div>
      <div className={styles.moreBar}>
        <Skeleton isLoading width="180px" height="38px" />
      </div>
    </div>
  );
}
