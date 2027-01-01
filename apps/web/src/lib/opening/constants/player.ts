/** How the opening finds its parts, and the pace of its clock. */

/** On the hero: `waiting` until the opening starts, `playing` until it is over. */
export const STATE_ATTRIBUTE = 'data-opening';
export const WAITING = 'waiting';
export const PLAYING = 'playing';

/** What the server renders for the opening to move. `hero.module.css` repeats these. */
export const WORD_SELECTOR = '[data-word]';
export const BADGE_SELECTOR = '[data-badge]';
export const HOME_SELECTOR = '[data-home]';
export const LOGO_SELECTOR = '[data-logo]';

/** Set once the opening has played, for as long as the browser tab lives. */
export const SEEN_KEY = 'hero-opening';
export const SEEN = 'seen';

/**
 * When the stylesheet shows the headline by itself, in milliseconds since the
 * page was asked for. A script that arrives later must not hide it again.
 */
export const RESCUE_MS = 5000;

/** How much faster a skipped opening runs to its end. */
export const SKIP_RATE = 8;

/** A tab that was in the background must not make the opening jump. */
export const LONGEST_FRAME = 0.1;
export const MS_PER_SECOND = 1000;

/** The head's space, as a share of the room it has, and its limits. */
export const SIZE_OF_WIDTH = 0.72;
export const SIZE_OF_HEIGHT = 0.68;
export const LARGEST_SIZE = 470;
/** The ring hangs below the head, so the head sits above the middle of its room. */
export const HOME_RISE = 0.09;
/** The canvas is larger than the head's space, for the head tips and nods. */
export const CANVAS_OF_SIZE = 1.25;

/** A logo's side, as a share of the head's space. */
export const LOGO_OF_SIZE = 0.2;

/** Where the head looks when nobody points: at the headline. */
export const IDLE_GAZE_ASIDE = { x: -0.35, y: 0.05 } as const;
export const IDLE_GAZE_BELOW = { x: 0, y: 0.15 } as const;
export const GAZE_EASE = 0.12;
export const GAZE_REACH = 0.4;

/** Paint order: the head is between the logos behind it and those in front. */
export const LAYER_BEHIND = '1';
export const LAYER_IN_FRONT = '3';

export const SKIP_EVENTS = ['pointerdown', 'wheel', 'touchmove', 'keydown', 'scroll'] as const;
