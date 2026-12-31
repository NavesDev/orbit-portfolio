import { describe, expect, it } from 'vitest';

import { SKILL_NAME_MAX_LENGTH } from '../constants/text-budgets.ts';
import { InvalidSkillError, SKILL_VIOLATIONS } from '../errors/invalid-skill-error.ts';
import { Skill, type SkillProperties } from './skill.ts';

const VALID: SkillProperties = { id: 'next', name: 'Next.js', category: 'frontend', imageUrl: null, sortOrder: 0 };

function violationOf(overrides: Partial<SkillProperties>): string {
  try {
    Skill.create({ ...VALID, ...overrides });
  } catch (error) {
    if (error instanceof InvalidSkillError) {
      return error.violation;
    }

    throw error;
  }

  throw new Error('Expected the skill to be rejected, and it was not.');
}

describe('Skill', () => {
  it('trims its name', () => {
    expect(Skill.create({ ...VALID, name: '  Next.js ' }).name).toBe('Next.js');
  });

  it.each([
    [{ name: '  ' }, SKILL_VIOLATIONS.MISSING_NAME],
    [{ name: 'a'.repeat(SKILL_NAME_MAX_LENGTH + 1) }, SKILL_VIOLATIONS.NAME_OVER_BUDGET],
    [{ category: 'cooking' as never }, SKILL_VIOLATIONS.UNKNOWN_CATEGORY],
    [{ sortOrder: 0.5 }, SKILL_VIOLATIONS.SORT_ORDER_NOT_AN_INTEGER],
  ])('rejects %o', (overrides, violation) => {
    expect(violationOf(overrides)).toBe(violation);
  });
});
