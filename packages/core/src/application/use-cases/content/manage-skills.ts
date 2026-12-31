import { Skill } from '../../../domain/entities/skill.ts';
import { isSkillCategory } from '../../../domain/enums/skill-category.ts';
import type { SkillContent } from '../../dto/content.ts';
import type { IdGenerator } from '../../ports/id-generator.ts';
import type { SkillRepository } from '../../ports/skill-repository.ts';
import { field } from './fields.ts';
import { ManageContent } from './manage-content.ts';

export class ManageSkills extends ManageContent<Skill, SkillContent> {
  protected readonly resource = 'skill';

  constructor(
    private readonly skills: SkillRepository,
    ids: IdGenerator,
  ) {
    super(skills, ids);
  }

  protected defaults(): Partial<SkillContent> {
    return { sortOrder: 0 };
  }

  /** A skill has no draft state: published work is what makes it visible. */
  protected enforcedOnCreate(): Partial<SkillContent> {
    return {};
  }

  protected build(id: string, content: SkillContent): Skill {
    const rejected = !isSkillCategory(content.category)
      ? 'category'
      : Number.isInteger(content.sortOrder)
        ? 'name'
        : 'sortOrder';

    return field(rejected, () => Skill.create({ id, ...content }));
  }

  protected persist(skill: Skill): Promise<void> {
    return this.skills.save(skill);
  }

  protected toContent(skill: Skill): Promise<SkillContent> {
    return Promise.resolve({
      name: skill.name,
      category: skill.category,
      sortOrder: skill.sortOrder,
    });
  }

  protected nameOf(skill: Skill): string {
    return skill.name;
  }
}
