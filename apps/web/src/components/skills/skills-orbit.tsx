'use client';

import type { SkillView } from '@portfolio/core';
import { type CSSProperties, useEffect, useRef } from 'react';

import { HOVER_QUERY } from '../../constants/media-queries';
import * as ORBIT_CONSTANTS from '../../lib/skills/constants/orbit';
import { emphasisOf, type Orbit, positionOf } from '../../lib/skills/orbit';
import { SkillLogo } from './skill-logo';
import styles from './skills-section.module.css';

/**
 * The rings and the logos that turn on them (FR-19, FR-20).
 *
 * Each skill is a real button, so a pointer, a finger and a keyboard all reach
 * it. The stylesheet makes a skill larger and brighter the closer its ring is
 * to the center, through `--emphasis`, and shows its name on hover and focus.
 *
 * The loop stops while the orbit is off screen, and waits while a skill is
 * hovered or has keyboard focus: nobody should have to chase a button. Focus
 * that only came back from a dialog the pointer opened does not count
 * (`data-returned`), or the orbit would stay stopped for no visible reason.
 */
export function SkillsOrbit({
  orbit,
  lit,
  isNaming,
  center,
  isMoving,
  onOpen,
}: {
  readonly orbit: Orbit;
  /** The skills in reach. The others stay on their rings, faded. */
  readonly lit: readonly SkillView[];
  /** Shows the name of every lit skill, not only of the one under the pointer. */
  readonly isNaming: boolean;
  readonly center: string;
  readonly isMoving: boolean;
  readonly onOpen: (skill: SkillView, trigger: HTMLButtonElement, byPointer: boolean) => void;
}) {
  const skyRef = useRef<HTMLDivElement | null>(null);
  const elapsedRef = useRef(0);

  useEffect(() => {
    const sky = skyRef.current;

    if (sky === null) {
      return;
    }

    const held = [
      'button:focus-visible:not([data-returned])',
      ...(window.matchMedia(HOVER_QUERY).matches ? ['button:enabled:hover'] : []),
    ].join();
    const rings = [...sky.querySelectorAll<HTMLElement>('[data-ring]')];
    const buttons = [...sky.querySelectorAll('button')];
    let radii: { x: number; y: number }[] = [];
    let frame: number | null = null;
    let last: number | null = null;

    const paint = () => {
      orbit.skills.forEach(({ ring, angle }, index) => {
        const button = buttons[index];
        const size = radii[ring];

        if (button !== undefined && size !== undefined) {
          const { x, y } = positionOf(angle, size, elapsedRef.current);

          button.style.translate = `calc(${x}px - 50%) calc(${y}px - 50%)`;
        }
      });
    };

    const measure = () => {
      radii = rings.map((ring) => ({ x: ring.offsetWidth / 2, y: ring.offsetHeight / 2 }));
      paint();
    };

    const tick = (now: number) => {
      if (sky.querySelector(held) === null) {
        elapsedRef.current += Math.min(now - (last ?? now), ORBIT_CONSTANTS.MAX_FRAME_MS);
        paint();
      }

      last = now;
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
        last = null;
      }
    };

    const start = () => {
      if (isMoving && frame === null) {
        frame = requestAnimationFrame(tick);
      }
    };

    measure();
    window.addEventListener('resize', measure);

    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver((entries) => {
            if (entries.at(-1)?.isIntersecting === true) {
              start();
            } else {
              stop();
            }
          });

    if (observer === null) {
      start();
    } else {
      observer.observe(sky);
    }

    return () => {
      stop();
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [orbit, isMoving]);

  return (
    <div
      ref={skyRef}
      className={styles.sky}
      data-naming={isNaming || undefined}
      style={{ '--scale': orbit.scale } as CSSProperties}
    >
      {Array.from({ length: orbit.ringCount }, (_, ring) => (
        <span
          key={ring}
          data-ring
          className={styles.ring}
          style={{ '--emphasis': emphasisOf(ring, orbit.ringCount) } as CSSProperties}
        />
      ))}

      <p className={styles.center} aria-hidden="true">
        {center}
      </p>

      {orbit.skills.map(({ skill, ring }) => (
        <button
          key={skill.name}
          type="button"
          className={styles.skill}
          aria-label={skill.name}
          style={{ '--emphasis': emphasisOf(ring, orbit.ringCount) } as CSSProperties}
          disabled={!lit.includes(skill)}
          onClick={(event) => {
            // A click made with the keyboard has no click count.
            onOpen(skill, event.currentTarget, event.detail > 0);
          }}
          onBlur={(event) => {
            event.currentTarget.removeAttribute('data-returned');
          }}
        >
          <SkillLogo
            skill={skill}
            className={styles.logo}
            fallback={
              <span className={styles.word}>{skill.name}</span>
            }
          />
          <span className={styles.name}>{skill.name}</span>
        </button>
      ))}
    </div>
  );
}
