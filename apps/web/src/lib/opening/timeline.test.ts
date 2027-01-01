import { describe, expect, it } from 'vitest';

import * as TIMELINE_CONSTANTS from './constants/timeline';
import {
  badgeScale,
  centreAt,
  endOf,
  headPose,
  headScale,
  type Layout,
  logoAt,
  ringAngle,
  wordAt,
} from './timeline';

const LAYOUT: Layout = {
  middle: { x: 500, y: 400 },
  home: { x: 800, y: 300 },
  size: 400,
  reach: { middle: 450, home: 200 },
};
const WORDS = 9;
const END = endOf(WORDS);

describe('the opening of the hero', () => {
  it('starts with nothing on screen', () => {
    expect(headScale(0, 0)).toBeCloseTo(0);
    expect(badgeScale(0)).toBeCloseTo(0);
    expect(wordAt(0, 0, { x: 50, y: 50 }, LAYOUT.middle).scale).toBe(0);
  });

  it('ends with the head at home and every word in its place (FR-47)', () => {
    expect(centreAt(END, LAYOUT)).toEqual({ x: 800, y: expect.closeTo(300) });
    expect(headScale(END, END)).toBeCloseTo(1);
    expect(badgeScale(END)).toBeCloseTo(1);

    for (let index = 0; index < WORDS; index += 1) {
      const word = wordAt(index, END, { x: 50, y: 50 }, LAYOUT.home);

      expect(word.x).toBeCloseTo(0);
      expect(word.y).toBeCloseTo(0);
      expect(word.turn).toBeCloseTo(0);
      expect(word.scale).toBe(1);
    }
  });

  it('throws each word from where the head is', () => {
    const word = wordAt(0, TIMELINE_CONSTANTS.WORDS_START, { x: 50, y: 50 }, { x: 500, y: 400 });

    expect(word.x).toBeCloseTo(450);
    expect(word.y).toBeCloseTo(350);
  });

  it('winks once, with one eye, facing the visitor', () => {
    const winks = Array.from({ length: 600 }, (_, step) => headPose(END, step / 20)).filter(
      ({ wink }) => wink > 0.9,
    );

    expect(winks.length).toBeGreaterThan(0);
    expect(winks.every(({ blink, spin }) => blink === 0 && Math.abs(spin) < 0.01)).toBe(true);
    expect(headPose(END, TIMELINE_CONSTANTS.HEAD_AT_REST)).toMatchObject({
      wink: 0,
      blink: 0,
      nod: 0,
    });
  });

  it('turns the ring slowly once it is over (FR-49)', () => {
    const later = 30;

    expect(ringAngle(later + 1) - ringAngle(later)).toBeCloseTo(TIMELINE_CONSTANTS.RESTING_SPEED);
  });

  it('keeps the logos inside the room there is, in front of and behind the head', () => {
    const logos = Array.from({ length: 12 }, (_, index) =>
      logoAt(index, 12, { time: END, shownFor: END, turned: 1 }, LAYOUT),
    );

    for (const { x } of logos) {
      expect(Math.abs(x - LAYOUT.home.x)).toBeLessThan(LAYOUT.reach.home * 1.1);
    }

    expect(logos.filter(({ isInFront }) => isInFront)).toHaveLength(6);
  });

  it('shows the logos before the opening starts, while the head loads (FR-48)', () => {
    const logo = logoAt(0, 12, { time: 0, shownFor: 2, turned: 0 }, LAYOUT);

    expect(logo.scale).toBeGreaterThan(0.5);
    expect(logo.x).toBeGreaterThan(LAYOUT.middle.x);
  });
});
