import { oauthProviderAuthServerMetadata } from '@better-auth/oauth-provider';

import { getAuth } from '../../../../lib/auth/auth';
import { notConfigured } from '../../../../lib/auth/authorize';
import { toErrorResponse } from '../../../../lib/http/respond';

/** Where a client learns how to sign in (RFC 8414). */
export async function GET(request: Request): Promise<Response> {
  const configured = getAuth();

  return configured === null
    ? toErrorResponse(notConfigured())
    : oauthProviderAuthServerMetadata(configured.auth)(request);
}
