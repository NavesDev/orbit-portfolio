/** More rings than this would not fit between the name at the center and the edge. */
export const MAX_RINGS = 5;

/** Radius of the innermost ring, as a share of the outermost one. */
export const INNER_RADIUS_RATIO = 0.3;

/** Room kept between the outermost ring and the edge, so a label is not cut. */
export const EDGE = { x: 66, y: 24 };
export const EDGE_NARROW = { x: 10, y: 10 };

export const FULL_TURN = Math.PI * 2;

/**
 * Radians per millisecond: one turn takes about two minutes. It is the same for
 * every ring, because rings that overtake each other keep covering labels.
 */
export const SPEED = 0.00005;

/** Turns each ring a little against the one inside it, so labels do not line up. */
export const RING_OFFSET = 0.2;

/** The back of the orbit is smaller and fainter than the front. */
export const FAR_SCALE = 0.86;
export const FAR_OPACITY = 0.62;

/** A tab that was in the background must not make the orbit jump. */
export const MAX_FRAME_MS = 50;

export const DOT_RADIUS = 4;
export const DOT_RADIUS_ACTIVE = 6.5;
export const LINE_WIDTH = 1;
