/**
 * Marks the hero before the first paint, so the headline does not show, vanish
 * and fly in. It runs inside the hero, as the parser reaches it, and it says
 * what `shouldOpen` says: not under reduced motion, and not twice in a session.
 */

import { REDUCED_MOTION_QUERY } from '../../constants/media-queries';
import * as PLAYER_CONSTANTS from './constants/player';

export const MARK_SCRIPT = `try{if(!matchMedia('${REDUCED_MOTION_QUERY}').matches&&!sessionStorage.getItem('${PLAYER_CONSTANTS.SEEN_KEY}'))document.currentScript.parentElement.setAttribute('${PLAYER_CONSTANTS.STATE_ATTRIBUTE}','${PLAYER_CONSTANTS.WAITING}')}catch{}`;

/** Whether the opening should play, for a page the script above did not run on. */
export function shouldOpen(isStill: boolean): boolean {
  try {
    return !isStill && sessionStorage.getItem(PLAYER_CONSTANTS.SEEN_KEY) === null;
  } catch {
    return false;
  }
}

export function markSeen(): void {
  try {
    sessionStorage.setItem(PLAYER_CONSTANTS.SEEN_KEY, PLAYER_CONSTANTS.SEEN);
  } catch {
    // Storage may be blocked. `shouldOpen` is false then, so nothing repeats.
  }
}
