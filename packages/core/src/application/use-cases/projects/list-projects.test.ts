import { describe, expect, it } from 'vitest';

import { FakeProjectRepository } from '../../ports/__fakes__/fake-project-repository.ts';
import { ManageProjects } from '../content/manage-projects.ts';
import { ListProjects } from './list-projects.ts';

describe('ListProjects', () => {
  it('lists published projects in order, featured or not, and no draft (FR-25, FR-28)', async () => {
    const repository = new FakeProjectRepository();
    let count = 0;
    const manage = new ManageProjects(repository, { next: () => `id-${(count += 1)}` });

    for (const [slug, sortOrder, isPublished] of [
      ['second', 2, true],
      ['draft', 0, false],
      ['first', 1, true],
    ] as const) {
      const { id } = await manage.create({ slug, sortOrder, title: { 'en-US': slug } });
      await manage.update(id, { isPublished });
    }

    const { projects } = await new ListProjects(repository).execute('en-US');

    expect(projects.map((project) => project.slug)).toEqual(['first', 'second']);
  });
});
