import * as IMAGE_URL_CONSTANTS from '../constants/image-url.ts';
import * as URL_CONSTANTS from '../constants/url.ts';
import { Url } from './url.ts';

/**
 * Where a project's screenshot is served from: a path on this site, or an
 * absolute `https` URL.
 *
 * A path keeps working on every host the site runs on. A URL lets the author
 * publish an image without a deployment. Anything that is not a valid path is
 * held to `Url`'s rules and fails with its error.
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

    return new ImageUrl(Url.create(value).toString());
  }

  toString(): string {
    return this.value;
  }
}
