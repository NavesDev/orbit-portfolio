import type { SiteContent } from '../../content/types';
import { CLOSING_SECTION_ID } from '../ui/section-registry';
import { ClosingOrb } from './closing-orb';
import styles from './closing-section.module.css';
import { LiveClosingAction } from './contact-links';

/**
 * The closing section (OQ-04, WN-04).
 *
 * A Server Component. The copy arrives as props and the links arrive already
 * resolved to plain strings, so nothing here reads a locale, a constant or a
 * database — the page does that once, and this renders what it is handed.
 *
 * The call to action points at the published e-mail link. With none published
 * the button is not rendered: a contact section with a dead control is worse
 * than one that only offers the links it has.
 *
 * The links themselves are a sibling `<footer>` rather than a child of this
 * section. A `<footer>` nested inside a `<section>` is not the page's
 * `contentinfo` landmark — it is scoped to that section — so nesting them
 * would cost a screen-reader user the landmark they use to jump to a site's
 * contact details.
 */
export function ClosingSection({
  content,
}: {
  readonly content: SiteContent['closing'];
}) {
  return (
    <section id={CLOSING_SECTION_ID} className={styles.closing}>
      <ClosingOrb />

      <h2 className={styles.headline}>
        {content.headline.lead}
        <em className={styles.emphasis}>{content.headline.emphasis}</em>
        {content.headline.trail}
      </h2>

      <LiveClosingAction label={content.action} />
    </section>
  );
}
