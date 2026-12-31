import type { SkillView } from '../../dto/skill-view.ts';
import type { SkillRepository } from '../../ports/skill-repository.ts';

export interface ListSkillsOutput {
  readonly skills: readonly SkillView[];
}

/** The skills published work uses (FR-43). No locale: a skill name is a proper noun. */
export class ListSkills {
  constructor(private readonly repository: SkillRepository) {}

  async execute(): Promise<ListSkillsOutput> {
    const skills = [...(await this.repository.listInPublishedUse())].sort(
      (left, right) => left.sortOrder - right.sortOrder || left.name.localeCompare(right.name),
    );

    return { skills: skills.map(({ name, category }) => ({ name, category })) };
  }
}
