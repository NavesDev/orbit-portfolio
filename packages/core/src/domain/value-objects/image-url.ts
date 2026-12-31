import * as IMAGE_URL_CONSTANTS from '../constants/image-url.ts';
import * as URL_CONSTANTS from '../constants/url.ts';
import { InvalidUrlError, URL_VIOLATIONS } from '../errors/invalid-url-error.ts';
import { Url } from './url.ts';

/**
 * Where a project's screenshot or a skill's logo is served from: a path on this site, or an
 * absolute `https` URL.
 *
 * A path keeps working on every host the site runs on. A URL lets the author
 * publish an image without a deployment. Anything that is not a valid path is
 * held to `Url`'s rules and fails with its error. Neither may be an SVG file.
 */
export class ImageUrl {
  private constructor(private readonly value: string) {}

  static create(value: unknown): ImageUrl {
    if (typeof value === 'string') {
      const path = value.trim();

      if (path.length <= URL_CONSTANTS.MAX_LENGTH && IMAGE_URL_CONSTANTS.SITE_PATH_PATTERN.test(path)) {
        return new ImageUrl(path);
      }
    }

    const url = Url.create(value).toString();

    if (IMAGE_URL_CONSTANTS.SVG_PATHNAME_PATTERN.test(new URL(url).pathname)) {
      throw new InvalidUrlError(
        URL_VIOLATIONS.SVG_NOT_ALLOWED,
        'An image must be a raster file, not an SVG.',
      );
    }

    return new ImageUrl(url);
  }

  /** An ordered list without repeats: the same image twice is an authoring mistake. */
  static createList(values: unknown): readonly ImageUrl[] {
    if (!Array.isArray(values)) {
      throw new InvalidUrlError(URL_VIOLATIONS.NOT_A_LIST, 'Images must be a list.');
    }

    if (values.length > IMAGE_URL_CONSTANTS.LIST_MAX_ITEMS) {
      throw new InvalidUrlError(
        URL_VIOLATIONS.TOO_MANY,
        `At most ${IMAGE_URL_CONSTANTS.LIST_MAX_ITEMS} images are allowed.`,
      );
    }

    const images = values.map((value) => ImageUrl.create(value));

    if (new Set(images.map(String)).size !== images.length) {
      throw new InvalidUrlError(URL_VIOLATIONS.REPEATED, 'Each image may be listed only once.');
    }

    return images;
  }

  toString(): string {
    return this.value;
  }
}
