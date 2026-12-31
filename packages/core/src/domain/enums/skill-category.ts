/** The rings of the skills section — the `skill_category` native enum, in one list. */
export const SKILL_CATEGORIES = ['frontend', 'backend', 'tooling', 'data'] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export function isSkillCategory(value: unknown): value is SkillCategory {
  return typeof value === 'string' && (SKILL_CATEGORIES as readonly string[]).includes(value);
}
