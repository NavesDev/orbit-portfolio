import type { Skill } from '../../../domain/entities/skill.ts';
import type { Locale } from '../../../domain/enums/locale.ts';
import type { SkillUsageView, SkillView } from '../../dto/skill-view.ts';
import type { SkillRepository } from '../../ports/skill-repository.ts';

export interface ListSkillsOutput {
  readonly skills: readonly SkillView[];
}

/** The skills published work uses, the most used first (FR-16 to FR-20, FR-43). */
export class ListSkills {
  constructor(private readonly repository: SkillRepository) {}

  async execute(locale: Locale): Promise<ListSkillsOutput> {
    const used = new Map<string, { skill: Skill; usages: SkillUsageView[] }>();

    for (const usage of await this.repository.listPublishedUsage()) {
      const { skill } = usage;
      const entry = used.get(skill.id) ?? { skill, usages: [] };

      entry.usages.push({
        title: usage.title.resolve(locale),
        projectSlug: usage.projectSlug,
        organization: usage.organization,
        note: usage.usageNote?.resolve(locale) ?? null,
      });
      used.set(skill.id, entry);
    }

    const skills = [...used.values()].sort(
      (left, right) =>
        right.usages.length - left.usages.length ||
        left.skill.sortOrder - right.skill.sortOrder ||
        left.skill.name.localeCompare(right.skill.name),
    );

    const relations = await this.repository.listRelations();
    const pairs = new Set(relations.flatMap(([one, other]) => [`${one} ${other}`, `${other} ${one}`]));

    return {
      skills: skills.map(({ skill, usages }) => ({
        name: skill.name,
        category: skill.category,
        imageUrl: skill.imageUrl?.toString() ?? null,
        // Looked up among the skills in use, so an unused one never shows (FR-43).
        related: skills
          .filter((other) => pairs.has(`${skill.id} ${other.skill.id}`))
          .map((other) => other.skill.name),
        usages,
      })),
    };
  }
}
