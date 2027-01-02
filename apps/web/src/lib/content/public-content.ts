import {
  GetProjectBySlug,
  GetTimeline,
  ListFeaturedProjects,
  ListProjects,
  ListSkills,
  ListSocialLinks,
  type Locale,
  ManageSettings,
} from '@portfolio/core';
import {
  getPool,
  PostgresProjectRepository,
  PostgresSettingsRepository,
  PostgresSkillRepository,
  PostgresSocialLinkRepository,
  PostgresTimelineRepository,
} from '@portfolio/db';
import { unstable_cache } from 'next/cache';

import * as CACHE_CONSTANTS from './constants/cache';

/**
 * Everything a visitor may read, wired and cached.
 *
 * The composition root of the public API. Nothing here can return a draft: the
 * use cases it wires only read published content (FR-28).
 */
export const listProjects = cached('projects', 'list', (locale: Locale) =>
  new ListProjects(new PostgresProjectRepository(getPool())).execute(locale),
);

export const listFeaturedProjects = cached('projects', 'featured', async (locale: Locale) => {
  const { featuredProjectsLimit } = await readSettings();

  return new ListFeaturedProjects(new PostgresProjectRepository(getPool())).execute(
    locale,
    featuredProjectsLimit,
  );
});

export const getProject = cached('projects', 'detail', async (slug: string, locale: Locale) => {
  const useCase = new GetProjectBySlug(new PostgresProjectRepository(getPool()));

  return (await useCase.execute(slug, locale)).detail;
});

/** A `limit` of `null` is the page size the author set. */
export const getTimeline = cached(
  'timeline',
  'page',
  async (locale: Locale, limit: number | null, offset: number) =>
    new GetTimeline(new PostgresTimelineRepository(getPool())).execute(locale, {
      limit: limit ?? (await readSettings()).timelinePageSize,
      offset,
    }),
);

export const listSkills = cached('skills', 'list', (locale: Locale) =>
  new ListSkills(new PostgresSkillRepository(getPool())).execute(locale),
);

export const listSocialLinks = cached('social-links', 'list', () =>
  new ListSocialLinks(new PostgresSocialLinkRepository(getPool())).execute(),
);

/** Not cached on its own: a write to the settings expires the lists read through it. */
function readSettings() {
  return new ManageSettings(new PostgresSettingsRepository(getPool())).get();
}

/** `unstable_cache` adds the arguments to the key, so each locale and page is its own entry. */
function cached<Arguments extends unknown[], Output>(
  resource: keyof typeof CACHE_CONSTANTS.TAGS,
  name: string,
  read: (...args: Arguments) => Promise<Output>,
): (...args: Arguments) => Promise<Output> {
  const tag = CACHE_CONSTANTS.TAGS[resource];

  return unstable_cache(read, [tag, name, CACHE_CONSTANTS.SHAPE_VERSION], {
    tags: [tag],
    revalidate: CACHE_CONSTANTS.MAX_AGE_SECONDS,
  });
}
