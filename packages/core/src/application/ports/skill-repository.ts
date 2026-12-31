import type { Skill } from '../../domain/entities/skill.ts';
import type { ContentRepository } from './content-repository.ts';

/**
 * Persistence for the technology taxonomy.
 *
 * `listInPublishedUse` exists because a skill used only by a draft must not
 * appear in public (FR-43). `delete` rejects a skill still in use with
 * `ContentConflictError`.
 */
export interface SkillRepository extends ContentRepository<Skill> {
  listInPublishedUse(): Promise<Skill[]>;
  save(skill: Skill): Promise<void>;
}
