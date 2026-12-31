import { SKILL_NAME_MAX_LENGTH } from '../constants/text-budgets.ts';
import { isSkillCategory, type SkillCategory } from '../enums/skill-category.ts';
import { InvalidSkillError, SKILL_VIOLATIONS } from '../errors/invalid-skill-error.ts';
import type { ImageUrl } from '../value-objects/image-url.ts';
import { Entity, type EntityProperties } from './entity.ts';

export interface SkillProperties extends EntityProperties {
  readonly name: string;
  readonly category: SkillCategory;
  /** The logo. Without one, the skill is shown by name. */
  readonly imageUrl: ImageUrl | null;
  readonly sortOrder: number;
}

/**
 * A technology the author uses (data-model.md § 2).
 *
 * It has no published flag: a skill is visible only through the published work
 * that uses it. Its name is a proper noun and is not translated (FR-35).
 */
export class Skill extends Entity<SkillProperties> {
  private constructor(properties: SkillProperties) {
    super(properties);
  }

  static create(properties: SkillProperties): Skill {
    const { name, category, sortOrder } = properties;

    if (typeof name !== 'string' || name.trim().length === 0) {
      throw new InvalidSkillError(SKILL_VIOLATIONS.MISSING_NAME, 'A skill needs a name.');
    }

    if (name.trim().length > SKILL_NAME_MAX_LENGTH) {
      throw new InvalidSkillError(
        SKILL_VIOLATIONS.NAME_OVER_BUDGET,
        `A skill name may not exceed ${SKILL_NAME_MAX_LENGTH} characters.`,
      );
    }

    if (!isSkillCategory(category)) {
      throw new InvalidSkillError(
        SKILL_VIOLATIONS.UNKNOWN_CATEGORY,
        `"${String(category)}" is not a skill category.`,
      );
    }

    if (!Number.isInteger(sortOrder)) {
      throw new InvalidSkillError(
        SKILL_VIOLATIONS.SORT_ORDER_NOT_AN_INTEGER,
        'A sort order must be an integer.',
      );
    }

    return new Skill({ ...properties, name: name.trim() });
  }

  get name(): string {
    return this.properties.name;
  }

  get category(): SkillCategory {
    return this.properties.category;
  }

  get imageUrl(): ImageUrl | null {
    return this.properties.imageUrl;
  }

  get sortOrder(): number {
    return this.properties.sortOrder;
  }
}
