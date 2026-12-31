import { ContentConflictError, InvalidContentError } from '@portfolio/core';

import * as PG_ERROR_CONSTANTS from '../constants/pg-errors.ts';

interface PgError {
  readonly code: string;
  readonly constraint?: string;
}

/**
 * Turns what the database rejected into an error the application knows.
 *
 * `onMissingReference` is what a foreign key failure means for the statement
 * being run: an unknown skill when saving, a skill in use when deleting.
 * Anything unrecognised, a lost connection for one, is returned unchanged.
 */
export function translatePgError(error: unknown, onMissingReference: () => Error): unknown {
  if (!isPgError(error)) {
    return error;
  }

  if (error.code === PG_ERROR_CONSTANTS.UNIQUE_VIOLATION) {
    const field = PG_ERROR_CONSTANTS.FIELD_BY_UNIQUE_INDEX[error.constraint ?? ''] ?? null;

    return new ContentConflictError(field, `That ${field ?? 'value'} is already taken.`, {
      cause: error,
    });
  }

  if (error.code === PG_ERROR_CONSTANTS.FOREIGN_KEY_VIOLATION) {
    return onMissingReference();
  }

  if (
    error.code === PG_ERROR_CONSTANTS.CHECK_VIOLATION ||
    error.code === PG_ERROR_CONSTANTS.NOT_NULL_VIOLATION ||
    error.code.startsWith(PG_ERROR_CONSTANTS.DATA_EXCEPTION_CLASS)
  ) {
    return new InvalidContentError(null, 'The database cannot store one of these values.', {
      cause: error,
    });
  }

  return error;
}

function isPgError(error: unknown): error is PgError {
  return error instanceof Error && 'code' in error && typeof error.code === 'string';
}
