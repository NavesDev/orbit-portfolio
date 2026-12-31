import type { ListFeaturedProjectsOutput } from '@portfolio/core';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { getContent } from '../../content/index';
import { stubApi } from '../../lib/api/__tests__/stub-api';
import { ProjectsSection } from './projects-section';

const RESULT: ListFeaturedProjectsOutput = {
  projects: [
    {
      slug: 'first',
      title: 'First Project',
      summary: 'The first project’s opening line.',
      category: 'Category A',
      tags: ['Next.js'],
      progressPercent: 50,
      visualSvg: null,
      imageUrl: null,
      hoverImageUrl: null,
      repoUrl: null,
    },
    {
      slug: 'second',
      title: 'Second Project',
      summary: null,
      category: 'Category B',
      tags: [],
      progressPercent: null,
      visualSvg: null,
      imageUrl: null,
      hoverImageUrl: null,
      repoUrl: null,
    },
  ],
};

function renderIn(locale: 'en-US' | 'pt-BR') {
  const { projects, loading } = getContent(locale);

  render(<ProjectsSection content={projects} loading={loading} locale={locale} />);

  return { projects, loading };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ProjectsSection', () => {
  it('asks the API for the visitor language and numbers the cards by position (U-6)', async () => {
    const fetch = stubApi({ '/api/v1/projects?locale=en-US&featured=true': RESULT });
    renderIn('en-US');

    expect(await screen.findByText('01 — Category A')).toBeInTheDocument();
    expect(screen.getByText('02 — Category B')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('shows its heading and the link to all projects before anything has loaded', () => {
    stubApi({});
    const { projects, loading } = renderIn('pt-BR');

    expect(screen.getByRole('heading', { name: projects.heading })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(loading.messages.projects);
    expect(screen.getByRole('link', { name: projects.viewAll })).toHaveAttribute(
      'href',
      '/pt-BR/projetos',
    );
  });

  it('says so when there are no featured projects', async () => {
    stubApi({ '/api/v1/projects': { projects: [] } });
    const { projects } = renderIn('en-US');

    expect(await screen.findByText(projects.empty)).toBeInTheDocument();
  });
});
