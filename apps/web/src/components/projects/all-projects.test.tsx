import { render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { getContent } from '../../content/index';
import { stubApi } from '../../lib/api/__tests__/stub-api';
import { AllProjects } from './all-projects';

const { projects: content, loading } = getContent('pt-BR');

const project = (slug: string, title: string) => ({
  slug,
  title,
  summary: null,
  category: null,
  tags: [],
  progressPercent: null,
  visualSvg: null,
  imageUrls: [],
  repoUrl: null,
});

const renderList = () =>
  render(<AllProjects content={content} loading={loading} locale="pt-BR" />);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('AllProjects', () => {
  it('links to every published project, featured or not (FR-25)', async () => {
    const fetch = stubApi({
      '/api/v1/projects': { projects: [project('navi', 'Navi'), project('orbit', 'Orbit')] },
    });
    renderList();

    expect(await screen.findByRole('link', { name: 'Navi' })).toHaveAttribute(
      'href',
      '/pt-BR/projetos/navi',
    );
    expect(screen.getByRole('link', { name: 'Orbit' })).toBeInTheDocument();
    expect(fetch.mock.calls.map(([path]) => path)).toContain('/api/v1/projects?locale=pt-BR');
  });

  it('shows the logo of a skill in the tag of the same name (FR-06)', async () => {
    stubApi({
      '/api/v1/projects': { projects: [{ ...project('navi', 'Navi'), tags: ['React', 'Expo'] }] },
      '/api/v1/skills': { skills: [{ name: 'React', imageUrl: '/skills/react.png' }] },
    });
    renderList();

    const tag = await screen.findByText('React');

    await waitFor(() =>
      expect(within(tag).getByRole('presentation')).toHaveAttribute('src', '/skills/react.png'),
    );
    expect(within(screen.getByText('Expo')).queryByRole('presentation')).toBeNull();
  });

  it('shows the projects when the skills do not load', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    stubApi({
      '/api/v1/projects': { projects: [{ ...project('navi', 'Navi'), tags: ['React'] }] },
      '/api/v1/skills': null,
    });
    renderList();

    expect(await screen.findByText('React')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: loading.retry })).not.toBeInTheDocument();
  });

  it('says so when nothing is published', async () => {
    stubApi({ '/api/v1/projects': { projects: [] } });
    renderList();

    expect(await screen.findByText(content.allEmpty)).toBeInTheDocument();
  });

  it('offers to try again when the list does not load', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    stubApi({ '/api/v1/projects': null });
    renderList();

    expect(await screen.findByRole('button', { name: loading.retry })).toBeInTheDocument();
  });
});
