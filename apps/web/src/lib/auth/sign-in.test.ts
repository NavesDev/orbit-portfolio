// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { browser, CONFIG, stubGithub, testAuth } from './__tests__/sign-in-flow';
import { readAuthConfig } from './config';
import { readConsentRequest } from './consent-request';

const ALL = 'offline_access content:read content:write content:delete';

let server: ReturnType<typeof testAuth>;

beforeEach(() => {
  server = testAuth();
  stubGithub(42);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('signing in', () => {
  it('asks the author for consent, then issues a token that lives 15 minutes (NFR-16)', async () => {
    const author = browser(server.auth);
    const page = await author.signIn(ALL);

    expect(page.pathname).toBe('/consent');

    const back = await author.answer(page, true);
    const response = await author.exchange(back.searchParams.get('code') ?? '');

    expect(await response.json()).toMatchObject({ expires_in: 900, scope: ALL });
  });

  it('denies any other GitHub account and stores nothing about it', async () => {
    stubGithub(7);

    const page = await browser(server.auth).signIn(ALL);

    expect(page.pathname).toBe('/sign-in');
    expect(page.searchParams.get('error')).toBe('not_the_author');
    expect(server.db.auth_users).toEqual([]);
    expect(server.db.auth_sessions).toEqual([]);
  });

  it('issues no code when the author denies', async () => {
    const author = browser(server.auth);
    const back = await author.answer(await author.signIn(ALL), false);

    expect(back.searchParams.get('error')).toBe('access_denied');
    expect(back.searchParams.has('code')).toBe(false);
  });

  it('stops refreshing once access is revoked in the database', async () => {
    const author = browser(server.auth);
    const { refresh_token: token = '' } = await author.connect(ALL);

    for (const row of server.db.auth_oauth_refresh_tokens ?? []) {
      row.revoked = new Date();
    }

    const response = await author.refresh(token);

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: 'invalid_grant' });
  });

  it('has no client registration endpoint', async () => {
    const response = await server.auth.handler(
      new Request(`${CONFIG.siteUrl}/api/auth/oauth2/register`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ redirect_uris: ['https://evil.example/callback'] }),
      }),
    );

    expect(response.ok).toBe(false);
    expect(server.db.auth_oauth_clients).toHaveLength(1);
  });
});

describe('the consent request', () => {
  const configured = () => ({ auth: server.auth, config: CONFIG });

  it('names the client, where it returns and what it asks for', async () => {
    const author = browser(server.auth);
    const page = await author.signIn('content:read content:write');

    expect(
      await readConsentRequest(configured(), page.search.slice(1), author.cookieHeader()),
    ).toEqual({
      clientName: 'Test client',
      returnHost: '127.0.0.1:8765',
      isLoopback: true,
      scopes: ['content:read', 'content:write'],
    });
  });

  it('shows nothing from a query this server did not sign', async () => {
    const author = browser(server.auth);
    const page = await author.signIn(ALL);
    page.searchParams.set('redirect_uri', 'https://evil.example/');

    expect(
      await readConsentRequest(configured(), page.search.slice(1), author.cookieHeader()),
    ).toBeNull();
  });
});

describe('the sign-in settings', () => {
  const env = {
    SITE_URL: 'https://example.com/',
    BETTER_AUTH_SECRET: 'x'.repeat(32),
    GITHUB_OAUTH_CLIENT_ID: 'id',
    GITHUB_OAUTH_CLIENT_SECRET: 'secret',
    AUTHOR_GITHUB_ID: '42',
  };

  it('are read when all are present', () => {
    expect(readAuthConfig(env)?.siteUrl).toBe('https://example.com');
  });

  it.each(Object.keys(env))('disable writing when %s is missing (NFR-15)', (name) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    expect(readAuthConfig({ ...env, [name]: undefined })).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(name));
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining('x'.repeat(32)));
  });
});
