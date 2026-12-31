import {
  GetProjectBySlug,
  GetTimeline,
  ListFeaturedProjects,
  ListProjects,
  ListSkills,
  ListSocialLinks,
  type Locale,
} from '@portfolio/core';
import {
  getPool,
  PostgresProjectRepository,
  PostgresSkillRepository,
  PostgresSocialLinkRepository,
  PostgresTimelineRepository,
} from '@portfolio/db';
import { unstable_cache } from 'next/cache';

import * as CACHE_CONSTANTS from './constants/cache';

/** How many featured projects the home page shows (roadmap 3.5). */
const FEATURED_PROJECTS_LIMIT = 3;

/**
 * Everything a visitor may read, wired and cached.
 *
 * The composition root of the public API. Nothing here can return a draft: the
 * use cases it wires only read published content (FR-28).
 */
export const listProjects = cached('projects', 'list', (locale: Locale) =>
  new ListProjects(new PostgresProjectRepository(getPool())).execute(locale),
);

export const listFeaturedProjects = cached('projects', 'featured', (locale: Locale) =>
  new ListFeaturedProjects(new PostgresProjectRepository(getPool())).execute(
    locale,
    FEATURED_PROJECTS_LIMIT,
  ),
);

export const getProject = cached('projects', 'detail', async (slug: string, locale: Locale) => {
  const useCase = new GetProjectBySlug(new PostgresProjectRepository(getPool()));

  return (await useCase.execute(slug, locale)).detail;
});

export const getTimeline = cached(
  'timeline',
  'page',
  (locale: Locale, limit: number, offset: number) =>
    new GetTimeline(new PostgresTimelineRepository(getPool())).execute(locale, { limit, offset }),
);

export const listSkills = cached('skills', 'list', (locale: Locale) =>
  new ListSkills(new PostgresSkillRepository(getPool())).execute(locale),
);

export const listSocialLinks = cached('social-links', 'list', () =>
  new ListSocialLinks(new PostgresSocialLinkRepository(getPool())).execute(),
);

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
