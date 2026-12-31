'use client';

import type { RefObject } from 'react';
import { useEffect, useRef, useState } from 'react';

import * as CENTERED_CONSTANTS from './constants/centered';

/**
 * Whether an element is the one at the center of the screen, following scroll
 * both ways. Without `IntersectionObserver` the answer stays `false`.
 */
export function useIsCentered<T extends Element>(): [RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [isCentered, setIsCentered] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (element === null || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        setIsCentered(entries.at(-1)?.isIntersecting ?? false);
      },
      { rootMargin: CENTERED_CONSTANTS.CENTER_LINE_MARGIN },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  return [ref, isCentered];
}
