import type {
  GetTimelineOutput,
  ListFeaturedProjectsOutput,
  ListProjectsOutput,
  ListSkillsOutput,
  ListSocialLinksOutput,
  Locale,
  ProjectDetailView,
} from '@portfolio/core';

import type { StatFigures } from '../stats/figures';
import * as TIMELINE_CONSTANTS from '../timeline/constants/timeline';
import * as API_CONSTANTS from './constants/api';

/** An address of the public API, and what it answers with. */
export interface Endpoint<Output> {
  readonly path: string;
  /** Only a type: it ties the address to its answer. Never set. */
  readonly output?: Output;
}

export function featuredProjects(locale: Locale): Endpoint<ListFeaturedProjectsOutput> {
  return { path: `/api/v1/projects?locale=${locale}&featured=true` };
}

export function allProjects(locale: Locale): Endpoint<ListProjectsOutput> {
  return { path: `/api/v1/projects?locale=${locale}` };
}

export function skillsInUse(locale: Locale): Endpoint<ListSkillsOutput> {
  return { path: `/api/v1/skills?locale=${locale}` };
}

export function projectDetail(locale: Locale, slug: string): Endpoint<ProjectDetailView> {
  return { path: `/api/v1/projects/${encodeURIComponent(slug)}?locale=${locale}` };
}

/** No `limit`: the page size is the author's to set, and the API knows it (FR-50). */
export function timelinePage(
  locale: Locale,
  offset: number = TIMELINE_CONSTANTS.FIRST_PAGE_OFFSET,
): Endpoint<GetTimelineOutput> {
  return { path: `/api/v1/timeline?locale=${locale}&offset=${offset}` };
}

export function statFigures(): Endpoint<StatFigures> {
  return { path: '/api/v1/stats' };
}

export function socialLinks(): Endpoint<ListSocialLinksOutput> {
  return { path: '/api/v1/social-links' };
}

/** The only `fetch` of persisted content in the browser. */
export async function fetchContent<Output>({ path }: Endpoint<Output>): Promise<Output> {
  const response = await fetch(path, { signal: AbortSignal.timeout(API_CONSTANTS.TIMEOUT_MS) });

  if (!response.ok) {
    throw new Error(`${path} answered ${response.status}.`);
  }

  return (await response.json()) as Output;
}
