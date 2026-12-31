import type { Skill } from '../../domain/entities/skill.ts';
import type { LocalizedText } from '../../domain/value-objects/localized-text.ts';

/**
 * One place where published content uses a skill: a row of either join table,
 * joined to both of its sides (FR-17, FR-18).
 */
export interface SkillUsage {
  readonly skill: Skill;
  readonly title: LocalizedText;
  /** The project's slug. `null` for a timeline entry, which has no page. */
  readonly projectSlug: string | null;
  /** Where a timeline entry took place. `null` for a project. */
  readonly organization: string | null;
  readonly usageNote: LocalizedText | null;
}
