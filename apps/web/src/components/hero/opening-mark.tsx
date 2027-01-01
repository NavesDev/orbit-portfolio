'use client';

import { useSyncExternalStore } from 'react';

import { MARK_SCRIPT } from '../../lib/opening/mark';

const never = () => () => undefined;

/**
 * The script that marks the hero before the first paint.
 *
 * Only in the HTML the server sends: a script React creates in the browser does
 * not run, and React reports it as an error. There, `createPlayer` sets the mark.
 */
export function OpeningMark() {
  const isInServerHtml = useSyncExternalStore(
    never,
    () => false,
    () => true,
  );

  return isInServerHtml ? <script dangerouslySetInnerHTML={{ __html: MARK_SCRIPT }} /> : null;
}
