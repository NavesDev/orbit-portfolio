'use client';

import type { Locale } from '@portfolio/core';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { REDUCED_MOTION_QUERY } from '../../constants/media-queries';
import type { SiteContent } from '../../content/types';
import { useContent } from '../../hooks/use-content';
import { useMediaQuery } from '../../hooks/use-media-query';
import { skillsInUse } from '../../lib/api/content-api';
import { pickLogos } from '../../lib/opening/logos';
import { createPlayer, type Player } from '../../lib/opening/player';
import { SkillLogo } from '../skills/skill-logo';
import styles from './opening.module.css';

const loadHead = (canvas: HTMLCanvasElement) =>
  import('../../lib/opening/head-scene').then(({ createHead }) => createHead(canvas));

/**
 * The author's head and the skills around it (FR-47 to FR-49).
 *
 * This renders the logos and hands them to `createPlayer`, which moves them,
 * the head and the words the server rendered. Per-frame values never touch
 * React state.
 *
 * All of it is decoration: the skills have their own section, so the stage is
 * hidden from assistive technology, and a failed request leaves it empty
 * instead of showing an error.
 */
export function Opening({
  content,
  locale,
}: {
  readonly content: SiteContent['hero'];
  readonly locale: Locale;
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<Player | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const isStill = useMediaQuery(REDUCED_MOTION_QUERY);
  const { state } = useContent(skillsInUse(locale));
  const logos = useMemo(
    () => (state.status === 'ready' ? pickLogos(state.data.skills) : []),
    [state],
  );

  // Before the paint, so a hero reached by a link does not flash its headline.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const hero = stage?.parentElement;

    if (!stage || !hero) {
      return;
    }

    // A canvas of its own: a WebGL context that was let go cannot be reused.
    const canvas = document.createElement('canvas');

    canvas.className = styles.head ?? '';
    stage.append(canvas);

    const player = createPlayer({
      hero,
      stage,
      canvas,
      loadHead,
      // `isStill` is still the server's answer in the first effect.
      isStill: window.matchMedia(REDUCED_MOTION_QUERY).matches,
    });

    playerRef.current = player;

    return () => {
      player.stop();
      canvas.remove();
      playerRef.current = null;
    };
  }, [isStill]);

  useEffect(() => {
    playerRef.current?.refresh();
  }, [logos, isStill]);

  useEffect(() => {
    playerRef.current?.setPaused(isPaused);
  }, [isPaused, isStill]);

  return (
    <>
      <div ref={stageRef} className={styles.stage} aria-hidden="true">
        <span className={styles.pulse} />
        {logos.map((skill) => (
          <span key={skill.name} data-logo className={styles.logo}>
            <SkillLogo skill={skill} className={styles.image} />
          </span>
        ))}
      </div>

      <button
        type="button"
        className={styles.pause}
        aria-label={isPaused ? content.playLabel : content.pauseLabel}
        onClick={() => {
          setIsPaused((current) => !current);
        }}
      >
        {isPaused ? content.play : content.pause}
      </button>
    </>
  );
}
