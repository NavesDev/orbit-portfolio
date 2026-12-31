import type { Locale } from '../../../domain/enums/locale.ts';
import type { ProjectCardView } from '../../dto/project-card-view.ts';
import type { ProjectRepository } from '../../ports/project-repository.ts';
import { byOrder } from './project-order.ts';
import { toCardView } from './project-views.ts';

export interface ListProjectsOutput {
  readonly projects: readonly ProjectCardView[];
}

/** Every published project, featured or not (FR-25). */
export class ListProjects {
  constructor(private readonly repository: ProjectRepository) {}

  async execute(locale: Locale): Promise<ListProjectsOutput> {
    const published = [...(await this.repository.listPublished())].sort(byOrder);

    return { projects: published.map((project) => toCardView(project, locale)) };
  }
}
