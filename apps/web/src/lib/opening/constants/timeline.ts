/**
 * When each part of the hero's opening happens, and how far it goes.
 *
 * Times are seconds and angles are radians. A pair is a start and an end.
 */

export type Span = readonly [from: number, to: number];

export const FULL_TURN = Math.PI * 2;

/** How long the headline may wait for the head (FR-48). */
export const LONGEST_WAIT = 2.5;

/** The head pops up in the middle, spins to a stop, then goes to its place. */
export const HEAD_IN: Span = [0, 0.75];
export const HEAD_SPIN: Span = [0, 1.7];
export const HEAD_TUMBLE: Span = [0, 1.3];
export const HEAD_TURNS = 4;
export const HEAD_TUMBLE_ANGLE = 1.6;
export const HEAD_MIDDLE_SCALE = 1.12;
export const GO_HOME: Span = [1.75, 2.6];
/** How high the path home rises, as a share of the head's space. */
export const HOME_ARC = 0.1;
export const HOME_LEAN = -0.3;

/** Each word leaves the head a little after the one before it. */
export const WORDS_START = 1.95;
export const WORD_GAP = 0.07;
export const WORD_FLIGHT = 0.62;
export const WORD_SPIN = 2.6;
export const WORD_ARC = 60;
/** A word reaches its size before it lands. */
export const WORD_GROWTH = 1.6;
export const BADGE_IN: Span = [2.75, 3.15];

/** The head's own clock, which starts when it appears: early, or late on a slow network. */
export const WINK_DOWN: Span = [3.2, 3.33];
export const WINK_UP: Span = [3.7, 3.92];
export const NOD_IN: Span = [3, 3.35];
export const NOD_OUT: Span = [3.8, 4.3];
export const FIRST_BLINK = 2.2;
export const NEXT_BLINK = 6.4;
export const BLINK_EVERY = 3.6;
export const BLINK_HALF = 0.1;
export const FLOAT_IN: Span = [1.6, 2.6];
/** A moment at which the head rests: eyes open, no nod. A still head is drawn at it. */
export const HEAD_AT_REST = 5;

/** The logos. They turn steadily while they wait, burst when the head pops up, and slow down. */
export const LOGOS_OUT: Span = [0.15, 1];
export const LOGOS_GROW: Span = [0.15, 0.6];
export const LOGOS_SWELL: Span = [0.2, 1.8];
export const SWELL = 0.18;
export const WAITING_SPEED = 3;
export const BURST_ANGLE = 15;
export const BURST_DECAY = 1.7;
/** Close to a minute a turn. */
export const RESTING_SPEED = 0.12;
export const RING_TILT = -0.24;
/** The ring's size and its drop below the head, as shares of the head's space. */
export const RING_WIDTH = 0.86;
export const RING_HEIGHT = 0.32;
export const RING_DROP = 0.2;
export const LOGO_SCALE = 0.78;
export const LOGO_DEPTH_SCALE = 0.26;
export const LOGO_LEAN = 0.1;
export const LOGO_BURST_LEAN = 0.7;

/** How far past its end a movement goes before it settles. */
export const OVERSHOOT_HEAD = 1.5;
export const OVERSHOOT_LOGOS = 1.4;
export const OVERSHOOT_WORD = 1.3;
export const OVERSHOOT_BADGE = 2;
