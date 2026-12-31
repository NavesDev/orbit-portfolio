import { verifyOAuthQueryParams } from '@better-auth/oauth-provider';
import { APIError } from 'better-auth/api';

import type { ConfiguredAuth } from './auth';
import * as SCOPE_CONSTANTS from './constants/scopes';

type ShownScope = SCOPE_CONSTANTS.ContentScope | typeof SCOPE_CONSTANTS.OFFLINE_ACCESS;

export interface ConsentRequest {
  readonly clientName: string;
  readonly returnHost: string;
  /** Any program on the computer can claim to be a client that returns there. */
  readonly isLoopback: boolean;
  readonly scopes: readonly ShownScope[];
}

const LOOPBACK_HOSTS: readonly string[] = ['localhost', '127.0.0.1', '[::1]'];
const SHOWN_SCOPES: readonly ShownScope[] = [
  ...SCOPE_CONSTANTS.CONTENT_SCOPES,
  SCOPE_CONSTANTS.OFFLINE_ACCESS,
];

/**
 * What the consent page shows, or `null` when the request cannot be trusted.
 *
 * The query is checked before any of it is shown: a forged one could name a
 * trusted app and return somewhere else.
 */
export async function readConsentRequest(
  { auth, config }: ConfiguredAuth,
  query: string,
  headers: Headers,
): Promise<ConsentRequest | null> {
  if (!(await verifyOAuthQueryParams(query, config.secret))) {
    return null;
  }

  const params = new URLSearchParams(query);
  const clientId = params.get('client_id') ?? '';
  const redirect = params.get('redirect_uri') ?? '';

  if (!URL.canParse(redirect)) {
    return null;
  }

  try {
    const client = await auth.api.getOAuthClientPublic({
      query: { client_id: clientId },
      headers,
    });
    const { host, hostname } = new URL(redirect);
    const requested = new Set((params.get('scope') ?? '').split(' '));

    return {
      clientName: client.client_name ?? clientId,
      returnHost: host,
      isLoopback: LOOPBACK_HOSTS.includes(hostname),
      scopes: SHOWN_SCOPES.filter((scope) => requested.has(scope)),
    };
  } catch (error) {
    // No session, or no such client.
    if (error instanceof APIError) {
      return null;
    }

    throw error;
  }
}
