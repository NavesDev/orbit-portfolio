import { isSkillCategory, Skill } from '@portfolio/core';

/** A `skills` row (data-model.md § 2). */
export interface SkillRow {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly sort_order: number;
}

export const skillMapper = {
  toDomain(row: SkillRow): Skill {
    if (!isSkillCategory(row.category)) {
      throw new Error(
        `"${row.category}" is not a skill category — the native enum and the domain have drifted apart.`,
      );
    }

    return Skill.create({
      id: row.id,
      name: row.name,
      category: row.category,
      sortOrder: row.sort_order,
    });
  },
};
