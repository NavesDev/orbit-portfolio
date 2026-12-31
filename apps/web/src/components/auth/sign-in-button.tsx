'use client';

import { useState } from 'react';

import type { SiteContent } from '../../content/types';
import { authClient } from '../../lib/auth/auth-client';
import * as AUTH_CONSTANTS from '../../lib/auth/constants/auth';
import { GithubIcon } from '../ui/github-icon';
import styles from './auth-page.module.css';

export function SignInButton({ content }: { readonly content: SiteContent['auth'] }) {
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');

  const signIn = async () => {
    setState('busy');

    try {
      const { error } = await authClient.signIn.social({
        provider: AUTH_CONSTANTS.GITHUB_PROVIDER,
        callbackURL: '/',
        errorCallbackURL: AUTH_CONSTANTS.SIGN_IN_PATH,
      });

      if (error !== null) {
        setState('failed');
      }
    } catch (cause) {
      // The client reports a refusal, but throws when there is no connection.
      console.error('Signing in could not reach the server.', cause);
      setState('failed');
    }
  };

  return (
    <>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primary}
          disabled={state === 'busy'}
          onClick={() => void signIn()}
        >
          <GithubIcon className={styles.icon} />
          {content.signInAction}
        </button>
      </div>
      <p className={styles.error} role="alert">
        {state === 'failed' ? content.failed : null}
      </p>
    </>
  );
}
