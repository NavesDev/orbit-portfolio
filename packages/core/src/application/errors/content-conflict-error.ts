import { ApplicationError } from './application-error.ts';

/**
 * A valid request that the current content does not allow: a slug already
 * taken, a skill still in use, a confirmation that names something else.
 */
export class ContentConflictError extends ApplicationError {
  readonly field: string | null;

  constructor(field: string | null, message: string, options?: { readonly cause?: unknown }) {
    super(message, options);
    this.field = field;
  }
}
