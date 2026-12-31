import { getPool } from '@portfolio/db';

import { type AuthConfig, readAuthConfig } from './config';
import { type Auth, createAuth } from './create-auth';

export interface ConfiguredAuth {
  readonly auth: Auth;
  readonly config: AuthConfig;
}

let configured: ConfiguredAuth | null | undefined;

/** The OAuth server, built on first use, or `null` when it is not configured. */
export function getAuth(): ConfiguredAuth | null {
  if (configured === undefined) {
    const config = readAuthConfig();
    configured = config === null ? null : { config, auth: createAuth(config, getPool()) };
  }

  return configured;
}
