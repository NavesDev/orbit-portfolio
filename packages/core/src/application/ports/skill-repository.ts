import type { Skill } from '../../domain/entities/skill.ts';
import type { SkillRelation } from '../read-models/skill-relation.ts';
import type { SkillUsage } from '../read-models/skill-usage.ts';
import type { ContentRepository } from './content-repository.ts';

/**
 * Persistence for the technology taxonomy.
 *
 * `listPublishedUsage` leaves drafts out, so a skill only a draft uses does not
 * appear in public (FR-43). Projects come first, then timeline entries, each in
 * the order the site lists them. `delete` rejects a skill still in use with
 * `ContentConflictError`.
 */
export interface SkillRepository extends ContentRepository<Skill> {
  listPublishedUsage(): Promise<SkillUsage[]>;
  /** Every pair of related skills, drafts included, each pair once. */
  listRelations(): Promise<SkillRelation[]>;
  /** The skills related to this one, whichever side the relation was made from. */
  listRelatedIds(id: string): Promise<string[]>;
  /**
   * `relatedIds` is the complete list and replaces what was stored, atomically
   * with the skill. An unknown id is rejected with `InvalidContentError`.
   */
  save(skill: Skill, relatedIds: readonly string[]): Promise<void>;
}
