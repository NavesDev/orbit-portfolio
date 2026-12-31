import type { Locale } from '@portfolio/core';

import type { SiteContent } from '../../content/types';
import { SKILLS_SECTION_ID } from '../ui/section-registry';
import * as SKILLS_CONSTANTS from './constants/skills';
import { LiveSkills } from './live-skills';
import styles from './skills-section.module.css';

/** The skills section (FR-16 to FR-20, roadmap 3.7). */
export function SkillsSection({
  content,
  loading,
  locale,
}: {
  readonly content: SiteContent['skills'];
  readonly loading: SiteContent['loading'];
  readonly locale: Locale;
}) {
  return (
    <section
      id={SKILLS_SECTION_ID}
      className={styles.section}
      aria-labelledby={SKILLS_CONSTANTS.HEADING_ID}
    >
      <div className={styles.head}>
        <p className={styles.kicker}>{content.kicker}</p>
        <h2 className={styles.heading} id={SKILLS_CONSTANTS.HEADING_ID}>
          {content.heading}
        </h2>
        <p className={styles.hint}>{content.hint}</p>
      </div>

      <LiveSkills content={content} loading={loading} locale={locale} />
    </section>
  );
}
