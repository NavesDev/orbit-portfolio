import type { Locale } from '../../../domain/enums/locale.ts';
import type { ProjectCardView } from '../../dto/project-card-view.ts';
import type { ProjectRepository } from '../../ports/project-repository.ts';
import { byOrder } from './project-order.ts';
import { toCardView } from './project-views.ts';

export interface ListFeaturedProjectsOutput {
  readonly projects: readonly ProjectCardView[];
}

/**
 * The featured-projects section's data (FR-05–FR-10, NFR-13).
 *
 * Cards only, never details: everything the section renders fits
 * `ProjectCardView`, and a project's full detail is a different page reached
 * by a different query (`GetProjectBySlug`). Returning both here would mean a
 * `listSkillUsage` round trip per featured project to build a view no caller
 * reads.
 *
 * `limit` is applied after sorting, not before: `ProjectRepository.listFeatured`
 * returns every featured, published project with no cap, and capping earlier
 * than the sort could drop the very row `sort_order` would have put first.
 */
export class ListFeaturedProjects {
  constructor(private readonly repository: ProjectRepository) {}

  async execute(locale: Locale, limit: number): Promise<ListFeaturedProjectsOutput> {
    const featured = [...(await this.repository.listFeatured())].sort(byOrder).slice(0, limit);

    return { projects: featured.map((project) => toCardView(project, locale)) };
  }
}
