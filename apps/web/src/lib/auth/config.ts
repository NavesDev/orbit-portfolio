import * as AUTH_CONSTANTS from './constants/auth';

export interface AuthConfig {
  /** Origin of the site, without a trailing slash. Tokens are bound to it. */
  readonly siteUrl: string;
  readonly secret: string;
  readonly githubClientId: string;
  readonly githubClientSecret: string;
  /** Numeric GitHub id. A login can be renamed and then taken by someone else. */
  readonly authorGithubId: string;
}

type EnvironmentLike = Readonly<Record<string, string | undefined>>;

/**
 * Reads the sign-in settings, or returns `null` when any is missing or invalid.
 *
 * `null` denies every write and leaves public reads alone (NFR-15). It names
 * the variables in the log, never their values.
 */
export function readAuthConfig(env: EnvironmentLike = process.env): AuthConfig | null {
  const siteUrl = originOf(env.SITE_URL);
  const secret = env.BETTER_AUTH_SECRET ?? '';
  const githubClientId = env.GITHUB_OAUTH_CLIENT_ID?.trim() ?? '';
  const githubClientSecret = env.GITHUB_OAUTH_CLIENT_SECRET?.trim() ?? '';
  const authorGithubId = env.AUTHOR_GITHUB_ID?.trim() ?? '';

  const invalid = [
    siteUrl === null && 'SITE_URL',
    secret.length < AUTH_CONSTANTS.MIN_SECRET_LENGTH && 'BETTER_AUTH_SECRET',
    githubClientId === '' && 'GITHUB_OAUTH_CLIENT_ID',
    githubClientSecret === '' && 'GITHUB_OAUTH_CLIENT_SECRET',
    !/^\d+$/.test(authorGithubId) && 'AUTHOR_GITHUB_ID',
  ].filter((name) => name !== false);

  if (siteUrl === null || invalid.length > 0) {
    console.warn(`Writing content is disabled. Missing or invalid: ${invalid.join(', ')}.`);

    return null;
  }

  return { siteUrl, secret, githubClientId, githubClientSecret, authorGithubId };
}

function originOf(value: string | undefined): string | null {
  if (value === undefined || !URL.canParse(value)) {
    return null;
  }

  const { protocol, origin } = new URL(value);

  return protocol === 'https:' || protocol === 'http:' ? origin : null;
}
