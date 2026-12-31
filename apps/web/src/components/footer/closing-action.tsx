import type { SocialLinkView } from '@portfolio/core';

import { findContactUrl } from '../../lib/social/contact-url';
import styles from './closing-section.module.css';

/** The e-mail button, or nothing when no address is published. */
export function ClosingAction({
  label,
  links,
}: {
  readonly label: string;
  readonly links: readonly SocialLinkView[];
}) {
  const contactUrl = findContactUrl(links);

  if (contactUrl === null) {
    return null;
  }

  return (
    <a className={styles.action} href={contactUrl}>
      {label}
      <svg
        className={styles.arrow}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </a>
  );
}
