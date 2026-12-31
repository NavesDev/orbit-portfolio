import type { Locale, SocialLinkView } from '@portfolio/core';
import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { getContent } from '../../content/index';
import { stubApi } from '../../lib/api/__tests__/stub-api';
import { ClosingSection } from './closing-section';
import { ContactLinksProvider, LiveSocialLinks } from './contact-links';

function view(platform: string, url: string): SocialLinkView {
  return { platform, url, iconSvg: '<svg viewBox="0 0 24 24"><path d="M0 0"/></svg>' };
}

const LINKS = [
  view('github', 'https://github.com/NavesDev'),
  view('email', 'mailto:someone@example.com'),
];

function renderIn(locale: Locale, links: readonly SocialLinkView[] | null = LINKS) {
  const { closing, loading } = getContent(locale);
  const fetch = stubApi({ '/api/v1/social-links': links === null ? null : { links } });

  render(
    <ContactLinksProvider>
      <ClosingSection content={closing} />
      <LiveSocialLinks label={closing.linksLabel} loading={loading} />
    </ContactLinksProvider>,
  );

  return { fetch, closing, loading };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('the closing section and footer', () => {
  it.each(['pt-BR', 'en-US'] as const)('render in %s from one request', async (locale) => {
    const { fetch, closing } = renderIn(locale);
    const { lead, emphasis, trail } = closing.headline;

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      `${lead}${emphasis}${trail}`,
    );
    expect(await screen.findByRole('link', { name: closing.action })).toHaveAttribute(
      'href',
      'mailto:someone@example.com',
    );
    expect(screen.getByRole('list', { name: closing.linksLabel })).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  /* The rule FR-09 states for a project without a repository, applied here. */
  it('omit the call to action rather than render a dead control', async () => {
    const { closing } = renderIn('pt-BR', [view('github', 'https://github.com/NavesDev')]);

    expect(await screen.findByRole('link', { name: 'github' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: closing.action })).not.toBeInTheDocument();
  });

  it('keep the footer, without an empty list, when nothing is published', async () => {
    const { closing } = renderIn('pt-BR', []);

    await waitFor(() => expect(screen.getByRole('status')).toBeEmptyDOMElement());

    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: closing.linksLabel })).not.toBeInTheDocument();
  });

  it('report a failure once, for both', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { closing, loading } = renderIn('pt-BR', null);

    expect(await screen.findAllByRole('button', { name: loading.retry })).toHaveLength(1);
    expect(screen.queryByRole('link', { name: closing.action })).not.toBeInTheDocument();
  });
});
