/**
 * How many entries a page of the timeline carries (FR-14).
 *
 * Four, which is what the section shows before the "show more" control. It is
 * named here rather than written at the two call sites — the page's first read
 * and the Server Action's — because those two must agree: a first page of four
 * followed by an action asking for three would skip an entry silently.
 */
export const TIMELINE_PAGE_SIZE = 4;

/** The most a caller of the API may ask for at once. */
export const MAX_PAGE_SIZE = 50;

/** PostgreSQL's `integer` limit. A larger offset is a mistake, not a page. */
export const MAX_OFFSET = 2_147_483_647;

/** Where the page's own first read starts. */
export const FIRST_PAGE_OFFSET = 0;
