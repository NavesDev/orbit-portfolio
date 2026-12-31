/**
 * How many entries a page of the timeline carries (FR-14).
 *
 * Four, which is what the section shows before the "show more" control. It is
 * named here rather than written where it is used, because the browser's request
 * and the API's default must agree: a first page of four followed by one of
 * three would skip an entry silently.
 */
export const TIMELINE_PAGE_SIZE = 4;

/** The most a caller of the API may ask for at once. */
export const MAX_PAGE_SIZE = 50;

/** PostgreSQL's `integer` limit. A larger offset is a mistake, not a page. */
export const MAX_OFFSET = 2_147_483_647;

/** Where the page's own first read starts. */
export const FIRST_PAGE_OFFSET = 0;
