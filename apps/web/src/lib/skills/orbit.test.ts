import type { SkillView } from '@portfolio/core';
import { describe, expect, it } from 'vitest';

import * as ORBIT_CONSTANTS from './constants/orbit';
import { buildOrbit, emphasisOf, positionOf, ringShare } from './orbit';

const used = (name: string, times: number): SkillView => ({
  name,
  category: 'backend',
  imageUrl: null,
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

    expect(ringCount).toBe(ORBIT_CONSTANTS.MAX_RINGS);
    expect(rings).toEqual([...rings].sort((a, b) => a - b));
    expect(new Set(rings).size).toBe(ORBIT_CONSTANTS.MAX_RINGS);
  });

  it('has nothing to show without skills', () => {
    expect(buildOrbit([])).toEqual({ ringCount: 0, skills: [] });
  });
});

describe('the geometry', () => {
  it('makes rings grow, and stand out less, from the center to the edge', () => {
    expect([0, 1, 2].map((ring) => emphasisOf(ring, 3))).toEqual([1, 0.5, 0]);
    expect(ringShare(0, 3)).toBe(ORBIT_CONSTANTS.INNER_RADIUS_RATIO);
    expect(ringShare(1, 3)).toBeCloseTo(0.65);
    expect(ringShare(2, 3)).toBe(1);
  });

  it('uses the whole space, and stands out, when there is one ring', () => {
    expect([emphasisOf(0, 1), ringShare(0, 1)]).toEqual([1, 1]);
  });

  it('moves a skill along its ring as time passes', () => {
    const radii = { x: 100, y: 50 };

    expect(positionOf(0, radii, 0)).toEqual({ x: 100, y: 0 });
    expect(positionOf(0, radii, 1000).y).toBeGreaterThan(0);
  });
});
