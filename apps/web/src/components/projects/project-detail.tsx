import type { ProjectDetailView } from '@portfolio/core';
import ReactMarkdown from 'react-markdown';

import type { SiteContent } from '../../content/types';
import type { SkillLogos } from '../../hooks/use-skill-logos';
import { GithubIcon } from '../ui/github-icon';
import { ProjectGallery } from './project-gallery';
import { ProjectTag } from './project-tag';
import { ProjectVisual } from './project-visual';
import styles from './project-detail.module.css';

/**
 * A project's own page (roadmap 4.2), reached from its card's "ver detalhes".
 *
 * A Server Component: only the gallery is interactive, and it is its own
 * Client Component. `description` is Markdown (data-model.md § 3) and is rendered
 * through `react-markdown` rather than `dangerouslySetInnerHTML`: it walks the
 * parsed Markdown AST straight into React elements, so there is no HTML
 * string to sanitize in the first place, which is a stronger guarantee than
 * "sanitized" for content that ultimately comes from a database row.
 *
 * The eyebrow's ordinal (U-6) is deliberately absent here — it names a
 * project's position among the others on the *section*, which this page is
 * not part of.
 */
export function ProjectDetail({
  detail,
  logos,
  content,
}: {
  readonly detail: ProjectDetailView;
  readonly logos: SkillLogos;
  readonly content: SiteContent['projects'];
}) {
  return (
    <>
      {detail.imageUrls.length === 0 ? (
        <ProjectVisual project={detail} content={content} className={styles.visual} />
      ) : (
        <ProjectGallery title={detail.title} imageUrls={detail.imageUrls} content={content} />
      )}

      {detail.category === null ? null : <p className={styles.kicker}>{detail.category}</p>}
      <h1 className={styles.title}>{detail.title}</h1>

      {detail.description === null ? null : (
        <div className={styles.description}>
          <ReactMarkdown>{detail.description}</ReactMarkdown>
        </div>
      )}

      <section className={styles.section}>
        <h2 className={styles.sectionHeading}>{content.tagsHeading}</h2>
        <div className={styles.chips}>
          {detail.tags.map((tag) => (
            <ProjectTag key={tag} name={tag} logos={logos} />
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionHeading}>{content.skillsHeading}</h2>
        <div className={styles.chips}>
          {detail.skills.map((skill) => (
            <ProjectTag
              key={skill.name}
              name={skill.name}
              logos={logos}
              title={skill.usageNote ?? undefined}
            />
          ))}
        </div>
      </section>

      {detail.repoUrl === null ? null : (
        <a className={styles.action} href={detail.repoUrl} target="_blank" rel="noopener">
          <GithubIcon className={styles.actionIcon} />
          {content.repoCta}
        </a>
      )}
    </>
  );
}
