'use client';

import type { ReactNode } from 'react';
import { useRef } from 'react';

import type { SiteContent } from '../../content/types';
import type { Content } from '../../hooks/use-content';
import styles from './content-view.module.css';

/**
 * The three things a section shows besides its content: a placeholder of the
 * same size, what went wrong with a way to try again, and the content once it
 * is here. Empty is the section's own to word, so it stays in `children`.
 */
export function ContentView<Output>({
  content: { state, retry },
  copy,
  message,
  skeleton,
  children,
}: {
  readonly content: Content<Output>;
  readonly copy: SiteContent['loading'];
  readonly message: string;
  readonly skeleton: ReactNode;
  readonly children: (data: Output) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  return (
    <div ref={ref} tabIndex={-1} className={styles.view} aria-busy={state.status === 'loading'}>
      <p role="status" className={styles.hidden}>
        {state.status === 'loading' ? message : null}
      </p>

      {state.status === 'loading' ? <div aria-hidden="true">{skeleton}</div> : null}

      {state.status === 'failed' ? (
        <div className={styles.failed} role="alert">
          <p>{copy.failed}</p>
          <button
            type="button"
            className={styles.retry}
            onClick={() => {
              // The button is about to go away, and focus should not go with it.
              ref.current?.focus();
              retry();
            }}
          >
            {copy.retry}
          </button>
        </div>
      ) : null}

      {state.status === 'ready' ? (
        <div className={styles.arrived}>{children(state.data)}</div>
      ) : null}
    </div>
  );
}
