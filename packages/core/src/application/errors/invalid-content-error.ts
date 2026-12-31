import { ApplicationError } from './application-error.ts';

/**
 * A value the author sent was rejected, and which field it was sent as.
 *
 * A value object knows its rule was broken but not that it was being used as a
 * title. This error adds that, so a caller can point at what to fix. `field` is
 * `null` only when the database rejected something the domain let through.
 */
export class InvalidContentError extends ApplicationError {
  readonly field: string | null;

  constructor(field: string | null, message: string, options?: { readonly cause?: unknown }) {
    super(message, options);
    this.field = field;
  }
}
