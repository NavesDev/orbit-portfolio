import { cimd } from '@better-auth/cimd';
import { fetchClientMetadataResource } from '@better-auth/cimd/node';
import { mcp } from '@better-auth/mcp';
import { betterAuth, type BetterAuthOptions } from 'better-auth';
import { jwt } from 'better-auth/plugins';

import type { AuthConfig } from './config';
import * as AUTH_CONSTANTS from './constants/auth';
import * as SCOPE_CONSTANTS from './constants/scopes';

/**
 * The OAuth server that lets the author's clients write.
 *
 * GitHub proves who is signing in; this server issues the token. Clients
 * identify themselves by a metadata document, so nothing is registered and no
 * key is copied anywhere.
 */
export function createAuth(
  config: AuthConfig,
  database: NonNullable<BetterAuthOptions['database']>,
) {
  return betterAuth({
    baseURL: config.siteUrl,
    basePath: AUTH_CONSTANTS.AUTH_BASE_PATH,
    secret: config.secret,
    database,
    telemetry: { enabled: false },
    // The session endpoint for tokens. Only the OAuth flow may issue one here.
    disabledPaths: ['/token'],
    onAPIError: { errorURL: `${config.siteUrl}${AUTH_CONSTANTS.SIGN_IN_PATH}` },
    socialProviders: {
      github: { clientId: config.githubClientId, clientSecret: config.githubClientSecret },
    },
    user: {
      modelName: 'auth_users',
      /** Runs on every sign-in, before a user or a session exists. */
      validateUserInfo: ({ source }) => {
        const isAuthor =
          source.oauth?.providerId === AUTH_CONSTANTS.GITHUB_PROVIDER &&
          String(source.oauth.profile?.id) === config.authorGithubId;

        return isAuthor ? undefined : { error: AUTH_CONSTANTS.NOT_THE_AUTHOR };
      },
    },
    session: { modelName: 'auth_sessions' },
    account: {
      modelName: 'auth_accounts',
      encryptOAuthTokens: true,
      accountLinking: { enabled: false },
    },
    verification: { modelName: 'auth_verifications', storeInDatabase: true },
    plugins: [
      jwt({ disableSettingJwtHeader: true, schema: { jwks: { modelName: 'auth_jwks' } } }),
      mcp({
        loginPage: AUTH_CONSTANTS.SIGN_IN_PATH,
        consentPage: AUTH_CONSTANTS.CONSENT_PATH,
        resource: resourceOf(config),
        scopes: [SCOPE_CONSTANTS.OFFLINE_ACCESS, ...SCOPE_CONSTANTS.CONTENT_SCOPES],
        accessTokenExpiresIn: AUTH_CONSTANTS.ACCESS_TOKEN_SECONDS,
        schema: {
          oauthClient: { modelName: 'auth_oauth_clients' },
          oauthResource: { modelName: 'auth_oauth_resources' },
          oauthClientResource: { modelName: 'auth_oauth_client_resources' },
          oauthRefreshToken: { modelName: 'auth_oauth_refresh_tokens' },
          oauthAccessToken: { modelName: 'auth_oauth_access_tokens' },
          oauthConsent: { modelName: 'auth_oauth_consents' },
          oauthClientAssertion: { modelName: 'auth_oauth_client_assertions' },
        },
      }),
      cimd({ fetchClientMetadataResource, metadataProfile: 'mcp-2026-07-28' }),
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;

/** What a token is for. The admin API accepts the same token as the MCP endpoint. */
export function resourceOf(config: AuthConfig): string {
  return `${config.siteUrl}${AUTH_CONSTANTS.MCP_PATH}`;
}
