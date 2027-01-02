/** The most a caller of the API may ask for at once. */
export const MAX_PAGE_SIZE = 50;

/** PostgreSQL's `integer` limit. A larger offset is a mistake, not a page. */
export const MAX_OFFSET = 2_147_483_647;

/** Where the page's own first read starts. */
export const FIRST_PAGE_OFFSET = 0;
