'use client';

import { useCallback, useEffect, useState } from 'react';

import { type Endpoint, fetchContent } from '../lib/api/content-api';

export type ContentState<Output> =
  | { readonly status: 'loading' }
  | { readonly status: 'failed' }
  | { readonly status: 'ready'; readonly data: Output };

export interface Content<Output> {
  readonly state: ContentState<Output>;
  readonly retry: () => void;
}

const LOADING = { status: 'loading' } as const;

/** Loads one endpoint after the page is shown, and again when asked to. */
export function useContent<Output>({ path }: Endpoint<Output>): Content<Output> {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<ContentState<Output>>(LOADING);

  useEffect(() => {
    let isCurrent = true;
    const settle = (next: ContentState<Output>) => {
      if (isCurrent) {
        setState(next);
      }
    };

    settle(LOADING);
    fetchContent<Output>({ path }).then(
      (data) => settle({ status: 'ready', data }),
      (cause: unknown) => {
        console.error('A section could not load its content.', cause);
        settle({ status: 'failed' });
      },
    );

    return () => {
      isCurrent = false;
    };
  }, [attempt, path]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);

  return { state, retry };
}
