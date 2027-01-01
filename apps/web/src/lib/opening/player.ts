/**
 * Runs the hero's opening: keeps the time and puts what `timeline.ts` says on
 * the page.
 *
 * It has three moments. While the head loads, the logos turn in the middle.
 * Then the opening plays, with the head or, after `LONGEST_WAIT`, without it.
 * Once it is over the headline is left as the server rendered it, and the head
 * and the logos go on moving in their place.
 */

import * as PLAYER_CONSTANTS from './constants/player';
import * as TIMELINE_CONSTANTS from './constants/timeline';
import type { Head } from './head-scene';
import { markSeen, shouldOpen } from './mark';
import type { Layout, Placement, Point } from './timeline';
import {
  badgeScale,
  centreAt,
  endOf,
  headPose,
  headScale,
  logoAt,
  ringAngle,
  wordAt,
} from './timeline';

export interface Player {
  /** Call it when the logos on the stage changed. */
  readonly refresh: () => void;
  readonly setPaused: (isPaused: boolean) => void;
  readonly stop: () => void;
}

const transformOf = ({ x, y, scale, turn }: Placement) =>
  `translate(${x}px, ${y}px) rotate(${turn}rad) scale(${Math.max(0, scale)})`;

export function createPlayer({
  hero,
  stage,
  canvas,
  loadHead,
  isStill,
}: {
  readonly hero: HTMLElement;
  /** Holds the logos and the canvas. It covers the whole hero. */
  readonly stage: HTMLElement;
  readonly canvas: HTMLCanvasElement;
  readonly loadHead: (canvas: HTMLCanvasElement) => Promise<Head>;
  readonly isStill: boolean;
}): Player {
  const words = [...hero.querySelectorAll<HTMLElement>(PLAYER_CONSTANTS.WORD_SELECTOR)];
  const badge = hero.querySelector<HTMLElement>(PLAYER_CONSTANTS.BADGE_SELECTOR);
  const home = hero.querySelector<HTMLElement>(PLAYER_CONSTANTS.HOME_SELECTOR) ?? stage;
  const end = endOf(words.length);
  const isMarked = hero.hasAttribute(PLAYER_CONSTANTS.STATE_ATTRIBUTE);
  /** Whether the stylesheet is about to show the headline, or already has. */
  const isRescued = () => isMarked && performance.now() > PLAYER_CONSTANTS.RESCUE_MS;
  const isOpening = shouldOpen(isStill) && !isRescued() && window.scrollY === 0;

  let logos: HTMLElement[] = [];
  let places: Point[] = [];
  let layout: Layout;
  let head: Head | null = null;
  let pointer: Point | null = null;
  let gaze: Point = PLAYER_CONSTANTS.IDLE_GAZE_BELOW;
  let idleGaze: Point = gaze;

  /** Seconds into the opening. `null` while it waits for the head. */
  let time: number | null = isOpening ? null : end;
  let waited = 0;
  let headTime = 0;
  let shownFor = 0;
  let turnedBefore = 0;
  let rate = 1;
  let isPaused = false;
  let isOnScreen = true;
  let frame: number | null = null;
  let last: number | null = null;

  const isOver = () => time !== null && time >= end;

  function measure(): void {
    for (const element of [...words, badge]) {
      element?.style.removeProperty('transform');
    }

    const frameOf = hero.getBoundingClientRect();
    const room = home.getBoundingClientRect();
    const size = Math.min(
      PLAYER_CONSTANTS.LARGEST_SIZE,
      room.width * PLAYER_CONSTANTS.SIZE_OF_WIDTH,
      room.height * PLAYER_CONSTANTS.SIZE_OF_HEIGHT,
    );
    const centreOf = (box: DOMRect): Point => ({
      x: box.left - frameOf.left + box.width / 2,
      y: box.top - frameOf.top + box.height / 2,
    });
    const at = centreOf(room);
    const logoSide = size * PLAYER_CONSTANTS.LOGO_OF_SIZE;
    const margin = logoSide / 2;

    layout = {
      size,
      middle: { x: frameOf.width / 2, y: frameOf.height / 2 },
      home: { x: at.x, y: at.y - size * PLAYER_CONSTANTS.HOME_RISE },
      reach: { middle: frameOf.width / 2 - margin, home: room.width / 2 - margin },
    };
    places = words.map((word) => centreOf(word.getBoundingClientRect()));
    idleGaze =
      room.left - frameOf.left > layout.middle.x / 2
        ? PLAYER_CONSTANTS.IDLE_GAZE_ASIDE
        : PLAYER_CONSTANTS.IDLE_GAZE_BELOW;

    const side = Math.round(size * PLAYER_CONSTANTS.CANVAS_OF_SIZE);

    stage.style.setProperty('--logo', `${logoSide}px`);
    canvas.style.width = `${side}px`;
    canvas.style.height = `${side}px`;
    head?.resize(side);
  }

  function gazeFrom(centre: Point): Point {
    const limit = (value: number) => Math.min(1, Math.max(-1, value));
    const target =
      pointer === null
        ? idleGaze
        : {
            x: limit((pointer.x - centre.x) / (window.innerWidth * PLAYER_CONSTANTS.GAZE_REACH)),
            y: limit((pointer.y - centre.y) / (window.innerHeight * PLAYER_CONSTANTS.GAZE_REACH)),
          };
    const ease = isStill ? 1 : PLAYER_CONSTANTS.GAZE_EASE;

    return {
      x: gaze.x + (target.x - gaze.x) * ease,
      y: gaze.y + (target.y - gaze.y) * ease,
    };
  }

  function paint(): void {
    const now = time ?? 0;
    const centre = centreAt(now, layout);
    const turned = turnedBefore + (time === null ? 0 : ringAngle(time));

    logos.forEach((logo, index) => {
      const place = logoAt(index, logos.length, { time: now, shownFor, turned }, layout);

      logo.style.transform = `${transformOf(place)} translate(-50%, -50%)`;
      logo.style.zIndex = place.isInFront
        ? PLAYER_CONSTANTS.LAYER_IN_FRONT
        : PLAYER_CONSTANTS.LAYER_BEHIND;
    });

    stage.style.setProperty('--x', `${centre.x}px`);
    stage.style.setProperty('--y', `${centre.y}px`);

    if (head !== null && time !== null) {
      const place = { ...centre, scale: headScale(time, headTime), turn: 0 };

      canvas.style.transform = `${transformOf(place)} translate(-50%, -50%)`;
      gaze = gazeFrom(centre);
      head.draw(headPose(time, headTime), gaze, headTime);
    }

    if (time !== null && !isOver()) {
      words.forEach((word, index) => {
        word.style.transform = transformOf(wordAt(index, now, places[index] ?? centre, centre));
      });
      badge?.style.setProperty('transform', `scale(${badgeScale(now)})`);
    }
  }

  function begin(from: number): void {
    time = from;
    turnedBefore -= ringAngle(from);
    markSeen();
    hero.setAttribute(PLAYER_CONSTANTS.STATE_ATTRIBUTE, PLAYER_CONSTANTS.PLAYING);
  }

  /** Leaves the headline as the server rendered it. */
  function finish(): void {
    rate = 1;
    hero.removeAttribute(PLAYER_CONSTANTS.STATE_ATTRIBUTE);

    for (const element of [...words, badge]) {
      element?.style.removeProperty('transform');
    }

    stopSkipping();
  }

  /** `real` is how long the frame took. `elapsed` is how far the animation moves. */
  function advance(elapsed: number, real: number): void {
    if (logos.length > 0) {
      shownFor += elapsed;
    }

    if (time === null) {
      waited += real;
      turnedBefore += elapsed * TIMELINE_CONSTANTS.WAITING_SPEED;

      if (head !== null) {
        begin(0);
      } else if (rate > 1 || waited >= TIMELINE_CONSTANTS.LONGEST_WAIT || isRescued()) {
        begin(TIMELINE_CONSTANTS.GO_HOME[0]);
      }

      return;
    }

    const wasOver = isOver();

    time += elapsed;

    if (head !== null) {
      headTime += elapsed;
    }

    if (!wasOver && isOver()) {
      finish();
    }
  }

  function rest(): void {
    headTime = Math.max(headTime, TIMELINE_CONSTANTS.HEAD_AT_REST);
    shownFor = Math.max(shownFor, TIMELINE_CONSTANTS.HEAD_AT_REST);
    paint();
  }

  const isResting = () => isStill || (isPaused && isOver());

  function tick(now: number): void {
    const real = (now - (last ?? now)) / PLAYER_CONSTANTS.MS_PER_SECOND;
    const elapsed = Math.min(real, PLAYER_CONSTANTS.LONGEST_FRAME);

    last = now;
    advance(elapsed * rate, real);
    paint();
    frame = null;
    run();
  }

  function run(): void {
    if (isResting()) {
      halt();
      rest();
    } else if (isOnScreen && frame === null) {
      frame = requestAnimationFrame(tick);
    }
  }

  function halt(): void {
    if (frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
    }

    last = null;
  }

  function skip(): void {
    rate = PLAYER_CONSTANTS.SKIP_RATE;
  }

  function stopSkipping(): void {
    for (const name of PLAYER_CONSTANTS.SKIP_EVENTS) {
      window.removeEventListener(name, skip);
    }
  }

  function follow(event: PointerEvent): void {
    const frameOf = hero.getBoundingClientRect();
    const isInside = event.pointerType === 'mouse' && event.clientY <= frameOf.bottom;

    pointer = isInside
      ? { x: event.clientX - frameOf.left, y: event.clientY - frameOf.top }
      : null;
  }

  function handleResize(): void {
    measure();
    paint();
  }

  if (isOpening) {
    hero.setAttribute(PLAYER_CONSTANTS.STATE_ATTRIBUTE, PLAYER_CONSTANTS.WAITING);

    for (const name of PLAYER_CONSTANTS.SKIP_EVENTS) {
      window.addEventListener(name, skip, { passive: true });
    }
  } else {
    hero.removeAttribute(PLAYER_CONSTANTS.STATE_ATTRIBUTE);

    if (isStill) {
      // Or the opening would start the moment the visitor allows motion again.
      markSeen();
    }
  }

  let isStopped = false;

  stage.dataset.head = 'loading';

  loadHead(canvas).then(
    (loaded) => {
      if (isStopped) {
        loaded.dispose();

        return;
      }

      head = loaded;
      measure();
      paint();
      stage.dataset.head = 'ready';
      run();
    },
    (cause: unknown) => {
      if (!isStopped) {
        console.error('The head could not be shown.', cause);
        stage.dataset.head = 'failed';
      }
    },
  );

  measure();

  const observer =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver((entries) => {
          isOnScreen = entries.at(-1)?.isIntersecting ?? true;

          if (isOnScreen) {
            run();
          } else {
            halt();
          }
        });

  observer?.observe(hero);
  window.addEventListener('resize', handleResize);
  window.addEventListener('pointermove', follow, { passive: true });
  run();

  return {
    refresh() {
      logos = [...stage.querySelectorAll<HTMLElement>(PLAYER_CONSTANTS.LOGO_SELECTOR)];
      handleResize();
      run();
    },
    setPaused(next) {
      isPaused = next;
      run();
    },
    stop() {
      isStopped = true;
      halt();
      finish();
      observer?.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', follow);
      head?.dispose();
      head = null;
    },
  };
}
