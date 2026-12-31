import type { SkillView } from '@portfolio/core';

import * as ORBIT_CONSTANTS from './constants/orbit';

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

/** How much a ring stands out: 1 at the center, 0 at the edge. */
export function emphasisOf(ring: number, ringCount: number): number {
  return ringCount <= 1 ? 1 : 1 - ring / (ringCount - 1);
}

/** The size of a ring, as a share of the outermost one. */
export function ringShare(ring: number, ringCount: number): number {
  const inner = ORBIT_CONSTANTS.INNER_RADIUS_RATIO;

  return ringCount <= 1 ? 1 : inner + ((1 - inner) * ring) / (ringCount - 1);
}

/** Where a skill is after `elapsedMs`, measured from the center. */
export function positionOf(
  angle: number,
  radii: { readonly x: number; readonly y: number },
  elapsedMs: number,
): { readonly x: number; readonly y: number } {
  const turned = angle + elapsedMs * ORBIT_CONSTANTS.SPEED;

  return { x: Math.cos(turned) * radii.x, y: Math.sin(turned) * radii.y };
}
