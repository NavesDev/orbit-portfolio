import type { SkillCategory, SkillView } from '@portfolio/core';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { REDUCED_MOTION_QUERY } from '../../constants/media-queries';
import { getContent } from '../../content/index';
import { stubApi } from '../../lib/api/__tests__/stub-api';
import { SkillsSection } from './skills-section';

const { skills: content, loading } = getContent('pt-BR');

const skill = (
  name: string,
  category: SkillCategory,
  related: string[] = [],
): SkillView => ({
  name,
  category,
  imageUrl: null,
  related,
  usages: [
    { title: 'Recurve', projectSlug: 'recurve', organization: null, note: 'Servidor em camadas.' },
    { title: 'Estagiário', projectSlug: null, organization: 'Sea Tecnologia', note: null },
  ],
});

const SKILLS = [skill('Java', 'backend'), skill('React', 'frontend')];

/** Answers the media queries named, and no other. */
function matching(...queries: string[]) {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query) =>
      ({
        matches: queries.includes(query),
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList,
  );
}

function renderSection(skills: readonly SkillView[] = SKILLS) {
  stubApi({ '/api/v1/skills?locale=pt-BR': { skills } });

  return render(<SkillsSection content={content} loading={loading} locale="pt-BR" />);
}

const filter = (name: string) => screen.getByRole('button', { name });

let cancel: ReturnType<typeof vi.fn>;

