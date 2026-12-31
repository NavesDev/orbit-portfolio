import { isLocale } from '@portfolio/core';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { AllProjects } from '../../../components/projects/all-projects';
import styles from '../../../components/projects/all-projects.module.css';
import detailStyles from '../../../components/projects/project-detail.module.css';
import { getContent } from '../../../content/index';

interface ProjectsPageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: ProjectsPageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocale(locale)) {
    return {};
  }

  const { nav, projects } = getContent(locale);

  return { title: `${projects.allHeading} — ${nav.mark}` };
}

/** Every published project (FR-25, roadmap 4.1). */
export default async function ProjectsPage({ params }: ProjectsPageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const { projects, loading } = getContent(locale);

  return (
    <main id="content" className={styles.page}>
      <Link href={`/${locale}`} className={detailStyles.back}>
        {projects.backCta}
      </Link>
      <h1 className={styles.heading}>{projects.allHeading}</h1>
      <AllProjects content={projects} loading={loading} locale={locale} />
    </main>
  );
}
