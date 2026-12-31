import type { ProjectCardView } from '@portfolio/core';

import type { SiteContent } from '../../content/types';
import styles from './project-visual.module.css';

/**
 * What a project looks like: its screenshot, or its drawing when it has none.
 *
 * The drawing is decoration and hidden from assistive technology. The
 * screenshot is content, so it is named. A plain `<img>` because the address
 * may be on any host, which `next/image` would need listed in advance.
 *
 * `hoverImageUrl` is laid over the cover and revealed by a pointer or by
 * keyboard focus in the card. It is unnamed, since it repeats the cover's
 * subject, and lazy, so a touch screen that never reveals it never loads it.
 */
export function ProjectVisual({
  project,
  content,
  className,
  hoverImageUrl = null,
}: {
  readonly project: Pick<ProjectCardView, 'title' | 'imageUrl' | 'visualSvg'>;
  readonly content: SiteContent['projects'];
  readonly className: string | undefined;
  readonly hoverImageUrl?: string | null;
}) {
  if (project.imageUrl !== null) {
    return (
      <div className={className}>
        <img src={project.imageUrl} alt={`${content.screenshotLabel}: ${project.title}`} decoding="async" />
        {hoverImageUrl === null ? null : (
          <img className={styles.hover} src={hoverImageUrl} alt="" loading="lazy" decoding="async" />
        )}
      </div>
    );
  }

  if (project.visualSvg === null) {
    return null;
  }

  return (
    <div
      className={className}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: project.visualSvg }}
    />
  );
}
