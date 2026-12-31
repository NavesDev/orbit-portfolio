import {
  CATEGORY_MAX_LENGTH,
  DESCRIPTION_MAX_LENGTH,
  TAG_MAX_LENGTH,
  TAGS_MAX_ITEMS,
  TITLE_MAX_LENGTH,
} from '../../../domain/constants/text-budgets.ts';
import { Project } from '../../../domain/entities/project.ts';
import { DateRange } from '../../../domain/value-objects/date-range.ts';
import { IconSvg } from '../../../domain/value-objects/icon-svg.ts';
import { ImageUrl } from '../../../domain/value-objects/image-url.ts';
import { LocalizedTagList } from '../../../domain/value-objects/localized-tag-list.ts';
import { LocalizedText } from '../../../domain/value-objects/localized-text.ts';
import { ProgressPercent } from '../../../domain/value-objects/progress-percent.ts';
import { Slug } from '../../../domain/value-objects/slug.ts';
import { Url } from '../../../domain/value-objects/url.ts';
import type { ProjectContent } from '../../dto/content.ts';
import { ContentConflictError } from '../../errors/content-conflict-error.ts';
import type { IdGenerator } from '../../ports/id-generator.ts';
import type { ProjectRepository } from '../../ports/project-repository.ts';
import { field, fromSkillLinks, optional, toSkillLinks } from './fields.ts';
import { ManageContent } from './manage-content.ts';

export class ManageProjects extends ManageContent<Project, ProjectContent> {
  protected readonly resource = 'project';

  constructor(
    private readonly projects: ProjectRepository,
    ids: IdGenerator,
  ) {
    super(projects, ids);
  }

  protected defaults(): Partial<ProjectContent> {
    return {
      category: null,
      description: null,
      tags: null,
      repoUrl: null,
      liveUrl: null,
      progressPercent: null,
      startedOn: null,
      endedOn: null,
      visualSvg: null,
      imageUrl: null,
      hoverImageUrl: null,
      isFeatured: false,
      sortOrder: 0,
      skills: [],
    };
  }

  protected enforcedOnCreate(): Partial<ProjectContent> {
    return { isPublished: false };
  }

  /** A published address may already be shared. See sprint-03 U-4. */
  protected override checkChange(before: ProjectContent, after: ProjectContent): void {
    if (before.isPublished && before.slug !== after.slug) {
      throw new ContentConflictError('slug', 'The slug of a published project cannot be changed.');
    }
  }

  protected build(id: string, content: ProjectContent): Project {
    const { isFeatured, isPublished, sortOrder } = content;

    const properties = {
      id,
      slug: field('slug', () => Slug.create(content.slug)),
      title: field('title', () => LocalizedText.create(content.title, TITLE_MAX_LENGTH)),
      category: optional('category', content.category, (value) =>
        LocalizedText.create(value, CATEGORY_MAX_LENGTH),
      ),
      description: optional('description', content.description, (value) =>
        LocalizedText.create(value, DESCRIPTION_MAX_LENGTH),
      ),
      tags: optional('tags', content.tags, (value) =>
        LocalizedTagList.create(value, TAG_MAX_LENGTH, TAGS_MAX_ITEMS),
      ),
      repoUrl: optional('repoUrl', content.repoUrl, (value) => Url.create(value)),
      liveUrl: optional('liveUrl', content.liveUrl, (value) => Url.create(value)),
      progress: field('progressPercent', () => ProgressPercent.create(content.progressPercent)),
      period: field('startedOn', () => DateRange.create(content)),
      visualSvg: optional('visualSvg', content.visualSvg, (value) => IconSvg.create(value)),
      imageUrl: optional('imageUrl', content.imageUrl, (value) => ImageUrl.create(value)),
      hoverImageUrl: optional('hoverImageUrl', content.hoverImageUrl, (value) =>
        ImageUrl.create(value),
      ),
      isFeatured,
      isPublished,
      sortOrder,
    };

    return field('sortOrder', () => Project.create(properties));
  }

  protected persist(project: Project, content: ProjectContent): Promise<void> {
    return this.projects.save(project, toSkillLinks(content.skills));
  }

  protected async toContent(project: Project): Promise<ProjectContent> {
    return {
      slug: project.slug.toString(),
      title: project.title.toJSON(),
      category: project.category?.toJSON() ?? null,
      description: project.description?.toJSON() ?? null,
      tags: project.tags?.toJSON() ?? null,
      repoUrl: project.repoUrl?.toString() ?? null,
      liveUrl: project.liveUrl?.toString() ?? null,
      progressPercent: project.progress.value,
      startedOn: project.period.startedOn,
      endedOn: project.period.endedOn,
      visualSvg: project.visualSvg?.toString() ?? null,
      imageUrl: project.imageUrl?.toString() ?? null,
      hoverImageUrl: project.hoverImageUrl?.toString() ?? null,
      isFeatured: project.isFeatured,
      isPublished: project.isPublished,
      sortOrder: project.sortOrder,
      skills: fromSkillLinks(await this.projects.listSkillLinks(project.id)),
    };
  }

  protected nameOf(project: Project): string {
    return project.slug.toString();
  }
}
