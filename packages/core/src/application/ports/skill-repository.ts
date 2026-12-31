import type { Skill } from '../../domain/entities/skill.ts';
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
  save(skill: Skill): Promise<void>;
}
