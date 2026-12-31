'use client';

import { useRef } from 'react';

import type { SiteContent } from '../../content/types';
import styles from './skills-section.module.css';

/** The search field of the skills. It filters as the visitor types, so nothing is submitted. */
export function SkillsSearch({
  query,
  content,
  onChange,
}: {
  readonly query: string;
  readonly content: SiteContent['skills'];
  readonly onChange: (query: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className={styles.search} role="search">
      <svg className={styles.lens} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </svg>
      <input
        ref={inputRef}
        type="text"
        name="skill"
        className={styles.input}
        value={query}
        placeholder={content.searchHint}
        aria-label={content.searchLabel}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        onChange={(event) => {
          onChange(event.currentTarget.value);
        }}
      />
      {query === '' ? null : (
        <button
          type="button"
          className={styles.clear}
          aria-label={content.clearSearch}
          onClick={() => {
            onChange('');
            inputRef.current?.focus();
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m7 7 10 10M17 7 7 17" />
          </svg>
        </button>
      )}
    </div>
  );
}
