import type { SkillView } from '@portfolio/core';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { REDUCED_MOTION_QUERY } from '../../constants/media-queries';
import { getContent } from '../../content/index';
import { stubApi } from '../../lib/api/__tests__/stub-api';
import * as PLAYER_CONSTANTS from '../../lib/opening/constants/player';
import * as TIMELINE_CONSTANTS from '../../lib/opening/constants/timeline';
import type { Head } from '../../lib/opening/head-scene';
import { createPlayer } from '../../lib/opening/player';
import { Hero } from './hero';

const { hero: content } = getContent('pt-BR');
const FRAME_MS = 50;

const scene = vi.hoisted(() => ({ createHead: vi.fn() }));

vi.mock('../../lib/opening/head-scene', () => scene);

const JAVA: SkillView = {
  name: 'Java',
  category: 'backend',
  imageUrl: '/skills/java.png',
  related: [],
  usages: [],
};

let frames: Map<number, FrameRequestCallback>;
let now: number;
let head: { [Key in keyof Head]: ReturnType<typeof vi.fn> };

/** Lets the page live for a while, one frame at a time. */
function pass(seconds: number) {
  act(() => {
    for (let left = seconds * 1000; left > 0; left -= FRAME_MS) {
      const pending = [...frames.values()];

      now += FRAME_MS;
      frames.clear();
      pending.forEach((callback) => callback(now));
    }
  });
}

async function open() {
  const view = render(<Hero content={content} available locale="pt-BR" />);

  await act(async () => {
    await vi.dynamicImportSettled();
  });

  return view;
}

const stateOf = (container: HTMLElement) =>
  container.querySelector('section')?.getAttribute(PLAYER_CONSTANTS.STATE_ATTRIBUTE);
const isMoved = () =>
  screen
    .getByRole('heading', { level: 1 })
    .querySelector<HTMLElement>(PLAYER_CONSTANTS.WORD_SELECTOR)?.style.transform !== '';

beforeEach(() => {
  let id = 0;

  frames = new Map();
  now = 0;
  head = { resize: vi.fn(), draw: vi.fn(), dispose: vi.fn() };
  scene.createHead.mockReset().mockResolvedValue(head);
  sessionStorage.clear();
  stubApi({ '/api/v1/skills?locale=pt-BR': { skills: [JAVA] } });
  vi.spyOn(performance, 'now').mockReturnValue(0);
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set((id += 1), callback);

    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', (frame: number) => frames.delete(frame));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Opening', () => {
  it('throws the headline, then leaves it as it was (FR-47)', async () => {
    const { container } = await open();

    expect(stateOf(container)).toBe(PLAYER_CONSTANTS.WAITING);

    pass(1);

    expect(stateOf(container)).toBe(PLAYER_CONSTANTS.PLAYING);
    expect(isMoved()).toBe(true);

    pass(3);

    expect(stateOf(container)).toBeNull();
    expect(isMoved()).toBe(false);
  });

  it('does not play again in the same session', async () => {
    const first = await open();

    pass(1);
    first.unmount();

    const { container } = await open();

    expect(stateOf(container)).toBeNull();
  });

  it('starts without the head when it takes too long (FR-48)', async () => {
    scene.createHead.mockReturnValue(new Promise(() => undefined));
    const { container } = await open();

    pass(TIMELINE_CONSTANTS.LONGEST_WAIT - 0.2);
    expect(stateOf(container)).toBe(PLAYER_CONSTANTS.WAITING);

    pass(2);
    expect(stateOf(container)).toBeNull();
  });

  it('shows the headline when there is no WebGL and no skill (FR-48)', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    stubApi({ '/api/v1/skills?locale=pt-BR': null });
    scene.createHead.mockRejectedValue(new Error('No WebGL.'));
    const { container } = await open();

    pass(5);

    expect(stateOf(container)).toBeNull();
    expect(isMoved()).toBe(false);
  });

  it('leaves alone a headline that the stylesheet already showed', async () => {
    const hero = document.createElement('section');
    const stage = hero.appendChild(document.createElement('div'));

    hero.setAttribute(PLAYER_CONSTANTS.STATE_ATTRIBUTE, PLAYER_CONSTANTS.WAITING);
    vi.mocked(performance.now).mockReturnValue(PLAYER_CONSTANTS.RESCUE_MS + 1);

    const player = createPlayer({
      hero,
      stage,
      canvas: document.createElement('canvas'),
      loadHead: () => new Promise(() => undefined),
      isStill: false,
    });

    expect(hero).not.toHaveAttribute(PLAYER_CONSTANTS.STATE_ATTRIBUTE);
    player.stop();
  });

  it('finishes at once when the visitor scrolls', async () => {
    const { container } = await open();

    pass(0.1);
    window.dispatchEvent(new Event('wheel'));
    pass(0.6);

    expect(stateOf(container)).toBeNull();
  });

  it('keeps moving after the opening, until it is paused (FR-49)', async () => {
    await open();
    pass(8);
    // The other loop is the particle field's.
    expect(frames.size).toBe(2);

    await userEvent.click(screen.getByRole('button', { name: content.pause }));
    expect(frames.size).toBe(1);

    await userEvent.click(screen.getByRole('button', { name: content.play }));
    expect(frames.size).toBe(2);
  });

  it('draws the head once, still, for a visitor who asked for less motion', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query) => ({ matches: query === REDUCED_MOTION_QUERY }) as MediaQueryList,
    );
    const { container } = await open();

    expect(stateOf(container)).toBeNull();
    expect(frames.size).toBe(0);
    expect(head.draw).toHaveBeenCalled();
    expect(head.draw.mock.lastCall?.[0]).toMatchObject({ blink: 0, wink: 0, nod: 0 });
  });

  it('lets go of the head and the loop on unmount', async () => {
    const { unmount } = await open();

    pass(1);
    unmount();

    expect(frames.size).toBe(0);
    expect(head.dispose).toHaveBeenCalledTimes(1);
  });
});
