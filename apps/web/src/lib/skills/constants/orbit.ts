/** A size the orbit is shown at, in pixels. */
export interface OrbitSpace {
  readonly width: number;
  readonly height: number;
  /** Size of a logo next to the center, and on the edge. */
  readonly inner: number;
  readonly outer: number;
}

export interface OrbitLayout {
  readonly maxRings: number;
  /** The first ring, as a share of the last. */
  readonly first: number;
  /** The narrowest space of each size of logo, and the widest: logos must fit in all. */
  readonly spaces: readonly OrbitSpace[];
}

/*
 * `skills-section.module.css` draws these same measures. Here they only decide
 * how far to turn each ring and how much to shrink the logos, so a small
 * difference costs nothing.
 */
export const WIDE_LAYOUT: OrbitLayout = {
  maxRings: 5,
  first: 0.3,
  spaces: [
    { width: 520, height: 642, inner: 44, outer: 30 },
    { width: 940, height: 642, inner: 56, outer: 34 },
    { width: 1142, height: 642, inner: 56, outer: 34 },
  ],
};

/** On a phone, fewer rings leave room for logos large enough to see and tap. */
export const PHONE_LAYOUT: OrbitLayout = {
  maxRings: 3,
  first: 0.38,
  spaces: [{ width: 331, height: 440, inner: 48, outer: 37 }],
};

/** The share of its space a logo may fill, so that neighbours keep some air. */
export const FILL = 0.93;

/** How many ways to turn a ring are tried, and at how many moments of a turn. */
export const OFFSET_TRIES = 24;
export const TURN_SAMPLES = 24;

export const FULL_TURN = Math.PI * 2;

/**
 * Radians per millisecond: one turn takes about two minutes. It is the same for
 * every ring, because rings that overtake each other keep covering logos.
 */
export const SPEED = 0.00005;

/** A tab that was in the background must not make the orbit jump. */
export const MAX_FRAME_MS = 50;
