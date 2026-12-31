'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

import type { SiteContent } from '../../content/types';
import styles from './project-gallery.module.css';

/**
 * One screenshot at a time, on a track the browser scrolls and snaps.
 *
 * Swiping is native scrolling, so the position is read from the track instead
 * of being driven by it: a swipe, an arrow, a thumbnail and a focus move all
 * end in the same place.
 */
export function GalleryTrack({
  count,
  initialIndex = 0,
  content,
  renderSlide,
  renderFooter,
}: {
  readonly count: number;
  readonly initialIndex?: number;
  readonly content: SiteContent['projects']['gallery'];
  readonly renderSlide: (index: number) => ReactNode;
  readonly renderFooter?: (current: number, show: (index: number) => void) => ReactNode;
}) {
  const trackRef = useRef<HTMLUListElement | null>(null);
  const [current, setCurrent] = useState(initialIndex);

  useEffect(() => {
    const track = trackRef.current;

    if (track !== null && initialIndex > 0) {
      // Opens in place: the stylesheet would otherwise animate the jump.
      track.style.scrollBehavior = 'auto';
      track.scrollLeft = initialIndex * track.clientWidth;
      track.style.scrollBehavior = '';
    }
  }, [initialIndex]);

  function show(index: number) {
    const track = trackRef.current;

    if (track === null || index < 0 || index >= count) {
      return;
    }

    setCurrent(index);
    track.scrollLeft = index * track.clientWidth;
  }

  function followScroll() {
    const track = trackRef.current;

    if (track !== null && track.clientWidth > 0) {
      setCurrent(Math.round(track.scrollLeft / track.clientWidth));
    }
  }

  function handleKey(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];

    if (step !== undefined) {
      event.preventDefault();
      show(current + step);
    }
  }

  return (
    // Focusable, so the arrow keys still work after a click on the image.
    <div className={styles.gallery} tabIndex={-1} onKeyDown={handleKey}>
      <div className={styles.stage}>
        <ul ref={trackRef} className={styles.track} onScroll={followScroll}>
          {Array.from({ length: count }, (_, index) => (
            <li key={index} className={styles.slide}>
              {renderSlide(index)}
            </li>
          ))}
        </ul>

        {count === 1 ? null : (
          <>
            <button
              type="button"
              className={`${styles.glass} ${styles.arrow} ${styles.previous}`}
              aria-label={content.previous}
              disabled={current === 0}
              onClick={() => show(current - 1)}
            >
              <Chevron />
            </button>
            <button
              type="button"
              className={`${styles.glass} ${styles.arrow} ${styles.next}`}
              aria-label={content.next}
              disabled={current === count - 1}
              onClick={() => show(current + 1)}
            >
              <Chevron />
            </button>
            <p className={`${styles.glass} ${styles.counter}`}>
              {current + 1} / {count}
            </p>
          </>
        )}
      </div>

      {renderFooter?.(current, show)}
    </div>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}
