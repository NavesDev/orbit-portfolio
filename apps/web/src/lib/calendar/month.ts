import * as CALENDAR_CONSTANTS from './constants/calendar';

/**
 * Calendar arithmetic the stat band counts two of its figures with.
 *
 * The quantities it works from — the months, the length of a day, where a year
 * starts — are in `constants/calendar.ts`.
 */
export { MONTH } from './constants/calendar';

export type MonthNumber = (typeof CALENDAR_CONSTANTS.MONTH)[keyof typeof CALENDAR_CONSTANTS.MONTH];

/** A point on the calendar no finer than a month — a start date nobody recalls to the day. */
export interface CalendarMonth {
  readonly year: number;
  readonly month: MonthNumber;
}

/** One day, already read in some time zone. An instant has no day until it is. */
export interface CalendarDate {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

/**
 * The day it is at `now` in `timeZone`.
 *
 * Never read from `Date`'s own getters: they answer in the zone of the machine,
 * and the server runs in UTC, where the evening in Brazil is already tomorrow.
 */
export function calendarDateIn(timeZone: string, now: Date): CalendarDate {
  const parts = new Intl.DateTimeFormat(CALENDAR_CONSTANTS.DIGITS_LOCALE, {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(now);
  const read = (type: 'year' | 'month' | 'day') =>
    Number(parts.find((part) => part.type === type)?.value);

  return { year: read('year'), month: read('month'), day: read('day') };
}

/** Which day of its year `date` is, counting 1 January as day one. */
export function dayOfYear({ year, month, day }: CalendarDate): number {
  const date = Date.UTC(year, month - CALENDAR_CONSTANTS.MONTH.january, day);
  const yearStart = Date.UTC(
    year,
    CALENDAR_CONSTANTS.FIRST_MONTH_INDEX,
    CALENDAR_CONSTANTS.FIRST_DAY_OF_MONTH,
  );

  return (date - yearStart) / CALENDAR_CONSTANTS.MS_PER_DAY + CALENDAR_CONSTANTS.FIRST_DAY_OF_YEAR;
}

/**
 * Whole years elapsed from `start` to `today`, never negative.
 *
 * Counted in months and divided, rather than subtracting years and patching
 * the result: February 2022 read from January 2026 is three years, not four,
 * and the month is what decides that.
 */
export function fullYearsSince(start: CalendarMonth, today: CalendarDate): number {
  const startMonths = start.year * CALENDAR_CONSTANTS.MONTHS_PER_YEAR + start.month;
  const todayMonths = today.year * CALENDAR_CONSTANTS.MONTHS_PER_YEAR + today.month;

  const elapsed = Math.floor((todayMonths - startMonths) / CALENDAR_CONSTANTS.MONTHS_PER_YEAR);

  return Math.max(CALENDAR_CONSTANTS.NO_ELAPSED_TIME, elapsed);
}
