/** A refusal the HTTP layer decides on its own, before any use case runs. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly field: string | null = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function badRequest(field: string | null, message: string): ApiError {
  return new ApiError(400, 'bad_request', message, field);
}

export function notFound(message: string): ApiError {
  return new ApiError(404, 'not_found', message);
}
