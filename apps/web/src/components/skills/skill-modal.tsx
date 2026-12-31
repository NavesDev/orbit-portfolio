'use client';

import type { Locale, SkillView } from '@portfolio/core';
import Link from 'next/link';
import { useEffect, useRef } from 'react';

import type { SiteContent } from '../../content/types';
import { SkillLogo } from './skill-logo';
import styles from './skill-modal.module.css';

/**
 * Everywhere a skill was used, with what it did there (FR-17, FR-18).
 *
 * A native `<dialog>`, for the reasons `TimelineModal` records (NFR-05).
 */
export function SkillModal({
  skill,
  content,
  locale,
  onClose,
}: {
  readonly skill: SkillView;
  readonly content: SiteContent['skills'];
  readonly locale: Locale;
  readonly onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog ref={dialogRef} className={styles.dialog} onClose={onClose} aria-label={skill.name}>
      <div className={styles.header}>
        <h2 className={styles.title}>
          <SkillLogo skill={skill} className={styles.logo} />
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