beforeEach(() => {
  let id = 0;

  cancel = vi.fn();
  vi.stubGlobal('requestAnimationFrame', vi.fn(() => ++id));
  vi.stubGlobal('cancelAnimationFrame', cancel);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('SkillsSection', () => {
  it('opens everywhere a skill was used, and gives the focus back (FR-17, FR-18, NFR-05)', async () => {
    renderSection();
    const java = await screen.findByRole('button', { name: 'Java' });

    await userEvent.click(java);

    const dialog = within(screen.getByRole('dialog', { name: 'Java' }));

    expect(dialog.getByRole('link', { name: 'Recurve' })).toHaveAttribute(
      'href',
      '/pt-BR/projetos/recurve',
    );
    expect(dialog.getByText('Servidor em camadas.')).toBeInTheDocument();
    expect(dialog.getByText('Sea Tecnologia')).toBeInTheDocument();

    await userEvent.click(dialog.getByRole('button', { name: content.closeModal }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(java).toHaveFocus();
  });

  it('filters by category, and back to all (FR-16)', async () => {
    renderSection();
    await screen.findByRole('button', { name: 'Java' });

    await userEvent.click(filter(content.categoryLabels.frontend));

    expect(filter('Java')).toBeDisabled();
    expect(filter('React')).toBeEnabled();
    expect(filter(content.categoryLabels.frontend)).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(filter(content.allCategories));

    expect(filter('Java')).toBeEnabled();
  });

  it('shows the name in place of a logo that does not load', async () => {
    const { container } = renderSection([{ ...skill('Java', 'backend'), imageUrl: '/skills/java.png' }]);
    await screen.findByRole('button', { name: 'Java' });
    const logo = container.querySelector('img');

    expect(logo).toHaveAttribute('src', '/skills/java.png');
    expect(screen.getAllByText('Java')).toHaveLength(1);

    fireEvent.error(logo!);

    expect(container.querySelector('img')).toBeNull();
    expect(screen.getAllByText('Java')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Java' })).toBeInTheDocument();
  });

  describe('while it turns', () => {
    let now = 0;

    /** Runs the frame the orbit is waiting for, and says whether `button` moved. */
    const moves = (button: HTMLElement) => {
      const before = button.style.translate;
      const frame = vi.mocked(requestAnimationFrame).mock.lastCall?.[0];

      frame?.((now += 16));
      vi.mocked(requestAnimationFrame).mock.lastCall?.[0]((now += 16));

      return button.style.translate !== before;
    };

    const java = async () => {
      vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(800);
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(400);
      renderSection();

      return screen.findByRole('button', { name: 'Java' });
    };

    it('waits for a skill reached by keyboard', async () => {
      const button = await java();

      expect(moves(button)).toBe(true);

      act(() => button.focus());

      expect(moves(button)).toBe(false);

      act(() => button.blur());

      expect(moves(button)).toBe(true);
    });

    it.each([
      ['turns again after a dialog the pointer opened', (b: HTMLElement) => userEvent.click(b), true],
      ['still waits after a dialog the keyboard opened', () => userEvent.keyboard('{Enter}'), false],
    ])('%s', async (_, open, expected) => {
      const button = await java();

      act(() => button.focus());
      await open(button);
      await userEvent.click(
        within(screen.getByRole('dialog')).getByRole('button', { name: content.closeModal }),
      );

      expect(button).toHaveFocus();
      expect(moves(button)).toBe(expected);
    });
  });

  it('can be paused, and leaves no loop behind', async () => {
    const { unmount } = renderSection();
    await screen.findByRole('button', { name: 'Java' });

    await waitFor(() => expect(requestAnimationFrame).toHaveBeenCalledTimes(1));

    await userEvent.click(filter(content.pause));

    await waitFor(() => expect(cancel).toHaveBeenCalledTimes(1));
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);

    await userEvent.click(filter(content.play));
    await waitFor(() => expect(requestAnimationFrame).toHaveBeenCalledTimes(2));
    unmount();

    expect(cancel).toHaveBeenCalledTimes(2);
  });

  it('does not move for a visitor who asked for less motion', async () => {
    matching(REDUCED_MOTION_QUERY);
    renderSection();
    await screen.findByRole('button', { name: 'Java' });

    expect(requestAnimationFrame).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: content.pause })).not.toBeInTheDocument();
  });

  describe('the list (FR-45, FR-46)', () => {
    const LISTED = [
      skill('Java', 'backend', ['JUnit']),
      skill('React', 'frontend'),
      skill('JUnit', 'tooling', ['Java']),
    ];

    const openList = async () => {
      renderSection(LISTED);
      await screen.findByRole('button', { name: 'Java' });
      await userEvent.click(filter(content.listView));
    };

    const rowsOf = (group: string) =>
      within(screen.getByRole('region', { name: group }))
        .getAllByRole('button')
        .map((row) => row.getAttribute('aria-label'));

    it('names every skill, grouped by category, and opens the same dialog', async () => {
      await openList();

      expect(rowsOf(content.categoryLabels.backend)).toEqual(['Java, 2 usos']);
      expect(rowsOf(content.categoryLabels.tooling)).toEqual(['JUnit, 2 usos']);
      expect(screen.queryByRole('button', { name: content.pause })).not.toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: /^Java/ }));

      expect(screen.getByRole('dialog', { name: 'Java' })).toBeInTheDocument();
    });

    it('finds by name, and adds what goes with it', async () => {
      await openList();
      await userEvent.type(screen.getByRole('textbox', { name: content.searchLabel }), 'java');

      expect(rowsOf(content.found)).toEqual(['Java, 2 usos']);
      expect(rowsOf(content.relatedToFound)).toEqual(['JUnit, 2 usos']);

      await userEvent.click(filter(content.clearSearch));

      expect(rowsOf(content.categoryLabels.frontend)).toEqual(['React, 2 usos']);
    });

    it('moves from a skill to a related one, and back to where it started', async () => {
      await openList();
      const java = screen.getByRole('button', { name: /^Java/ });

      await userEvent.click(java);
      await userEvent.click(
        within(screen.getByRole('list', { name: content.related })).getByRole('button', {
          name: 'JUnit',
        }),
      );

      const dialog = screen.getByRole('dialog', { name: 'JUnit' });

      expect(within(dialog).getByRole('heading', { name: 'JUnit' })).toHaveFocus();

      await userEvent.click(within(dialog).getByRole('button', { name: content.closeModal }));

      expect(java).toHaveFocus();
    });
  });

  it('searches the orbit too, and says when nothing matches', async () => {
    renderSection();
    await screen.findByRole('button', { name: 'Java' });
    const field = screen.getByRole('textbox', { name: content.searchLabel });

    await userEvent.type(field, 'rea');

    expect(filter('React')).toBeEnabled();
    expect(filter('Java')).toBeDisabled();
    expect(screen.queryByText(content.notFound)).not.toBeInTheDocument();

    await userEvent.type(field, 'zz');

    expect(screen.getByText(content.notFound)).toHaveRole('status');
  });

  it('says so when no skill is published', async () => {
    renderSection([]);

    expect(await screen.findByText(content.empty)).toBeInTheDocument();
  });
});
