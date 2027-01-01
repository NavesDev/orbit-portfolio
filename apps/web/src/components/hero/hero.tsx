import type { Locale } from '@portfolio/core';

import type { SiteContent } from '../../content/types';
import { MARK_SCRIPT } from '../../lib/opening/mark';
import { HERO_SECTION_ID } from '../ui/section-registry';
import { AvailabilityBadge } from './availability-badge';
import { Headline } from './headline';
import styles from './hero.module.css';
import { Opening } from './opening';
import { ParticleField } from './particle-field';

/**
 * The hero (FR-01 to FR-04, FR-47 to FR-49).
 *
 * A Server Component: the copy is static and the boolean is a constant, so
 * nothing here needs the client. Only the field and the opening do, and only
 * they declare `'use client'` — which is also what keeps NFR-02 true by construction, since
 * a Server Component cannot be pulled into the browser bundle by a child.
 *
 * Both the copy and the availability boolean arrive as props, from the page.
 * The composition root is where the two are read; this renders what it is
 * given.
 *
 * `data-home` is the room the head ends in. It is empty: the stylesheet places
 * it, and the opening measures it. The script comes before the content it hides,
 * and `suppressHydrationWarning` covers the one attribute it sets.
 */
export function Hero({
  content,
  available,
  locale,
}: {
  readonly content: SiteContent['hero'];
  readonly available: boolean;
  readonly locale: Locale;
}) {
  return (
    <section id={HERO_SECTION_ID} className={styles.hero} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: MARK_SCRIPT }} />
      <ParticleField />
      <Opening content={content} locale={locale} />

      <div className={styles.content}>
        <div data-badge className={styles.badge}>
          <AvailabilityBadge copy={content.availability} available={available} />
        </div>
        <h1 className={styles.headline}>
          <Headline copy={content.headline} />
        </h1>
      </div>

      <div data-home className={styles.home} />

      <p className={styles.cue}>
        <span className={styles.cueTrack} aria-hidden="true" />
        {content.scrollCue}
      </p>
    </section>
  );
}
