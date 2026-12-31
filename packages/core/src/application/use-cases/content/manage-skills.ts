import { Skill } from '../../../domain/entities/skill.ts';
import { isSkillCategory } from '../../../domain/enums/skill-category.ts';
import { ImageUrl } from '../../../domain/value-objects/image-url.ts';
import type { SkillContent } from '../../dto/content.ts';
import { InvalidContentError } from '../../errors/invalid-content-error.ts';
import type { IdGenerator } from '../../ports/id-generator.ts';
import type { SkillRepository } from '../../ports/skill-repository.ts';
import { field, optional } from './fields.ts';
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
    return { imageUrl: null, relatedSkillIds: [], sortOrder: 0 };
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

    checkRelated(id, content.relatedSkillIds);

    const imageUrl = optional('imageUrl', content.imageUrl, ImageUrl.create);

    const { name, category, sortOrder } = content;

    return field(rejected, () => Skill.create({ id, name, category, imageUrl, sortOrder }));
  }

  protected persist(skill: Skill, content: SkillContent): Promise<void> {
    return this.skills.save(skill, content.relatedSkillIds);
  }

  protected async toContent(skill: Skill): Promise<SkillContent> {
    return {
      name: skill.name,
      category: skill.category,
      imageUrl: skill.imageUrl?.toString() ?? null,
      relatedSkillIds: await this.skills.listRelatedIds(skill.id),
      sortOrder: skill.sortOrder,
    };
  }

  protected nameOf(skill: Skill): string {
    return skill.name;
  }
}

function checkRelated(id: string, relatedIds: readonly string[]): void {
  const related = new Set(relatedIds.map((relatedId) => relatedId.toLowerCase()));

  if (related.has(id.toLowerCase())) {
    throw new InvalidContentError('relatedSkillIds', 'A skill cannot be related to itself.');
  }

  if (related.size !== relatedIds.length) {
    throw new InvalidContentError('relatedSkillIds', 'Each skill may be listed only once.');
  }
}
