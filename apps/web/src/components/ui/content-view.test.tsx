import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getContent } from '../../content/index';
import { useContent } from '../../hooks/use-content';
import { stubApi } from '../../lib/api/__tests__/stub-api';
import { socialLinks } from '../../lib/api/content-api';
import { ContentView } from './content-view';

const copy = getContent('en-US').loading;

function Section() {
  return (
    <ContentView
      content={useContent(socialLinks())}
      copy={copy}
      message="Loading contacts"
      skeleton={<span data-testid="skeleton" />}
    >
      {({ links }) => <p>{links.length} links</p>}
    </ContentView>
  );
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ContentView', () => {
  it('says once that it is loading, and hides the placeholder from a screen reader', () => {
    stubApi({});
    render(<Section />);

    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveTextContent('Loading contacts');
    expect(screen.getByTestId('skeleton').closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('replaces the placeholder with the content', async () => {
    stubApi({ '/api/v1/social-links': { links: [] } });
    render(<Section />);

    expect(await screen.findByText('0 links')).toBeInTheDocument();
    expect(screen.queryByTestId('skeleton')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('offers to try again when it fails, and recovers without losing focus', async () => {
    stubApi({ '/api/v1/social-links': null });
    render(<Section />);

    expect(await screen.findByRole('alert')).toHaveTextContent(copy.failed);

    stubApi({ '/api/v1/social-links': { links: [] } });
    await userEvent.click(screen.getByRole('button', { name: copy.retry }));

    expect(await screen.findByText('0 links')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(document.body).not.toHaveFocus();
  });
});
