import type { GetTimelineOutput } from '@portfolio/core';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ptBR } from '../../content/pt-BR/index';
import { stubApi } from '../../lib/api/__tests__/stub-api';
import { TimelineSection } from './timeline-section';

const initial: GetTimelineOutput = {
  entries: [
    {
      id: 'entry-1',
      kind: 'academic',
      title: 'Análise e Desenvolvimento de Sistemas',
      organization: 'Universidade Paulista (UNIP)',
      description: null,
      credentialUrl: null,
      startedOn: '2025-02-01',
      endedOn: null,
      isOngoing: true,
      skills: [],
    },
  ],
  total: 1,
};

function renderSection() {
  render(<TimelineSection content={ptBR.timeline} loading={ptBR.loading} locale="pt-BR" />);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('TimelineSection', () => {
  it('names its landmark with the heading before anything has loaded', () => {
    stubApi({});
    renderSection();

    expect(
      screen.getByRole('region', { name: 'Formação e experiência, na mesma linha do tempo.' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Trajetória')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Carregando trajetória');
  });

  it('renders the first page of entries from the API', async () => {
    stubApi({ '/api/v1/timeline?locale=pt-BR&limit=4&offset=0': initial });
    renderSection();

    expect(
      await screen.findByRole('heading', { name: 'Análise e Desenvolvimento de Sistemas' }),
    ).toBeInTheDocument();
  });

  it('says so when nothing is published', async () => {
    stubApi({ '/api/v1/timeline': { entries: [], total: 0 } });
    renderSection();

    expect(await screen.findByText(ptBR.timeline.empty)).toBeInTheDocument();
  });
});
