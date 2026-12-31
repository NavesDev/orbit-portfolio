'use client';

import type { ListSocialLinksOutput } from '@portfolio/core';
import { createContext, type ReactNode, use } from 'react';

import type { SiteContent } from '../../content/types';
import { type Content, useContent } from '../../hooks/use-content';
import { socialLinks } from '../../lib/api/content-api';
import { ContentView } from '../ui/content-view';
import { Skeleton } from '../ui/skeleton';
import { ClosingAction } from './closing-action';
import { SocialLinks } from './social-links';
import styles from './social-links.module.css';

const LinksContext = createContext<Content<ListSocialLinksOutput> | null>(null);

const PLACEHOLDERS = ['first', 'second', 'third'] as const;

/** One request for the two places that use it: the closing button and the footer. */
export function ContactLinksProvider({ children }: { readonly children: ReactNode }) {
  return <LinksContext value={useContent(socialLinks())}>{children}</LinksContext>;
}

function useContactLinks(): Content<ListSocialLinksOutput> {
  const links = use(LinksContext);

  if (links === null) {
    throw new Error('Contact links are read inside a ContactLinksProvider.');
  }

  return links;
}

/**
 * The closing button. Its row stays the same height in every state, and it
 * leaves a failure to the footer below, whose "try again" brings both back.
 */
export function LiveClosingAction({ label }: { readonly label: string }) {
  const { state } = useContactLinks();

  if (state.status === 'loading') {
    return <Skeleton isLoading width="170px" height="46px" />;
  }

  return state.status === 'ready' ? <ClosingAction label={label} links={state.data.links} /> : null;
}

export function LiveSocialLinks({
  label,
  loading,
}: {
  readonly label: string;
  readonly loading: SiteContent['loading'];
}) {
  return (
    <footer className={styles.footer}>
      <ContentView
        content={useContactLinks()}
        copy={loading}
        message={loading.messages.links}
        skeleton={
          <div className={styles.list}>
            {PLACEHOLDERS.map((key) => (
              <Skeleton key={key} isLoading width="34px" height="34px" />
            ))}
          </div>
        }
      >
        {({ links }) => (links.length === 0 ? null : <SocialLinks links={links} label={label} />)}
      </ContentView>
    </footer>
  );
}
