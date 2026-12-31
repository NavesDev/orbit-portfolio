import type { Skill } from '../../../domain/entities/skill.ts';
import type { SkillUsage } from '../../read-models/skill-usage.ts';
import type { SkillRepository } from '../skill-repository.ts';

/** In-memory `SkillRepository`. `usages` are the rows published work would give. */
export class FakeSkillRepository implements SkillRepository {
  private readonly skills = new Map<string, Skill>();

  constructor(
    skills: readonly Skill[] = [],
    private readonly usages: readonly SkillUsage[] = [],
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

  save(skill: Skill): Promise<void> {
    this.skills.set(skill.id, skill);
    return Promise.resolve();
  }

  delete(id: string): Promise<void> {
    this.skills.delete(id);
    return Promise.resolve();
  }
}
