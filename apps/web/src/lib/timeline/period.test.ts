import type { TimelineKind } from '@portfolio/core';
import { describe, expect, it } from 'vitest';

import { getContent } from '../../content/index';
import { formatPeriod } from './period';

const PT_BR = getContent('pt-BR').timeline;
const EN_US = getContent('en-US').timeline;

function period(
  startedOn: string | null,
  endedOn: string | null,
  kind: TimelineKind = 'professional',
) {
  return { startedOn, endedOn, isOngoing: endedOn === null, kind };
}

describe('formatPeriod', () => {
  it('renders a closed period as its two months', () => {
    expect(formatPeriod(period('2022-02-01', '2024-12-31'), PT_BR)).toBe('Fev 2022 — Dez 2024');
  });

  it('shows both months of a period inside one year', () => {
    expect(formatPeriod(period('2025-06-01', '2025-12-31'), EN_US)).toBe('Jun 2025 — Dec 2025');
  });

  it('collapses a period that starts and ends in one month to that month', () => {
    expect(formatPeriod(period('2025-01-10', '2025-01-30'), PT_BR)).toBe('Jan 2025');
  });

  it('names the twelve months in both languages', () => {
    for (const { months } of [PT_BR, EN_US]) {
      expect(new Set(months).size).toBe(12);
    }
  });

  describe('an entry whose period has no end (FR-13)', () => {
    it('reads "atual" for an ongoing role, in pt-BR', () => {
      expect(formatPeriod(period('2025-12-01', null, 'professional'), PT_BR)).toBe(
        'Dez 2025 — atual',
      );
    });

    it('reads "atual" for an ongoing degree, in pt-BR', () => {
      expect(formatPeriod(period('2025-02-01', null, 'academic'), PT_BR)).toBe(
        'Fev 2025 — atual',
      );
    });

    it('reads "não expira" for a certification, in pt-BR', () => {
      expect(formatPeriod(period('2026-07-25', null, 'certification'), PT_BR)).toBe(
        'Jul 2026 — não expira',
      );
    });

    it('reads "present" for an ongoing role, in en-US', () => {
      expect(formatPeriod(period('2025-12-01', null, 'professional'), EN_US)).toBe(
        'Dec 2025 — present',
      );
    });

    it('reads "no expiry" for a certification, in en-US', () => {
      expect(formatPeriod(period('2026-07-25', null, 'certification'), EN_US)).toBe(
        'Jul 2026 — no expiry',
      );
    });
  });

  it('falls back to the ongoing word alone when there is no start date to show', () => {
    expect(formatPeriod(period(null, null, 'certification'), PT_BR)).toBe('não expira');
  });
});
