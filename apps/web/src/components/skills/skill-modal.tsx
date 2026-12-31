'use client';

import type { Locale, SkillView } from '@portfolio/core';
import Link from 'next/link';
import { useEffect, useRef } from 'react';

import type { SiteContent } from '../../content/types';
import { SkillLogo } from './skill-logo';
import styles from './skill-modal.module.css';

/**
 * Everywhere a skill was used, with what it did there (FR-17, FR-18), and the
 * skills that go with it (FR-46).
 *
 * A native `<dialog>`, for the reasons `TimelineModal` records (NFR-05).
 */
export function SkillModal({
  skill,
  related,
  content,
  locale,
  onOpen,
  onClose,
}: {
  readonly skill: SkillView;
  readonly related: readonly SkillView[];
  readonly content: SiteContent['skills'];
  readonly locale: Locale;
  /** Shows another skill in this same dialog. */
  readonly onOpen: (skill: SkillView) => void;
  readonly onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog?.open === false) {
      dialog.showModal();
      return;
    }

    // Another skill took over. The button that was pressed is gone with the old
    // one, so the focus goes to the new title.
    if (dialog !== null) {
      dialog.scrollTop = 0;
      titleRef.current?.focus();
    }
  }, [skill.name]);

  return (
    <dialog ref={dialogRef} className={styles.dialog} onClose={onClose} aria-label={skill.name}>
      <div className={styles.header}>
        <h2 ref={titleRef} className={styles.title} tabIndex={-1}>
          <SkillLogo key={skill.name} skill={skill} className={styles.logo} />
          {skill.name}
        </h2>
        <button
          type="button"
          className={styles.close}
          onClick={() => {
            dialogRef.current?.close();
          }}
        >
          {content.closeModal}
        </button>
      </div>

      {related.length === 0 ? null : (
        <div className={styles.related}>
          <h3 className={styles.relatedHeading} id="skill-related">
            {content.related}
          </h3>
          <ul className={styles.chips} aria-labelledby="skill-related">
            {related.map((other) => (
              <li key={other.name}>
                <button
                  type="button"
                  className={styles.chip}
                  onClick={() => {
                    onOpen(other);
                  }}
                >
                  <SkillLogo skill={other} className={styles.chipLogo} />
                  {other.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ul className={styles.usages}>
        {skill.usages.map((usage, index) => (
          <li key={index} className={styles.usage}>
            <p className={styles.place}>{usage.organization ?? content.project}</p>
            <h3 className={styles.name}>
              {usage.projectSlug === null ? (
                usage.title
              ) : (
                <Link href={`/${locale}/projetos/${usage.projectSlug}`}>{usage.title}</Link>
              )}
            </h3>
            {usage.note === null ? null : <p className={styles.note}>{usage.note}</p>}
          </li>
        ))}
      </ul>
    </dialog>
  );
}
