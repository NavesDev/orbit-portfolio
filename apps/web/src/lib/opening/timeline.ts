/**
 * Where everything in the hero's opening is at a given moment (FR-47, FR-49).
 *
 * Pure functions of time, so the opening can be tested without a browser and
 * finished, resumed or drawn still by picking the moment.
 */

import type { Span } from './constants/timeline';
import * as TIMELINE_CONSTANTS from './constants/timeline';

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Placement extends Point {
  readonly scale: number;
  readonly turn: number;
}

/** What the opening is laid out in, measured from the page. */
export interface Layout {
  readonly middle: Point;
  readonly home: Point;
  /** The side of the square the head and its ring are sized by. */
  readonly size: number;
  /** Half the width the ring may take, in the middle and at home. */
  readonly reach: { readonly middle: number; readonly home: number };
}

export interface HeadPose {
  readonly spin: number;
  readonly tumble: number;
  readonly lean: number;
  /** 0 is open, 1 is closed. */
  readonly blink: number;
  readonly wink: number;
  readonly nod: number;
  /** How much of the gentle float is in, from 0 to 1. */
  readonly float: number;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, share: number) => from + (to - from) * share;
const within = (time: number, [from, to]: Span) => clamp((time - from) / (to - from));
const easeOut = (share: number) => 1 - (1 - share) ** 3;
const easeInOut = (share: number) =>
  share < 0.5 ? 4 * share ** 3 : 1 - (2 - 2 * share) ** 3 / 2;
const smooth = (share: number) => share * share * (3 - 2 * share);
const overshoot = (share: number, amount: number) =>
  1 + (amount + 1) * (share - 1) ** 3 + amount * (share - 1) ** 2;
const hump = (share: number) => Math.sin(share * Math.PI);

/** When the headline and the badge have landed. */
export function endOf(wordCount: number): number {
  const lastWord =
    TIMELINE_CONSTANTS.WORDS_START +
    Math.max(0, wordCount - 1) * TIMELINE_CONSTANTS.WORD_GAP +
    TIMELINE_CONSTANTS.WORD_FLIGHT;

  return Math.max(lastWord, TIMELINE_CONSTANTS.BADGE_IN[1]);
}

/** Where the head is. Its size comes from `headScale`, for it may appear late. */
export function centreAt(time: number, { middle, home, size }: Layout): Point {
  const gone = easeInOut(within(time, TIMELINE_CONSTANTS.GO_HOME));

  return {
    x: mix(middle.x, home.x, gone),
    y: mix(middle.y, home.y, gone) - hump(gone) * size * TIMELINE_CONSTANTS.HOME_ARC,
  };
}

export function headScale(time: number, headTime: number): number {
  const gone = easeInOut(within(time, TIMELINE_CONSTANTS.GO_HOME));

  return (
    Math.max(
      0,
      overshoot(within(headTime, TIMELINE_CONSTANTS.HEAD_IN), TIMELINE_CONSTANTS.OVERSHOOT_HEAD),
    ) * mix(TIMELINE_CONSTANTS.HEAD_MIDDLE_SCALE, 1, gone)
  );
}

export function headPose(time: number, headTime: number): HeadPose {
  const gone = easeInOut(within(time, TIMELINE_CONSTANTS.GO_HOME));
  const blinkAt =
    headTime < TIMELINE_CONSTANTS.HEAD_AT_REST
      ? TIMELINE_CONSTANTS.FIRST_BLINK
      : TIMELINE_CONSTANTS.NEXT_BLINK +
        Math.floor(
          (headTime - TIMELINE_CONSTANTS.HEAD_AT_REST) / TIMELINE_CONSTANTS.BLINK_EVERY,
        ) *
          TIMELINE_CONSTANTS.BLINK_EVERY;
  const between = (start: Span, end: Span) =>
    smooth(within(headTime, start)) * (1 - smooth(within(headTime, end)));

  return {
    spin:
      (1 - easeOut(within(headTime, TIMELINE_CONSTANTS.HEAD_SPIN))) *
      TIMELINE_CONSTANTS.HEAD_TURNS *
      TIMELINE_CONSTANTS.FULL_TURN,
    tumble:
      (1 - easeOut(within(headTime, TIMELINE_CONSTANTS.HEAD_TUMBLE))) *
      TIMELINE_CONSTANTS.HEAD_TUMBLE_ANGLE,
    lean: hump(gone) * TIMELINE_CONSTANTS.HOME_LEAN,
    blink: clamp(1 - Math.abs(headTime - blinkAt) / TIMELINE_CONSTANTS.BLINK_HALF),
    wink: between(TIMELINE_CONSTANTS.WINK_DOWN, TIMELINE_CONSTANTS.WINK_UP),
    nod: between(TIMELINE_CONSTANTS.NOD_IN, TIMELINE_CONSTANTS.NOD_OUT),
    float: smooth(within(headTime, TIMELINE_CONSTANTS.FLOAT_IN)),
  };
}

