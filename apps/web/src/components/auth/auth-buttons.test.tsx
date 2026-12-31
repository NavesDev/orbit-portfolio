import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { getContent } from '../../content/index';
import { ConsentForm } from './consent-form';
import { SignInButton } from './sign-in-button';

const content = getContent('en-US').auth;

/* What the client does when the request never reaches the server. */
vi.mock('../../lib/auth/auth-client', () => {
  const unreachable = () => Promise.reject(new TypeError('Failed to fetch'));

  return {
    authClient: { signIn: { social: unreachable }, oauth2: { consent: unreachable } },
  };
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('without a connection', () => {
  it.each([
    ['signing in', <SignInButton key="sign-in" content={content} />, content.signInAction],
    ['allowing', <ConsentForm key="consent" content={content} />, content.allow],
  ])('%s says it failed and can be tried again', async (_name, element, label) => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    render(element);
    fireEvent.click(screen.getByRole('button', { name: label }));

    expect(await screen.findByText(content.failed)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: label })).toBeEnabled();
  });
});
