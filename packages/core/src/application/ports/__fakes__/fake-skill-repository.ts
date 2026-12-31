import type { Skill } from '../../../domain/entities/skill.ts';
import type { SkillRepository } from '../skill-repository.ts';

/** In-memory `SkillRepository`. `usedIds` are the skills published work uses. */
export class FakeSkillRepository implements SkillRepository {
  private readonly skills = new Map<string, Skill>();

  constructor(
    skills: readonly Skill[] = [],
    private readonly usedIds: ReadonlySet<string> = new Set(),
  ) {
    for (const skill of skills) {
      this.skills.set(skill.id, skill);
    }
  }

  listAll(): Promise<Skill[]> {
    return Promise.resolve([...this.skills.values()]);
  }

  listInPublishedUse(): Promise<Skill[]> {
    return Promise.resolve([...this.skills.values()].filter((skill) => this.usedIds.has(skill.id)));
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
