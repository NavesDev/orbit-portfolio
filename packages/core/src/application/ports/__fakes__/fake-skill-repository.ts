import type { Skill } from '../../../domain/entities/skill.ts';
import type { SkillRelation } from '../../read-models/skill-relation.ts';
import type { SkillUsage } from '../../read-models/skill-usage.ts';
import type { SkillRepository } from '../skill-repository.ts';

/** In-memory `SkillRepository`. `usages` are the rows published work would give. */
export class FakeSkillRepository implements SkillRepository {
  private readonly skills = new Map<string, Skill>();

  constructor(
    skills: readonly Skill[] = [],
    private readonly usages: readonly SkillUsage[] = [],
    private relations: readonly SkillRelation[] = [],
  ) {
    for (const skill of skills) {
      this.skills.set(skill.id, skill);
    }
  }

  listAll(): Promise<Skill[]> {
    return Promise.resolve([...this.skills.values()]);
  }

  listPublishedUsage(): Promise<SkillUsage[]> {
    return Promise.resolve([...this.usages]);
  }

  findById(id: string): Promise<Skill | null> {
    return Promise.resolve(this.skills.get(id) ?? null);
  }

  listRelations(): Promise<SkillRelation[]> {
    return Promise.resolve([...this.relations]);
  }

  listRelatedIds(id: string): Promise<string[]> {
    return Promise.resolve(
      this.relations
        .filter((pair) => pair.includes(id))
        .map(([left, right]) => (left === id ? right : left)),
    );
  }

  save(skill: Skill, relatedIds: readonly string[]): Promise<void> {
    this.skills.set(skill.id, skill);
    this.relations = [
      ...this.relations.filter((pair) => !pair.includes(skill.id)),
      ...relatedIds.map((id): SkillRelation => [skill.id, id]),
    ];
    return Promise.resolve();
  }

  delete(id: string): Promise<void> {
    this.skills.delete(id);
    this.relations = this.relations.filter((pair) => !pair.includes(id));
    return Promise.resolve();
  }
}
