'use client';

import { useState } from 'react';

import type { SiteContent } from '../../content/types';
import { authClient } from '../../lib/auth/auth-client';
import styles from './auth-page.module.css';

/** Allow or deny. Both answers go back to the client that asked. */
export function ConsentForm({ content }: { readonly content: SiteContent['auth'] }) {
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');

  const answer = async (accept: boolean) => {
    setState('busy');

    try {
      const { data, error } = await authClient.oauth2.consent({ accept });

      if (error !== null) {
        setState('failed');
        return;
      }

      window.location.assign(data.url);
    } catch (cause) {
      // The client reports a refusal, but throws when there is no connection.
      console.error('The answer could not reach the server.', cause);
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
          onClick={() => void answer(true)}
        >
          {content.allow}
        </button>
        <button
          type="button"
          className={styles.secondary}
          disabled={state === 'busy'}
          onClick={() => void answer(false)}
        >
          {content.deny}
        </button>
      </div>
      <p className={styles.error} role="alert">
        {state === 'failed' ? content.failed : null}
      </p>
    </>
  );
}
