'use client';

import type { Locale } from '@portfolio/core';

import type { SiteContent } from '../../content/types';
import { useContent } from '../../hooks/use-content';
import { statFigures } from '../../lib/api/content-api';
import { ContentView } from '../ui/content-view';
import { BandFigures, BandFiguresSkeleton } from './band-figures';

/** The band's figures, or whatever stands in for them. */
export function LiveFigures({
  content,
  loading,
  locale,
}: {
  readonly content: SiteContent['band'];
  readonly loading: SiteContent['loading'];
  readonly locale: Locale;
}) {
  return (
    <ContentView
      content={useContent(statFigures())}
      copy={loading}
      message={loading.messages.band}
      skeleton={<BandFiguresSkeleton content={content} />}
    >
      {(figures) => <BandFigures content={content} figures={figures} locale={locale} />}
    </ContentView>
  );
}