/** How far the ring has turned since the opening started. */
export function ringAngle(time: number): number {
  return (
    TIMELINE_CONSTANTS.BURST_ANGLE * (1 - Math.exp(-TIMELINE_CONSTANTS.BURST_DECAY * time)) +
    TIMELINE_CONSTANTS.RESTING_SPEED * time
  );
}

/**
 * One logo on the ring. `shownFor` is how long the logos have been on screen:
 * they are there before the opening starts, while the head loads.
 */
export function logoAt(
  index: number,
  count: number,
  { time, shownFor, turned }: { time: number; shownFor: number; turned: number },
  layout: Layout,
): Placement & { readonly isInFront: boolean } {
  const { size, reach } = layout;
  const angle = turned + (index / count) * TIMELINE_CONSTANTS.FULL_TURN;
  const gone = easeInOut(within(time, TIMELINE_CONSTANTS.GO_HOME));
  const spread =
    overshoot(within(shownFor, TIMELINE_CONSTANTS.LOGOS_OUT), TIMELINE_CONSTANTS.OVERSHOOT_LOGOS) *
    (1 + TIMELINE_CONSTANTS.SWELL * hump(within(time, TIMELINE_CONSTANTS.LOGOS_SWELL)));
  const width = Math.min(size * TIMELINE_CONSTANTS.RING_WIDTH, mix(reach.middle, reach.home, gone));
  const across = Math.cos(angle);
  const depth = Math.sin(angle);
  const x = across * width * spread;
  const y = depth * size * TIMELINE_CONSTANTS.RING_HEIGHT * spread;
  const tilt = TIMELINE_CONSTANTS.RING_TILT;
  const centre = centreAt(time, layout);
  const burst = time <= 0 ? 0 : Math.exp(-TIMELINE_CONSTANTS.BURST_DECAY * time);

  return {
    x: centre.x + x * Math.cos(tilt) - y * Math.sin(tilt),
    y:
      centre.y +
      x * Math.sin(tilt) +
      y * Math.cos(tilt) +
      size * TIMELINE_CONSTANTS.RING_DROP,
    scale:
      (TIMELINE_CONSTANTS.LOGO_SCALE + depth * TIMELINE_CONSTANTS.LOGO_DEPTH_SCALE) *
      within(shownFor, TIMELINE_CONSTANTS.LOGOS_GROW),
    turn:
      across * (TIMELINE_CONSTANTS.LOGO_LEAN + burst * TIMELINE_CONSTANTS.LOGO_BURST_LEAN),
    isInFront: depth > 0,
  };
}

/** How far a word still is from its place in the headline, thrown by the head. */
export function wordAt(index: number, time: number, place: Point, thrower: Point): Placement {
  const start = TIMELINE_CONSTANTS.WORDS_START + index * TIMELINE_CONSTANTS.WORD_GAP;
  const flown = within(time, [start, start + TIMELINE_CONSTANTS.WORD_FLIGHT]);
  const left = 1 - overshoot(flown, TIMELINE_CONSTANTS.OVERSHOOT_WORD);
  const side = index % 2 === 0 ? -1 : 1;

  return {
    x: (thrower.x - place.x) * left,
    y: (thrower.y - place.y) * left - hump(flown) * TIMELINE_CONSTANTS.WORD_ARC,
    scale: clamp(flown * TIMELINE_CONSTANTS.WORD_GROWTH),
    turn: (1 - easeOut(flown)) * TIMELINE_CONSTANTS.WORD_SPIN * side,
  };
}

export function badgeScale(time: number): number {
  return Math.max(
    0,
    overshoot(within(time, TIMELINE_CONSTANTS.BADGE_IN), TIMELINE_CONSTANTS.OVERSHOOT_BADGE),
  );
}
