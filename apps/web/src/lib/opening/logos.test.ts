import type { SkillView } from '@portfolio/core';
import { describe, expect, it } from 'vitest';

import * as LOGOS_CONSTANTS from './constants/logos';
import { pickLogos } from './logos';

const skill = (name: string, uses: number, imageUrl: string | null = `/skills/${name}.png`) =>
  ({
    name,
    category: 'backend',
    imageUrl,
    related: [],
    usages: Array.from({ length: uses }, () => ({
      title: name,
      projectSlug: null,
      organization: null,
      note: null,
    })),
  }) satisfies SkillView;

describe('pickLogos', () => {
  it('takes the most used skills first, and only those with a logo', () => {
    const picked = pickLogos([skill('a', 1), skill('b', 3), skill('c', 9, null), skill('d', 2)]);

    expect(picked.map(({ name }) => name)).toEqual(['b', 'd', 'a']);
  });

  it('stops at what fits around the head', () => {
    const many = Array.from({ length: 30 }, (_, index) => skill(`s${index}`, index));

    expect(pickLogos(many)).toHaveLength(LOGOS_CONSTANTS.MOST_LOGOS);
  });
});
