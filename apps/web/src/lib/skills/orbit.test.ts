import type { SkillView } from '@portfolio/core';
import { describe, expect, it } from 'vitest';

import * as ORBIT_CONSTANTS from './constants/orbit';
import { buildOrbit, emphasisOf, positionOf, fitOf } from './orbit';

const used = (name: string, times: number): SkillView => ({
  name,
  category: 'backend',
  imageUrl: null,
  related: [],
  usages: Array.from({ length: times }, () => ({
    title: 'Navi',
    projectSlug: 'navi',
    organization: null,
    note: null,
  })),
});

const ringsOf = (skills: SkillView[]) =>
  Object.fromEntries(buildOrbit(skills).skills.map(({ skill, ring }) => [skill.name, ring]));

describe('buildOrbit', () => {
  it('puts the most used skill on the inner ring and the least used on the outer one', () => {
    expect(ringsOf([used('Vercel', 1), used('SQL', 5), used('Java', 3)])).toEqual({
      SQL: 0,
      Java: 1,
      Vercel: 2,
    });
  });

  it('keeps skills with the same use on the same ring', () => {
    expect(ringsOf([used('SQL', 4), used('React', 4), used('Java', 1)])).toEqual({
      SQL: 0,
      React: 0,
      Java: 1,
    });
  });

  it('never makes more rings than fit, and never puts a more used skill further out', () => {
    const { ringCount, skills } = buildOrbit(
      Array.from({ length: 12 }, (_, index) => used(`Skill ${index}`, index + 1)),
    );
    const byUse = [...skills].sort((a, b) => b.skill.usages.length - a.skill.usages.length);
    const rings = byUse.map(({ ring }) => ring);

    expect(ringCount).toBe(ORBIT_CONSTANTS.WIDE_LAYOUT.maxRings);
    expect(rings).toEqual([...rings].sort((a, b) => a - b));
    expect(new Set(rings).size).toBe(ORBIT_CONSTANTS.WIDE_LAYOUT.maxRings);
  });

  it('merges neighbouring counts when fewer rings are asked for', () => {
    const skills = [5, 4, 3, 2, 1].map((times) => used(`${times}`, times));

    expect(
      buildOrbit(skills, ORBIT_CONSTANTS.PHONE_LAYOUT).skills.map(({ ring }) => ring),
    ).toEqual([0, 0, 1, 1, 2]);
  });

  // How many skills share each count, the most used first.
  it.each([[[2, 4, 5, 7, 7]], [[1, 4, 4, 6, 7, 4]], [[5, 4, 6, 7, 4]], [[1, 1, 30]]])(
    'keeps logos from covering each other for a whole turn, with %j',
    (sizes) => {
      const skills = sizes.flatMap((size, index) =>
        Array.from({ length: size }, (_, n) => used(`${index}-${n}`, sizes.length - index)),
      );

      for (const layout of [ORBIT_CONSTANTS.WIDE_LAYOUT, ORBIT_CONSTANTS.PHONE_LAYOUT]) {
        const { skills: placed, ringCount, scale } = buildOrbit(skills, layout);

        expect(scale).toBeLessThanOrEqual(1);
        expect(fitOf(placed, placed, ringCount, layout)).toBeGreaterThanOrEqual(scale);
      }
    },
  );

  it('has nothing to show without skills', () => {
    expect(buildOrbit([])).toEqual({ ringCount: 0, scale: 1, skills: [] });
  });
});

describe('the geometry', () => {
  it('makes a ring stand out less from the center to the edge', () => {
    expect([0, 1, 2].map((ring) => emphasisOf(ring, 3))).toEqual([1, 0.5, 0]);
    expect(emphasisOf(0, 1)).toBe(0.5);
  });

  it('moves a skill along its ring as time passes', () => {
    const radii = { x: 100, y: 50 };

    expect(positionOf(0, radii, 0)).toEqual({ x: 100, y: 0 });
    expect(positionOf(0, radii, 1000).y).toBeGreaterThan(0);
  });
});
