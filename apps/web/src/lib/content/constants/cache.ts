/**
 * One cache tag per resource. A write expires the tags of what it changed.
 *
 * The prefix keeps them apart from any tag another feature may add.
 */
export const TAGS = {
  projects: 'content:projects',
  timeline: 'content:timeline',
  skills: 'content:skills',
  'social-links': 'content:social-links',
} as const;

/** An upper limit, for a row edited by SQL. A write expires the cache at once (NFR-01). */
export const MAX_AGE_SECONDS = 3600;
