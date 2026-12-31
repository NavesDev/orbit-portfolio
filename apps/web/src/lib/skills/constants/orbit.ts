/** More rings than this would not fit between the name at the center and the edge. */
export const MAX_RINGS = 5;

/** On a phone, fewer rings leave room for logos large enough to see and tap. */
export const MAX_RINGS_PHONE = 3;

export const FULL_TURN = Math.PI * 2;

/**
 * Radians per millisecond: one turn takes about two minutes. It is the same for
 * every ring, because rings that overtake each other keep covering logos.
 */
export const SPEED = 0.00005;

/** Turns each ring against the one inside it, so logos do not line up. */
export const RING_OFFSET = 0.8;

/** A tab that was in the background must not make the orbit jump. */
export const MAX_FRAME_MS = 50;
