import type { SkillView } from '@portfolio/core';
import { describe, expect, it } from 'vitest';

import * as ORBIT_CONSTANTS from './constants/orbit';
import { buildOrbit, positionOf, ringRadii } from './orbit';

const used = (name: string, times: number): SkillView => ({
  name,
  category: 'backend',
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
  const size = { width: 1000, height: 500 };
  const edge = { x: 50, y: 25 };

  it('grows the rings from the center to the edge', () => {
    const widths = [0, 1, 2].map((ring) => ringRadii(ring, 3, size, edge).x);

    expect(widths).toEqual([...widths].sort((a, b) => a - b));
    expect(widths.at(-1)).toBe(450);
  });

  it('moves a skill along its ring as time passes', () => {
    const radii = { x: 100, y: 50 };
    const start = positionOf(0, radii, size, 0);

    expect(start).toEqual({ x: 600, y: 250, nearness: 0.5 });
    expect(positionOf(0, radii, size, 1000).y).toBeGreaterThan(start.y);
  });
});
