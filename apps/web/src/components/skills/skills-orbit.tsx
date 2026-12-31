'use client';

import type { SkillCategory, SkillView } from '@portfolio/core';
import { useEffect, useRef } from 'react';

import * as ORBIT_CONSTANTS from '../../lib/skills/constants/orbit';
import { type Orbit, positionOf, ringRadii } from '../../lib/skills/orbit';
import * as SKILLS_CONSTANTS from './constants/skills';
import styles from './skills-section.module.css';

/**
 * The rings and what turns on them (FR-19, FR-20).
 *
 * The rings are drawn on a canvas and each skill is a real button moved over
 * it, so a pointer, a finger and a keyboard all reach it without hit testing.
 * On a narrow screen the canvas draws dots in place of the buttons.
 *
 * The loop stops while the orbit is off screen, and waits while a skill is
 * hovered or has keyboard focus: nobody should have to chase a button.
 */
export function SkillsOrbit({
  orbit,
  active,
  center,
  isNarrow,
  isMoving,
  onOpen,
}: {
  readonly orbit: Orbit;
  readonly active: SkillCategory | null;
  readonly center: string;
  readonly isNarrow: boolean;
  readonly isMoving: boolean;
  readonly onOpen: (skill: SkillView, trigger: HTMLButtonElement) => void;
}) {
  const skyRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const buttonsRef = useRef(new Map<string, HTMLButtonElement>());
  const elapsedRef = useRef(0);

  useEffect(() => {
    const sky = skyRef.current;
    const canvas = canvasRef.current;

    if (sky === null || canvas === null) {
      return;
    }

    const context = canvas.getContext('2d');
    const palette = getComputedStyle(sky);
    const color = (name: string) => palette.getPropertyValue(name).trim();
    const colors = { line: color('--line-strong'), dot: color('--ink-faint'), active: color('--blue') };
    const edge = isNarrow ? ORBIT_CONSTANTS.EDGE_NARROW : ORBIT_CONSTANTS.EDGE;
    let size = { width: 0, height: 0 };
    let frame: number | null = null;
    let last: number | null = null;

    const paint = () => {
      const radii = Array.from({ length: orbit.ringCount }, (_, ring) =>
        ringRadii(ring, orbit.ringCount, size, edge),
      );

      context?.clearRect(0, 0, size.width, size.height);

      for (const { x, y } of radii) {
        context?.beginPath();
        context?.ellipse(size.width / 2, size.height / 2, x, y, 0, 0, ORBIT_CONSTANTS.FULL_TURN);
        context?.stroke();
      }

      for (const item of orbit.skills) {
        const ring = radii[item.ring];

        if (ring === undefined) {
          continue;
        }

        const { x, y, nearness } = positionOf(item.angle, ring, size, elapsedRef.current);
        const isActive = item.skill.category === active;
        const button = buttonsRef.current.get(item.skill.name);

        if (button !== undefined) {
          const { FAR_SCALE, FAR_OPACITY } = ORBIT_CONSTANTS;
          const isFull = isActive || active !== null;

          button.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${FAR_SCALE + nearness * (1 - FAR_SCALE)})`;
          button.style.opacity = String(isFull ? 1 : FAR_OPACITY + nearness * (1 - FAR_OPACITY));
          button.style.zIndex = String(Math.round(nearness * 10) + (isActive ? 11 : 0));
        } else if (context !== null) {
          context.beginPath();
          context.arc(
            x,
            y,
            isActive ? ORBIT_CONSTANTS.DOT_RADIUS_ACTIVE : ORBIT_CONSTANTS.DOT_RADIUS,
            0,
            ORBIT_CONSTANTS.FULL_TURN,
          );
          context.fillStyle = isActive ? colors.active : colors.dot;
          context.fill();
        }
      }
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, SKILLS_CONSTANTS.MAX_PIXEL_RATIO);

      size = { width: sky.clientWidth, height: sky.clientHeight };
      canvas.width = size.width * ratio;
      canvas.height = size.height * ratio;

      // Resizing a canvas resets its context.
      if (context !== null) {
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        context.strokeStyle = colors.line;
        context.lineWidth = ORBIT_CONSTANTS.LINE_WIDTH;
      }

      paint();
    };

    const tick = (now: number) => {
      if (sky.querySelector('button:hover, button:focus-visible') === null) {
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

    resize();
    window.addEventListener('resize', resize);

    if (typeof IntersectionObserver === 'undefined') {
      start();

      return () => {
        stop();
        window.removeEventListener('resize', resize);
      };
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.at(-1)?.isIntersecting === true) {
        start();
      } else {
        stop();
      }
    });

    observer.observe(sky);

    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [orbit, active, isNarrow, isMoving]);

  return (
    <div ref={skyRef} className={styles.sky}>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      <p className={styles.center} aria-hidden="true">
        {center}
      </p>

      {isNarrow
        ? null
        : orbit.skills.map(({ skill }) => (
            <button
              key={skill.name}
              ref={(button) => {
                if (button !== null) {
                  buttonsRef.current.set(skill.name, button);
                }

                return () => {
                  buttonsRef.current.delete(skill.name);
                };
              }}
              type="button"
              className={styles.skill}
              disabled={active !== null && skill.category !== active}
              onClick={(event) => {
                onOpen(skill, event.currentTarget);
              }}
            >
              {skill.name}
            </button>
          ))}
    </div>
  );
}
