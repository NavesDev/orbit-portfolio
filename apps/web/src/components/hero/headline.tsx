import { Fragment, type ReactNode } from 'react';

import type { Headline as HeadlineCopy } from '../../content/types';
import styles from './hero.module.css';

const SPACE = ' ';

/**
 * The headline (FR-01), one box per word so the opening can throw each one.
 *
 * The spaces stay outside the boxes, as text, so it reads and copies as one
 * sentence. The emphasis and the punctuation after it share a
 * box: between two boxes, a screen reader hears a space.
 */
export function Headline({ copy }: { readonly copy: HeadlineCopy }) {
  const [mark = '', ...rest] = copy.trail.split(SPACE);

  return (
    <>
      {copy.lead
        .trim()
        .split(SPACE)
        .map((word, index) => (
          <Fragment key={index}>
            <Word>{word}</Word>
            {SPACE}
          </Fragment>
        ))}
      <Word>
        <em className={styles.emphasis}>{copy.emphasis}</em>
        {mark}
      </Word>
      {rest.map((word, index) => (
        <Fragment key={index}>
          {SPACE}
          <Word>{word}</Word>
        </Fragment>
      ))}
    </>
  );
}

function Word({ children }: { readonly children: ReactNode }) {
  return (
    <span data-word className={styles.word}>
      {children}
    </span>
  );
}
