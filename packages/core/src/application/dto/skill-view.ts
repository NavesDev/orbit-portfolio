import type { SkillCategory } from '../../domain/enums/skill-category.ts';

export interface SkillView {
  readonly name: string;
  readonly category: SkillCategory;
}
