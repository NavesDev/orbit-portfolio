import type { TimelineEntryView } from '@portfolio/core';

import type { SiteContent } from '../../content/types';
import * as PERIOD_CONSTANTS from './constants/period';

/**
 * A timeline entry's period, in months and years (FR-12, FR-13).
 *
 * The words are passed in rather than looked up here, because they are copy:
 * the months, and one phrase per kind for what has not ended, held in
 * `content/[locale]/` where a missing translation is a compile error. This
 * function decides the *shape* of the period and never the words.
 *
 * A closed period inside a single month collapses to that month alone.
 */
export function formatPeriod(
  entry: Pick<TimelineEntryView, 'startedOn' | 'endedOn' | 'isOngoing' | 'kind'>,
  { months, ongoing }: Pick<SiteContent['timeline'], 'months' | 'ongoing'>,
): string {
  const start = monthOf(entry.startedOn, months);

  /*
   * `timeline_entries.started_on` is NOT NULL, so this branch is unreachable
   * through the database. It exists because `DateRange` allows an open start —
   * it is shared with `projects`, where the column is nullable — and a period
   * that renders as a bare dash would be worse than one that renders as the
   * one fact it still has.
   */
  if (start === null) {
    return ongoing[entry.kind];
  }

  const end = entry.isOngoing ? ongoing[entry.kind] : monthOf(entry.endedOn, months);

  return end === null || end === start ? start : `${start}${PERIOD_CONSTANTS.RANGE_SEPARATOR}${end}`;
}

/** Read from the text, not through `Date`, which could move it to another day. */
function monthOf(date: string | null, months: readonly string[]): string | null {
  if (date === null) {
    return null;
  }

  const [year, month] = date.split(PERIOD_CONSTANTS.DATE_SEPARATOR);

  return `${months[Number(month) - PERIOD_CONSTANTS.FIRST_MONTH]} ${year}`;
}
