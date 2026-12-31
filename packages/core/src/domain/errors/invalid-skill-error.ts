import { DomainError } from './domain-error.ts';

export const SKILL_VIOLATIONS = {
  MISSING_NAME: 'missing-name',
  NAME_OVER_BUDGET: 'name-over-budget',
  UNKNOWN_CATEGORY: 'unknown-category',
  SORT_ORDER_NOT_AN_INTEGER: 'sort-order-not-an-integer',
} as const;

export type SkillViolation = (typeof SKILL_VIOLATIONS)[keyof typeof SKILL_VIOLATIONS];

export class InvalidSkillError extends DomainError {
  readonly violation: SkillViolation;

  constructor(violation: SkillViolation, message: string) {
    super(message);
    this.violation = violation;
  }
}
