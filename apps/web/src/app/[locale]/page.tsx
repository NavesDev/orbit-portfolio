import { isLocale } from '@portfolio/core';
import { notFound } from 'next/navigation';

import { StatBand } from '../../components/band/stat-band';
import { ClosingSection } from '../../components/footer/closing-section';
import { ContactLinksProvider, LiveSocialLinks } from '../../components/footer/contact-links';
import { Hero } from '../../components/hero/hero';
import { ProjectsSection } from '../../components/projects/projects-section';
import { SkillsSection } from '../../components/skills/skills-section';
import { TimelineSection } from '../../components/timeline/timeline-section';
import { CloudDrift } from '../../components/ui/cloud-drift';
import { getContent } from '../../content/index';
import { AVAILABLE_FOR_WORK } from '../../content/site';

/**
 * The home page.
 *
 * The composition root for this route: it reads the locale's copy, the
 * availability boolean and the clock, and hands each section plain data. The
 * sections themselves read nothing — which is what lets them be tested without
 * a locale, a constant or a date.
 *
 * The cloud band is here because it belongs to the page's chrome, not to a
 * section, and it sits directly under the hero — where `CloudDrift`'s own
 * doc has always placed it — rather than above the stat band.
 *
 * The footer sits outside `<main>` on purpose: `contentinfo` is a landmark of
 * the page, and a `<footer>` nested in `<main>` is scoped to it instead.
 */
export default async function HomePage({
  params,
}: {
  readonly params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const content = getContent(locale);

  return (
    <ContactLinksProvider>
      <main id="content">
        <Hero content={content.hero} available={AVAILABLE_FOR_WORK} locale={locale} />
        <CloudDrift />
        <ProjectsSection content={content.projects} loading={content.loading} locale={locale} />
        <TimelineSection content={content.timeline} loading={content.loading} locale={locale} />
        <SkillsSection content={content.skills} loading={content.loading} locale={locale} />
        <StatBand content={content.band} loading={content.loading} locale={locale} />
        <ClosingSection content={content.closing} />
      </main>
      <LiveSocialLinks label={content.closing.linksLabel} loading={content.loading} />
    </ContactLinksProvider>
  );
}
