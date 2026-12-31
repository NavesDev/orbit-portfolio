import { requireMcpAuth } from '@better-auth/mcp';

import { ApiError } from '../http/api-error';
import * as HEADER_CONSTANTS from '../http/headers';
import { respond, toErrorResponse } from '../http/respond';
import { getAuth } from './auth';
import * as SCOPE_CONSTANTS from './constants/scopes';
import { resourceOf } from './create-auth';

const notConfigured = () =>
  new ApiError(503, 'writes_disabled', 'Writing is not configured on this server.');

/**
 * The one token check, shared by the admin API and the MCP endpoint.
 *
 * It verifies signature, issuer, audience, expiry and scope, and answers 401 or
 * 403 with the challenge a client needs to sign in. `handle` runs only after
 * every check passes, and receives the scopes that were granted.
 */
export async function withScope(
  request: Request,
  scope: SCOPE_CONSTANTS.ContentScope,
  handle: (granted: ReadonlySet<string>) => Promise<Response>,
): Promise<Response> {
  const configured = getAuth();

  if (configured === null) {
    return toErrorResponse(notConfigured());
  }

  const guarded = requireMcpAuth(
    configured.auth,
    (_request, claims) =>
      handle(new Set(typeof claims.scope === 'string' ? claims.scope.split(' ') : [])),
    {
      resource: resourceOf(configured.config),
      requiredScopes: [scope],
      challengeScopes: SCOPE_CONSTANTS.CONTENT_SCOPES,
    },
  );

  return guarded(request);
}

/** An admin endpoint: a scope, then a handler whose result is never cached. */
export async function respondAdmin(
  request: Request,
  scope: SCOPE_CONSTANTS.ContentScope,
  handle: () => Promise<unknown>,
  status?: number,
): Promise<Response> {
  let isAllowed = false;

  try {
    const response = await withScope(request, scope, () => {
      isAllowed = true;

      return respond(HEADER_CONSTANTS.CACHE_CONTROL_NO_STORE, handle, status);
    });

    return isAllowed ? response : withErrorBody(response);
  } catch (error) {
    return toErrorResponse(error);
  }
}

/** Gives a refusal this API's error shape and keeps its challenge header. */
function withErrorBody(response: Response): Response {
  if (response.status !== 401 && response.status !== 403) {
    return response;
  }

  const refusal = toErrorResponse(
    response.status === 401
      ? new ApiError(401, 'unauthorized', 'A valid access token is required.')
      : new ApiError(403, 'forbidden', 'This access token does not have the required scope.'),
  );
  const challenge = response.headers.get(HEADER_CONSTANTS.WWW_AUTHENTICATE_HEADER);

  if (challenge !== null) {
    refusal.headers.set(HEADER_CONSTANTS.WWW_AUTHENTICATE_HEADER, challenge);
  }

  return refusal;
}

export { notConfigured };
