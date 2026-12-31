import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { getContent } from '../../content/index';
import { ProjectGallery } from './project-gallery';

const IMAGES = ['/projects/navi.webp', '/projects/navi-2.webp', '/projects/navi-3.webp'];

function renderGallery(imageUrls: readonly string[] = IMAGES) {
  render(
    <ProjectGallery title="Navi" imageUrls={imageUrls} content={getContent('en-US').projects} />,
  );
}

const thumbnail = (number: number) =>
  screen.getByRole('button', { name: `Show screenshot ${number}` });

describe('ProjectGallery', () => {
  it('names every screenshot and starts at the first', () => {
    renderGallery();

    expect(screen.getByRole('img', { name: 'Screenshot 3: Navi' })).toHaveAttribute('src', IMAGES[2]);
    expect(thumbnail(1)).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('button', { name: 'Previous screenshot' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('keeps the focus on the button that reaches the end', () => {
    renderGallery(IMAGES.slice(0, 2));
    const next = screen.getByRole('button', { name: 'Next screenshot' });

    next.focus();
    fireEvent.click(next);

    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(next).toHaveFocus();
    expect(next).toBeEnabled();
  });

  it('counts presses from where the track is going, not from where it is', () => {
    renderGallery();
    const track = screen.getAllByRole('list')[0] as HTMLElement;
    const next = screen.getByRole('button', { name: 'Next screenshot' });
    const passBy = (scrollLeft: number) => {
      track.scrollLeft = scrollLeft;
      fireEvent.scroll(track);
    };
    Object.defineProperty(track, 'clientWidth', { value: 100 });

    fireEvent.click(next);
    passBy(20);
    fireEvent.click(next);
    passBy(60);
    expect(thumbnail(3)).toHaveAttribute('aria-current', 'true');

    /* A swipe interrupts the animation and decides the position again. */
    fireEvent.pointerDown(track);
    passBy(110);
    expect(thumbnail(2)).toHaveAttribute('aria-current', 'true');
  });

  it('leaves the arrow keys to the browser when a modifier is held', () => {
    renderGallery();
    fireEvent.click(thumbnail(2));

    /* `fireEvent` returns false when the default was prevented. */
    expect(fireEvent.keyDown(thumbnail(2), { key: 'ArrowLeft', altKey: true })).toBe(true);
    expect(thumbnail(2)).toHaveAttribute('aria-current', 'true');
  });

  it('moves with the thumbnails, the buttons and the arrow keys, and stops at the ends', () => {
    renderGallery();

    fireEvent.click(thumbnail(2));
    expect(thumbnail(2)).toHaveAttribute('aria-current', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Next screenshot' }));
    expect(thumbnail(3)).toHaveAttribute('aria-current', 'true');

    fireEvent.keyDown(thumbnail(3), { key: 'ArrowRight' });
    expect(thumbnail(3)).toHaveAttribute('aria-current', 'true');

    fireEvent.keyDown(thumbnail(3), { key: 'ArrowLeft' });
    expect(thumbnail(2)).toHaveAttribute('aria-current', 'true');
  });

  it('opens the pressed screenshot over the page and closes again', () => {
    renderGallery();

    fireEvent.click(screen.getByRole('button', { name: 'Screenshot 2: Navi' }));

    const dialog = screen.getByRole('dialog', { name: 'Navi' });
    expect(within(dialog).getByText('2 / 3')).toBeInTheDocument();

    /* The dialog opens with focus on its close button; the arrows must work from there. */
    expect(within(dialog).getByRole('button', { name: 'Close' })).toHaveFocus();
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'ArrowRight' });
    expect(within(dialog).getByText('3 / 3')).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('has nothing to move between with a single screenshot', () => {
    renderGallery(IMAGES.slice(0, 1));

    expect(screen.getAllByRole('button')).toHaveLength(1);
  });
});
