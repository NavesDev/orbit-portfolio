import { isLocale, type Locale, LOCALES } from '@portfolio/core';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { LiveProject } from '../../../../components/projects/live-project';
import styles from '../../../../components/projects/project-detail.module.css';
import { getContent } from '../../../../content/index';
import { getProject, listProjects } from '../../../../lib/content/public-content';

interface ProjectPageProps {
  readonly params: Promise<{ locale: string; slug: string }>;
}

/**
 * A project's own page (roadmap 4.2, pulled forward from Phase 4 into this
 * sprint — see sprint-01.md U-7).
 *
 * Static, same as the home page (NFR-01): `generateStaticParams` pre-renders
 * every featured project's slug in both locales, since those are the only
 * slugs anything in the UI currently links to — there is no `/projetos`
 * list page yet (roadmap 4.1) to reach an unfeatured one from. A slug outside
 * that set still resolves on demand rather than 404ing outright, so a
 * project that stops being featured keeps its page working.
 */
export const revalidate = 3600;

/**
 * Explicit, even though `true` is Next's default: `[locale]/layout.tsx` used
 * to set `dynamicParams = false` for unsupported locales, and that value
 * turned out to be inherited by every dynamic segment nested under it,
 * `slug` included — a slug outside `generateStaticParams` below 404ed at the
 * router level, before this page's own `notFound()` call (and therefore
 * `[locale]/not-found.tsx`'s localized message) ever ran. The layout no
 * longer sets it, for exactly that reason; this line stays so the same
 * regression can't come back from that direction either.
 */
export const dynamicParams = true;

export async function generateStaticParams(): Promise<{ locale: string; slug: string }[]> {
  const params: { locale: string; slug: string }[] = [];

  for (const locale of LOCALES) {
    const { projects } = await listProjects(locale);

    for (const project of projects) {
      params.push({ locale, slug: project.slug });
    }
  }

  return params;
}

/** For search results and link previews, which do not run the page's scripts. */
export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = isLocale(locale) ? await getProject(slug, locale) : null;

  if (project === null) {
    return {};
  }

  const title = `${project.title} — ${getContent(locale as Locale).nav.mark}`;
  const description = project.category;

  return { title, description, openGraph: { title, ...(description && { description }) } };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { locale, slug } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  if ((await getProject(slug, locale)) === null) {
    notFound();
  }

  const content = getContent(locale);

  return (
    <main id="content" className={styles.page}>
      <Link href={`/${locale}`} className={styles.back}>
        {content.projects.backCta}
      </Link>
      <LiveProject
        slug={slug}
        content={content.projects}
        loading={content.loading}
        locale={locale}
      />
    </main>
  );
}
