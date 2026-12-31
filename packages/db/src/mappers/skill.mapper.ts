import { ImageUrl, isSkillCategory, Skill } from '@portfolio/core';

/** A `skills` row (data-model.md § 2). */
export interface SkillRow {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly image_url: string | null;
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
      imageUrl: row.image_url === null ? null : ImageUrl.create(row.image_url),
      sortOrder: row.sort_order,
    });
  },
};
