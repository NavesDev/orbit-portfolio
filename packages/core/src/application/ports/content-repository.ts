import type { SkillLink } from '../read-models/skill-link.ts';

/** What managing any resource needs. Drafts are included: this is the author's view. */
export interface ContentRepository<Item> {
  listAll(): Promise<Item[]>;
  findById(id: string): Promise<Item | null>;
  delete(id: string): Promise<void>;
}

/**
 * An aggregate root that owns skill links.
 *
 * `save` takes the complete list and replaces what was stored, atomically with
 * the root. Two failures only storage can see, a taken unique value and an
 * unknown skill, are thrown as `ContentConflictError` and `InvalidContentError`.
 */
export interface SkillLinkedRepository<Item> extends ContentRepository<Item> {
  listSkillLinks(id: string): Promise<SkillLink[]>;
  save(item: Item, links: readonly SkillLink[]): Promise<void>;
}
