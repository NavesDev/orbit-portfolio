import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { getContent } from '../../content/index';
import { ProjectVisual } from './project-visual';

const DRAWING = '<svg data-testid="drawing"></svg>';

function renderVisual(project: { imageUrls: readonly string[]; visualSvg: string | null }) {
  return render(
    <ProjectVisual
      project={{ title: 'Navi', ...project }}
      content={getContent('pt-BR').projects}
      className="visual"
    />,
  );
}

describe('ProjectVisual', () => {
  it('shows the screenshot, named in the visitor language, instead of the drawing', () => {
    renderVisual({ imageUrls: ['/projects/navi.webp'], visualSvg: DRAWING });

    expect(screen.getByRole('img', { name: 'Captura de tela: Navi' })).toHaveAttribute(
      'src',
      '/projects/navi.webp',
    );
    expect(screen.queryByTestId('drawing')).not.toBeInTheDocument();
  });

  it('lays the second screenshot over the first without naming it twice', () => {
    const { container } = renderVisual({
      imageUrls: ['/projects/navi.webp', '/projects/navi-2.webp', '/projects/navi-3.webp'],
      visualSvg: null,
    });

    expect(screen.getAllByRole('img')).toHaveLength(1);
    expect(container.querySelector('[src="/projects/navi-2.webp"]')).toHaveAttribute('alt', '');
    expect(container.querySelectorAll('img')).toHaveLength(2);
  });

  it('falls back to the drawing', () => {
    renderVisual({ imageUrls: [], visualSvg: DRAWING });

    expect(screen.getByTestId('drawing')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renders nothing without either', () => {
    expect(renderVisual({ imageUrls: [], visualSvg: null }).container).toBeEmptyDOMElement();
  });
});
