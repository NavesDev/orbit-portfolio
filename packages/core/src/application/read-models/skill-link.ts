import type { LocalizedText } from '../../domain/value-objects/localized-text.ts';

/** One row of a skill join table, seen from the root that owns it. */
export interface SkillLink {
  readonly skillId: string;
  readonly usageNote: LocalizedText | null;
}
