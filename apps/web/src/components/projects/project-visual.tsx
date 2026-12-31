import type { ProjectCardView } from '@portfolio/core';

import type { SiteContent } from '../../content/types';
import styles from './project-visual.module.css';

/**
 * What a project looks like on its card: its screenshots, or its drawing when
 * it has none.
 *
 * The drawing is decoration and hidden from assistive technology. The
 * screenshot is content, so it is named. A plain `<img>` because the address
 * may be on any host, which `next/image` would need listed in advance.
 *
 * The second screenshot is laid over the cover. A pointer over it reveals it,
 * and so does keyboard focus in the card or, on a touch screen, the card
 * reaching the center. It is unnamed, since it repeats the cover's subject.
 */
export function ProjectVisual({
  project,
  content,
  className,
}: {
  readonly project: Pick<ProjectCardView, 'title' | 'imageUrls' | 'visualSvg'>;
  readonly content: SiteContent['projects'];
  readonly className: string | undefined;
}) {
  const [cover, second] = project.imageUrls;

  if (cover !== undefined) {
    return (
      <div className={className}>
        <img src={cover} alt={`${content.screenshotLabel}: ${project.title}`} decoding="async" />
        {second === undefined ? null : (
          <img className={styles.hover} src={second} alt="" loading="lazy" decoding="async" />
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
