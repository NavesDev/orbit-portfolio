import type { SkillView } from '@portfolio/core';
import { describe, expect, it } from 'vitest';

import { searchSkills } from './search';

const skill = (name: string, related: string[] = []): SkillView => ({
  name,
  category: 'backend',
  imageUrl: null,
  related,
  usages: [],
});

const SKILLS = [
  skill('TypeScript'),
  skill('Next.js'),
  skill('JUnit', ['Java', 'TDD']),
  skill('Java', ['JUnit']),
  skill('JavaScript', ['TypeScript']),
];

const search = (query: string) => {
  const result = searchSkills(SKILLS, query);

  return result && [result.found, result.related].map((skills) => skills.map(({ name }) => name));
};

describe('searchSkills', () => {
  it('ignores case, accents and punctuation', () => {
    expect(search('NEXTJS')?.[0]).toEqual(['Next.js']);
    expect(search(' jáva ')?.[0]).toEqual(['Java', 'JavaScript']);
  });

  it('puts names that start with the query first', () => {
    expect(search('script')?.[0]).toEqual(['TypeScript', 'JavaScript']);
    expect(search('j')?.[0]).toEqual(['JUnit', 'Java', 'JavaScript', 'Next.js']);
  });

  it('adds what goes with the found skills, without repeating them', () => {
    expect(search('java')).toEqual([
      ['Java', 'JavaScript'],
      ['TypeScript', 'JUnit'],
    ]);
  });

  it('finds nothing for an unknown name, and does not search for nothing', () => {
    expect(search('cobol')).toEqual([[], []]);
    expect(search(' . ')).toBeNull();
  });
});
