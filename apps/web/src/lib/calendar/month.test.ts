import { describe, expect, it } from 'vitest';

import type { CalendarMonth } from './month';
import { calendarDateIn, dayOfYear, fullYearsSince, MONTH } from './month';

const FEBRUARY_2022: CalendarMonth = { year: 2022, month: MONTH.february };
const on = (year: number, month: number, day: number) => ({ year, month, day });

describe('calendarDateIn', () => {
  it('is still New Year’s Eve in Brasília when UTC is already in January', () => {
    const now = new Date('2027-01-01T01:49:00Z');

    expect(calendarDateIn('America/Sao_Paulo', now)).toEqual(on(2026, 12, 31));
    expect(calendarDateIn('UTC', now)).toEqual(on(2027, 1, 1));
  });

  it('turns the year at midnight in Brasília', () => {
    expect(calendarDateIn('America/Sao_Paulo', new Date('2027-01-01T02:59:59Z')).year).toBe(2026);
    expect(calendarDateIn('America/Sao_Paulo', new Date('2027-01-01T03:00:00Z'))).toEqual(
      on(2027, 1, 1),
    );
  });
});

describe('dayOfYear', () => {
  it('counts 1 January as day one, not day zero', () => {
    expect(dayOfYear(on(2026, 1, 1))).toBe(1);
  });

  it('counts through a common year', () => {
    expect(dayOfYear(on(2026, 8, 15))).toBe(227);
    expect(dayOfYear(on(2026, 12, 31))).toBe(365);
  });

  it('counts the extra day in a leap year', () => {
    expect(dayOfYear(on(2028, 3, 1))).toBe(61);
    expect(dayOfYear(on(2028, 12, 31))).toBe(366);
  });
});

describe('fullYearsSince', () => {
  it('counts a year only once the starting month comes round again', () => {
    expect(fullYearsSince(FEBRUARY_2022, on(2023, 1, 31))).toBe(0);
    expect(fullYearsSince(FEBRUARY_2022, on(2023, 2, 1))).toBe(1);
  });

  it('does not round the current month up', () => {
    expect(fullYearsSince(FEBRUARY_2022, on(2026, 8, 15))).toBe(4);
  });

  it('is zero before the start rather than negative', () => {
    expect(fullYearsSince(FEBRUARY_2022, on(2021, 6, 1))).toBe(0);
  });
});
