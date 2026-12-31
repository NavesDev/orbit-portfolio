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
  /** What the logos are scaled by, so that none covers another. At most 1. */
  readonly scale: number;
  readonly skills: readonly OrbitingSkill[];
}

interface Placed {
  readonly ring: number;
  readonly angle: number;
}

/**
 * Gives each skill its ring (FR-20): the more it is used, the closer to the
 * center, and the same use is the same ring. When there are more different
 * counts than rings, neighbouring counts share one.
 */
export function buildOrbit(
  skills: readonly SkillView[],
  layout: ORBIT_CONSTANTS.OrbitLayout = ORBIT_CONSTANTS.WIDE_LAYOUT,
): Orbit {
  const counts = [...new Set(skills.map((skill) => skill.usages.length))].sort(
    (left, right) => right - left,
  );
  const ringCount = Math.min(counts.length, layout.maxRings);
  const rings = Array.from({ length: ringCount }, (): SkillView[] => []);

  for (const skill of skills) {
    const rank = counts.indexOf(skill.usages.length);

    rings[Math.floor((rank * ringCount) / counts.length)]?.push(skill);
  }

  const orbiting: OrbitingSkill[] = [];

  rings.forEach((members, ring) => {
    const gap = ORBIT_CONSTANTS.FULL_TURN / members.length;
    const offset = bestOffset(orbiting, members.length, ring, ringCount, layout);

    orbiting.push(
      ...members.map((skill, position) => ({ skill, ring, angle: offset + position * gap })),
    );
  });

  return {
    ringCount,
    skills: orbiting,
    scale: Math.min(1, fitOf(orbiting, orbiting, ringCount, layout) * ORBIT_CONSTANTS.FILL),
  };
}

/** How far to turn a ring so its logos stay clear of the rings inside it. */
function bestOffset(
  placed: readonly Placed[],
  size: number,
  ring: number,
  ringCount: number,
  layout: ORBIT_CONSTANTS.OrbitLayout,
): number {
  const gap = ORBIT_CONSTANTS.FULL_TURN / size;
  let best = { offset: 0, fit: -Infinity };

  if (placed.length === 0) {
    return best.offset;
  }

  for (let attempt = 0; attempt < ORBIT_CONSTANTS.OFFSET_TRIES; attempt += 1) {
    const offset = (attempt / ORBIT_CONSTANTS.OFFSET_TRIES) * gap;
    const members = Array.from({ length: size }, (_, index) => ({
      ring,
      angle: offset + index * gap,
    }));
    const fit = fitOf(members, placed, ringCount, layout);

    if (fit > best.fit) {
      best = { offset, fit };
    }
  }

  return best.offset;
}

/**
 * How large two sets of logos could be, as a share of their size, before any two
 * meet in a whole turn. Below 1, they cover each other.
 */
export function fitOf(
  members: readonly Placed[],
  others: readonly Placed[],
  ringCount: number,
  layout: ORBIT_CONSTANTS.OrbitLayout,
): number {
  let fit = Infinity;

  const at = ({ ring, angle }: Placed, space: ORBIT_CONSTANTS.OrbitSpace, turn: number) => {
    const emphasis = emphasisOf(ring, ringCount);
    const share = (1 - (1 - layout.first) * emphasis) / 2;

    return {
      x: Math.cos(angle + turn) * space.width * share,
      y: Math.sin(angle + turn) * space.height * share,
      half: (space.outer + (space.inner - space.outer) * emphasis) / 2,
    };
  };

  for (const space of layout.spaces) {
    for (let sample = 0; sample < ORBIT_CONSTANTS.TURN_SAMPLES; sample += 1) {
      const turn = (sample / ORBIT_CONSTANTS.TURN_SAMPLES) * ORBIT_CONSTANTS.FULL_TURN;
      const placed = others.map((other) => ({ other, spot: at(other, space, turn) }));

      for (const member of members) {
        const one = at(member, space, turn);

        for (const { other, spot } of placed) {
          if (other === member) {
            continue;
          }

          // Logos stay upright as they orbit, so two are apart once either axis is.
          const distance = Math.max(Math.abs(one.x - spot.x), Math.abs(one.y - spot.y));

          fit = Math.min(fit, distance / (one.half + spot.half));
        }
      }
    }
  }

  return fit;
}

/**
 * How much a ring stands out: 1 at the center, 0 at the edge. A ring on its own
 * sits halfway. The stylesheet derives the size of the ring from it too.
 */
export function emphasisOf(ring: number, ringCount: number): number {
  return ringCount <= 1 ? 0.5 : 1 - ring / (ringCount - 1);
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
