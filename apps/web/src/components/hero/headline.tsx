import { Fragment } from 'react';

import type { Headline as HeadlineCopy } from '../../content/types';
import styles from './hero.module.css';

const SPACE = ' ';

/**
 * The headline (FR-01), one box per word so the opening can throw each one.
 *
 * The spaces stay outside the boxes, as text, so it reads and copies as one
 * sentence. Punctuation right after the emphasis stays on its line.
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
      <span className={styles.together}>
        <em data-word className={styles.emphasis}>
          {copy.emphasis}
        </em>
        <Word>{mark}</Word>
      </span>
      {rest.map((word, index) => (
        <Fragment key={index}>
          {SPACE}
          <Word>{word}</Word>
        </Fragment>
      ))}
    </>
  );
}

function Word({ children }: { readonly children: string }) {
  return (
    <span data-word className={styles.word}>
      {children}
    </span>
  );
}
