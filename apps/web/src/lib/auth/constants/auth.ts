export const AUTH_BASE_PATH = '/api/auth';
export const MCP_PATH = '/api/mcp';
export const SIGN_IN_PATH = '/sign-in';
export const CONSENT_PATH = '/consent';

/** NFR-16. A signed token cannot be recalled, so this is how long a revoked one still works. */
export const ACCESS_TOKEN_SECONDS = 15 * 60;

export const MIN_SECRET_LENGTH = 32;

export const GITHUB_PROVIDER = 'github';

/** Shown to an account that is not the author's. */
export const NOT_THE_AUTHOR = 'not_the_author';
