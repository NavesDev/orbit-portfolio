import { ContentConflictError, ContentNotFoundError, InvalidContentError } from '@portfolio/core';

import { ApiError, notFound } from './api-error';
import * as HEADER_CONSTANTS from './headers';

export interface ErrorBody {
  readonly error: { readonly code: string; readonly message: string; readonly field: string | null };
}

/** What an application error means to an HTTP caller. `null` when it is not one of ours. */
export function toApiError(error: unknown): ApiError | null {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof ContentNotFoundError) {
    return notFound(error.message);
  }

  if (error instanceof ContentConflictError) {
    return new ApiError(409, 'conflict', error.message, error.field);
  }

  if (error instanceof InvalidContentError) {
    return new ApiError(422, 'invalid_content', error.message, error.field);
  }

  return null;
}

/**
 * Runs a handler and serializes what it returns or throws.
 *
 * An unexpected error is logged and answered with a fixed message: its own text
 * may name a host or a query, and the caller can do nothing with either.
 */
export async function respond(
  cacheControl: string,
  handle: () => Promise<unknown>,
  status = 200,
): Promise<Response> {
  try {
    const body = await handle();

    return Response.json(body, {
      status,
      headers: { [HEADER_CONSTANTS.CACHE_CONTROL_HEADER]: cacheControl },
    });
  } catch (cause) {
    const known = toApiError(cause);

    if (known === null) {
      console.error('An API request failed.', cause);
    }

    const { status: code, ...error } = known ?? {
      status: 500,
      code: 'internal_error',
      message: 'Something went wrong on the server.',
      field: null,
    };

    return Response.json(
      { error: { code: error.code, message: error.message, field: error.field } } satisfies ErrorBody,
      {
        status: code,
        headers: {
          [HEADER_CONSTANTS.CACHE_CONTROL_HEADER]: HEADER_CONSTANTS.CACHE_CONTROL_NO_STORE,
        },
      },
    );
  }
}

/** A public read: no credential, revalidated on every request. */
export function respondPublic(handle: () => Promise<unknown>): Promise<Response> {
  return respond(HEADER_CONSTANTS.CACHE_CONTROL_REVALIDATE, handle);
}
