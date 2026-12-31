import type { SkillView } from '@portfolio/core';

import * as ORBIT_CONSTANTS from './constants/orbit';

export interface OrbitSize {
  readonly width: number;
  readonly height: number;
}

export interface OrbitingSkill {
  readonly skill: SkillView;
  /** 0 is the innermost ring. */
  readonly ring: number;
  readonly angle: number;
}

export interface Orbit {
  readonly ringCount: number;
  readonly skills: readonly OrbitingSkill[];
}

/**
 * Gives each skill its ring (FR-20): the more it is used, the closer to the
 * center, and the same use is the same ring. When there are more different
 * counts than rings, neighbouring counts share one.
 */
export function buildOrbit(skills: readonly SkillView[]): Orbit {
  const counts = [...new Set(skills.map((skill) => skill.usages.length))].sort(
    (left, right) => right - left,
  );
  const ringCount = Math.min(counts.length, ORBIT_CONSTANTS.MAX_RINGS);
  const rings = Array.from({ length: ringCount }, (): SkillView[] => []);

  for (const skill of skills) {
    const rank = counts.indexOf(skill.usages.length);

    rings[Math.floor((rank * ringCount) / counts.length)]?.push(skill);
  }

  return {
    ringCount,
    skills: rings.flatMap((members, ring) =>
      members.map((skill, position) => ({
        skill,
        ring,
        angle:
          (position / members.length) * ORBIT_CONSTANTS.FULL_TURN +
          ring * ORBIT_CONSTANTS.RING_OFFSET,
      })),
    ),
  };
}

export function ringRadii(
  ring: number,
  ringCount: number,
  size: OrbitSize,
  edge: { readonly x: number; readonly y: number },
): { readonly x: number; readonly y: number } {
  const inner = ORBIT_CONSTANTS.INNER_RADIUS_RATIO;
  const share = ringCount === 1 ? 1 : inner + ((1 - inner) * ring) / (ringCount - 1);

  return {
    x: Math.max(0, size.width / 2 - edge.x) * share,
    y: Math.max(0, size.height / 2 - edge.y) * share,
  };
}

/** Where a skill is after `elapsedMs`, and how near the viewer: 0 at the back, 1 in front. */
export function positionOf(
  angle: number,
  radii: { readonly x: number; readonly y: number },
  size: OrbitSize,
  elapsedMs: number,
): { readonly x: number; readonly y: number; readonly nearness: number } {
  const turned = angle + elapsedMs * ORBIT_CONSTANTS.SPEED;

  return {
    x: size.width / 2 + Math.cos(turned) * radii.x,
    y: size.height / 2 + Math.sin(turned) * radii.y,
    nearness: (Math.sin(turned) + 1) / 2,
  };
}
