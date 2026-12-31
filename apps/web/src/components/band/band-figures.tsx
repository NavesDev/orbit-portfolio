'use client';

import type { Locale } from '@portfolio/core';

import { STAT_IDS } from '../../content/site';
import type { SiteContent } from '../../content/types';
import { hasMissingFigure, type StatFigures } from '../../lib/stats/figures';
import { Skeleton } from '../ui/skeleton';
import * as FIGURE_CONSTANTS from './constants/stat-figure';
import styles from './stat-band.module.css';
import { StatFigure } from './stat-figure';
import figureStyles from './stat-figure.module.css';

/** The four figures, and a note when one could not be read (FR-22). */
export function BandFigures({
  content,
  figures,
  locale,
}: {
  readonly content: SiteContent['band'];
  readonly figures: StatFigures;
  readonly locale: Locale;
}) {
  return (
    <>
      <div className={styles.figures}>
        {STAT_IDS.map((id) => (
          <StatFigure
            key={id}
            value={figures[id]}
            label={content.statLabels[id]}
            unavailableLabel={content.unavailable}
            locale={locale}
          />
        ))}
      </div>

      {hasMissingFigure(figures) ? <p className={styles.note}>{content.missingNote}</p> : null}
    </>
  );
}

/** The labels are known from the start, so only the numbers are placeholders. */
export function BandFiguresSkeleton({ content }: { readonly content: SiteContent['band'] }) {
  return (
    <div className={styles.figures}>
      {STAT_IDS.map((id) => (
        <div key={id} className={figureStyles.stat}>
          <div className={figureStyles.missing}>
            <Skeleton
              isLoading
              width={FIGURE_CONSTANTS.MISSING_FIGURE_WIDTH}
              height={FIGURE_CONSTANTS.MISSING_FIGURE_HEIGHT}
            />
          </div>
          <div className={figureStyles.label}>{content.statLabels[id]}</div>
        </div>
      ))}
    </div>
  );
}
