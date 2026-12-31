import { oauthProviderClient } from '@better-auth/oauth-provider/client';
import { createAuthClient } from 'better-auth/react';

/**
 * The browser side of the two sign-in pages. The plugin sends the signed query
 * of the current page along, which is how the server resumes the connection
 * that brought the author here.
 */
export const authClient = createAuthClient({ plugins: [oauthProviderClient()] });
