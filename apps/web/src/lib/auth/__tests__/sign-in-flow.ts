import { type MemoryDB, memoryAdapter } from 'better-auth/adapters/memory';
import { vi } from 'vitest';

import type { AuthConfig } from '../config';
import { createAuth } from '../create-auth';

export const CONFIG: AuthConfig = {
  siteUrl: 'http://localhost:3000',
  secret: 'only-for-tests-0123456789-abcdefghijklmnop',
  githubClientId: 'client',
  githubClientSecret: 'secret',
  authorGithubId: '42',
};

const CLIENT_ID = 'test-client';
const REDIRECT_URI = 'http://127.0.0.1:8765/callback';
const VERIFIER = 'v'.repeat(64);

const TABLES = [
  'auth_users',
  'auth_sessions',
  'auth_accounts',
  'auth_verifications',
  'auth_jwks',
  'auth_oauth_clients',
  'auth_oauth_resources',
  'auth_oauth_client_resources',
  'auth_oauth_refresh_tokens',
  'auth_oauth_access_tokens',
  'auth_oauth_consents',
  'auth_oauth_client_assertions',
];

/** The real OAuth server over an in-memory store, with one known client. */
export function testAuth() {
  const db: MemoryDB = Object.fromEntries(TABLES.map((table) => [table, []]));

  db.auth_oauth_clients?.push({
    id: 'client-row',
    clientId: CLIENT_ID,
    name: 'Test client',
    redirectUris: [REDIRECT_URI],
    tokenEndpointAuthMethod: 'none',
    applicationType: 'native',
    grantTypes: ['authorization_code', 'refresh_token'],
    responseTypes: ['code'],
    requirePKCE: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  db.auth_oauth_client_resources?.push({
    id: 'link-row',
    clientId: CLIENT_ID,
    resourceId: `${CONFIG.siteUrl}/api/mcp`,
    createdAt: new Date(),
  });

  return { auth: createAuth(CONFIG, memoryAdapter(db)), db };
}

/** GitHub, answering that `id` is who signed in. */
export function stubGithub(id: number): void {
  vi.stubGlobal('fetch', async (input: RequestInfo | URL) => {
    const url = input instanceof Request ? input.url : String(input);

    if (url.includes('/login/oauth/access_token')) {
      return Response.json({ access_token: 'gho', token_type: 'bearer', scope: 'user:email' });
    }

    if (url.endsWith('/user/emails')) {
      return Response.json([{ email: 'author@example.com', primary: true, verified: true }]);
    }

    if (url.endsWith('/user')) {
      return Response.json({ id, login: 'someone', name: 'Someone', email: null });
    }

    throw new Error(`Unexpected request to ${url}`);
  });
}

type Tokens = { readonly access_token: string; readonly refresh_token?: string };

/** Walks the browser and the client through the whole flow. */
export function browser(auth: ReturnType<typeof testAuth>['auth']) {
  const cookies = new Map<string, string>();

  const send = async (path: string, body?: object): Promise<Response> => {
    const response = await auth.handler(
      new Request(new URL(path, CONFIG.siteUrl), {
        method: body === undefined ? 'GET' : 'POST',
        headers: {
          accept: body === undefined ? 'text/html' : 'application/json',
          'content-type': 'application/json',
          origin: CONFIG.siteUrl,
          cookie: [...cookies].map(([name, value]) => `${name}=${value}`).join('; '),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      }),
    );

    for (const cookie of response.headers.getSetCookie()) {
      const [pair = ''] = cookie.split(';');
      const at = pair.indexOf('=');
      cookies.set(pair.slice(0, at), pair.slice(at + 1));
    }

    return response;
  };

  const requestToken = async (fields: Record<string, string>): Promise<Response> =>
    auth.handler(
      new Request(`${CONFIG.siteUrl}/api/auth/oauth2/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ client_id: CLIENT_ID, ...fields }),
      }),
    );

  return {
    cookieHeader: () =>
      new Headers({ cookie: [...cookies].map(([name, value]) => `${name}=${value}`).join('; ') }),

    /** Up to where GitHub sends the author back. Returns the page they land on. */
    async signIn(scope: string): Promise<URL> {
      const challenge = Buffer.from(
        await crypto.subtle.digest('SHA-256', new TextEncoder().encode(VERIFIER)),
      ).toString('base64url');
      const authorize = await send(
        `/api/auth/oauth2/authorize?${new URLSearchParams({
          client_id: CLIENT_ID,
          redirect_uri: REDIRECT_URI,
          response_type: 'code',
          scope,
          state: 'client-state',
          code_challenge: challenge,
          code_challenge_method: 'S256',
          resource: `${CONFIG.siteUrl}/api/mcp`,
        })}`,
      );
      const signInPage = new URL(authorize.headers.get('location') ?? '', CONFIG.siteUrl);
      const social = await send('/api/auth/sign-in/social', {
        provider: 'github',
        callbackURL: '/',
        errorCallbackURL: '/sign-in',
        oauth_query: signInPage.search.slice(1),
      });
      const { url } = (await social.json()) as { url: string };
      const state = new URL(url).searchParams.get('state') ?? '';
      const back = await send(`/api/auth/callback/github?code=gh&state=${state}`);

      return new URL(back.headers.get('location') ?? '', CONFIG.siteUrl);
    },

    /** Returns where the client is sent, with a code or an error. */
    async answer(consentPage: URL, accept: boolean): Promise<URL> {
      const response = await send('/api/auth/oauth2/consent', {
        accept,
        oauth_query: consentPage.search.slice(1),
      });

      return new URL(((await response.json()) as { url: string }).url);
    },

    exchange: (code: string) =>
      requestToken({
        grant_type: 'authorization_code',
        code,
        redirect_uri: REDIRECT_URI,
        code_verifier: VERIFIER,
        resource: `${CONFIG.siteUrl}/api/mcp`,
      }),

    refresh: (token: string) =>
      requestToken({ grant_type: 'refresh_token', refresh_token: token }),

    async connect(scope: string): Promise<Tokens> {
      const page = await this.signIn(scope);
      // Consent already given to this client goes straight back to it.
      const back = page.pathname === '/consent' ? await this.answer(page, true) : page;
      const response = await this.exchange(back.searchParams.get('code') ?? '');

      return (await response.json()) as Tokens;
    },
  };
}
