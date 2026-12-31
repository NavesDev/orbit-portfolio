import type { SkillCategory } from '../../domain/enums/skill-category.ts';

export interface SkillUsageView {
  readonly title: string;
  /** Names the project's page. `null` for a timeline entry. */
  readonly projectSlug: string | null;
  /** `null` for a project. */
  readonly organization: string | null;
  readonly note: string | null;
}

export interface SkillView {
  readonly name: string;
  readonly category: SkillCategory;
  readonly imageUrl: string | null;
  /** Names of the skills that go with this one, the most used first. */
  readonly related: readonly string[];
  /** Never empty. Its length is how much the skill is used (FR-20). */
  readonly usages: readonly SkillUsageView[];
}
