/**
 * An image this site serves itself: a root-relative path to a raster file.
 *
 * Each segment starts with a letter or digit, which rules out `//host` and
 * `..`. SVG is absent on purpose: `IconSvg` is the only way in for markup.
 */
export const SITE_PATH_PATTERN = /^(?:\/[a-z0-9][a-z0-9._-]*)+\.(?:avif|jpe?g|png|webp)$/i;

/** How many screenshots one project may hold. `ck_projects__image_urls` repeats it. */
export const LIST_MAX_ITEMS = 8;
