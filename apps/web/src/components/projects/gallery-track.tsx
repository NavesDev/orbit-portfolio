'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

import type { SiteContent } from '../../content/types';
import * as GALLERY_CONSTANTS from './constants/gallery';
import styles from './project-gallery.module.css';

/**
 * One screenshot at a time, on a track the browser scrolls and snaps.
 *
 * Swiping is native scrolling, so the position is read from the track instead
 * of being driven by it: a swipe, an arrow, a thumbnail and a focus move all
 * end in the same place.
 *
 * A button moves the track with an animation, which passes over the images in
 * between. `heading` is where it is going: until it arrives, the position is
 * not read, so a second press counts from the destination.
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
  const headingRef = useRef<number | null>(null);
  const [current, setCurrent] = useState(initialIndex);
  const currentRef = useRef(current);

  useEffect(() => {
    currentRef.current = current;
  }, [current]);

  useEffect(() => {
    let width = trackRef.current?.clientWidth;

    // A new width moves every image, and an animation would end at the old place.
    // A phone's address bar also resizes the window, and changes only the height.
    function stay() {
      const track = trackRef.current;

      if (track !== null && track.clientWidth !== width) {
        width = track.clientWidth;
        headingRef.current = null;
        jump(track, currentRef.current);
      }
    }

    window.addEventListener('resize', stay);

    return () => window.removeEventListener('resize', stay);
  }, []);

  useEffect(() => {
    const track = trackRef.current;

    if (track !== null && initialIndex > 0) {
      jump(track, initialIndex);
    }
  }, [initialIndex]);

  function show(index: number) {
    const track = trackRef.current;

    if (track === null || index < 0 || index >= count) {
      return;
    }

    setCurrent(index);
    // Already there means no scroll event, and nothing to clear it.
    headingRef.current = isAt(track, index) ? null : index;
    track.scrollLeft = index * track.clientWidth;
  }

  function followScroll() {
    const track = trackRef.current;

    if (track === null || track.clientWidth === 0) {
      return;
    }

    if (headingRef.current === null) {
      setCurrent(Math.round(track.scrollLeft / track.clientWidth));
    } else if (isAt(track, headingRef.current)) {
      headingRef.current = null;
    }
  }

  /** A focus move may end the animation elsewhere, so where the track rests decides. */
  function settle() {
    headingRef.current = null;
    followScroll();
  }

  /** The visitor took over, so the position is theirs again. */
  function release() {
    headingRef.current = null;
  }

  function handleKey(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];

    // With a modifier the key is the browser's: Alt and the left arrow go back a page.
    const isPlain = !(event.altKey || event.ctrlKey || event.metaKey || event.shiftKey);

    if (step !== undefined && isPlain) {
      event.preventDefault();
      show(current + step);
    }
  }

  return (
    // Focusable, so the arrow keys still work after a click on the image.
    <div className={styles.gallery} tabIndex={-1} onKeyDown={handleKey}>
      <div className={styles.stage}>
        <ul
          ref={trackRef}
          className={styles.track}
          onScroll={followScroll}
          onScrollEnd={settle}
          onPointerDown={release}
          onFocus={release}
          onWheel={release}
        >
          {Array.from({ length: count }, (_, index) => (
            <li key={index} className={styles.slide}>
              {renderSlide(index)}
            </li>
          ))}
        </ul>

        {/* `aria-disabled`, because `disabled` would drop the focus and the arrow keys with it. */}
        {count === 1 ? null : (
          <>
            <button
              type="button"
              className={`${styles.glass} ${styles.arrow} ${styles.previous}`}
              aria-label={content.previous}
              aria-disabled={current === 0}
              onClick={() => show(current - 1)}
            >
              <Chevron />
            </button>
            <button
              type="button"
              className={`${styles.glass} ${styles.arrow} ${styles.next}`}
              aria-label={content.next}
              aria-disabled={current === count - 1}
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

function isAt(track: HTMLUListElement, index: number): boolean {
  const distance = Math.abs(track.scrollLeft / track.clientWidth - index);

  return distance < GALLERY_CONSTANTS.ARRIVAL_TOLERANCE;
}

/** Moves without the animation the stylesheet gives the track. */
function jump(track: HTMLUListElement, index: number) {
  track.style.scrollBehavior = 'auto';
  track.scrollLeft = index * track.clientWidth;
  track.style.scrollBehavior = '';
}

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}
