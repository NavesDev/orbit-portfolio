import { describe, expect, it } from 'vitest';

import type { ProjectContent, TimelineEntryContent } from '../../dto/content.ts';
import { ContentConflictError } from '../../errors/content-conflict-error.ts';
import { ContentNotFoundError } from '../../errors/content-not-found-error.ts';
import { InvalidContentError } from '../../errors/invalid-content-error.ts';
import { FakeProjectRepository } from '../../ports/__fakes__/fake-project-repository.ts';
import { FakeSkillRepository } from '../../ports/__fakes__/fake-skill-repository.ts';
import { FakeSocialLinkRepository } from '../../ports/__fakes__/fake-social-link-repository.ts';
import { FakeTimelineRepository } from '../../ports/__fakes__/fake-timeline-repository.ts';
import { ManageProjects } from './manage-projects.ts';
import { ManageSkills } from './manage-skills.ts';
import { ManageSocialLinks } from './manage-social-links.ts';
import { ManageTimeline } from './manage-timeline.ts';

const ICON = '<svg viewBox="0 0 24 24"><path d="M0 0"/></svg>';
const PROJECT = { slug: 'orbit', title: { 'en-US': 'Orbit' } };
const ENTRY = {
  kind: 'professional',
  title: { 'en-US': 'Intern' },
  organization: 'Acme',
  startedOn: '2025-12-01',
} as const;

function ids() {
  let count = 0;

  return { next: () => `id-${(count += 1)}` };
}

const projects = () => new ManageProjects(new FakeProjectRepository(), ids());
const timeline = () => new ManageTimeline(new FakeTimelineRepository(), ids());
const skills = () => new ManageSkills(new FakeSkillRepository(), ids());
const socialLinks = () => new ManageSocialLinks(new FakeSocialLinkRepository(), ids());

/** The field a rejected write names, so a rule cannot pass for the wrong reason. */
async function rejectedField(write: Promise<unknown>): Promise<string | null> {
  const error = await write.then(
    () => null,
    (reason: unknown) => reason,
  );

  expect(error).toBeInstanceOf(InvalidContentError);

  return (error as InvalidContentError).field;
}

describe('ManageProjects', () => {
  it('creates a draft from the two required fields', async () => {
    const created = await projects().create(PROJECT);

    expect(created).toMatchObject({ id: 'id-1', ...PROJECT, isPublished: false, skills: [] });
  });

  it('creates a draft even when asked for a published project (FR-40)', async () => {
    const created = await projects().create({ ...PROJECT, isPublished: true });

    expect(created.isPublished).toBe(false);
  });

  it('keeps an absent field and clears a null one', async () => {
    const manage = projects();
    const { id } = await manage.create({
      ...PROJECT,
      category: { 'en-US': 'Web' },
      repoUrl: 'https://example.com/repo',
    });

    const updated = await manage.update(id, { repoUrl: null, liveUrl: undefined });

    expect(updated.repoUrl).toBeNull();
    expect(updated.category).toEqual({ 'en-US': 'Web' });
  });

  it('replaces the skill links as a whole', async () => {
    const manage = projects();
    const { id } = await manage.create({
      ...PROJECT,
      skills: [{ skillId: 'a', usageNote: null }],
    });

    const skillsAfter = [{ skillId: 'b', usageNote: { 'en-US': 'Everywhere.' } }];

    expect((await manage.update(id, { skills: skillsAfter })).skills).toEqual(skillsAfter);
  });

  it.each<[string, Partial<ProjectContent>]>([
    ['slug', { slug: 'Not A Slug' }],
    ['title', { title: { 'pt-BR': 'Sem inglês' } }],
    ['repoUrl', { repoUrl: 'javascript:alert(1)' }],
    ['progressPercent', { progressPercent: 101 }],
    ['startedOn', { startedOn: '2026-02-31' }],
    ['startedOn', { startedOn: '2026-02-01', endedOn: '2026-01-01' }],
    ['imageUrls', { imageUrls: ['/a.webp', '//evil.example/x.png'] }],
    ['imageUrls', { imageUrls: ['/a.webp', '/a.webp'] }],
    ['visualSvg', { visualSvg: '<svg onload="alert(1)"></svg>' }],
    ['sortOrder', { sortOrder: 1.5 }],
    [
      'skills',
      {
        skills: [
          { skillId: 'a', usageNote: null },
          { skillId: 'a', usageNote: null },
        ],
      },
    ],
  ])('names %s when it is rejected, on create and on update', async (name, invalid) => {
    const manage = projects();
    const { id } = await manage.create(PROJECT);

    expect(await rejectedField(manage.create({ ...PROJECT, ...invalid }))).toBe(name);
    expect(await rejectedField(manage.update(id, invalid))).toBe(name);
  });

  it('names a required field that was never sent', async () => {
    expect(await rejectedField(projects().create({ slug: 'orbit' }))).toBe('title');
  });

  it('refuses to move a published project to another slug, but not a draft', async () => {
    const manage = projects();
    const { id } = await manage.create(PROJECT);

    expect((await manage.update(id, { slug: 'renamed' })).slug).toBe('renamed');

    await manage.update(id, { isPublished: true });

    await expect(manage.update(id, { slug: 'again' })).rejects.toThrow(ContentConflictError);
  });

  it('deletes only when the slug is repeated, and returns what it removed (FR-41)', async () => {
    const manage = projects();
    const { id } = await manage.create(PROJECT);

    await expect(manage.delete(id, 'something-else')).rejects.toThrow(ContentConflictError);
    expect(await manage.list()).toHaveLength(1);

    expect((await manage.delete(id, 'orbit')).slug).toBe('orbit');
    expect(await manage.list()).toEqual([]);
  });

  it('reports an id that names nothing, for every operation that takes one', async () => {
    const manage = projects();

    await expect(manage.get('nope')).rejects.toThrow(ContentNotFoundError);
    await expect(manage.update('nope', {})).rejects.toThrow(ContentNotFoundError);
    await expect(manage.delete('nope', 'x')).rejects.toThrow(ContentNotFoundError);
  });
});

describe('ManageTimeline', () => {
  it('creates a draft and deletes it by its en-US title', async () => {
    const manage = timeline();
    const created = await manage.create(ENTRY);

    expect(created).toMatchObject({ ...ENTRY, isPublished: false, endedOn: null });
    expect((await manage.delete(created.id, 'Intern')).id).toBe(created.id);
  });

  it.each<[string, Partial<Record<keyof TimelineEntryContent, unknown>>]>([
    ['kind', { kind: 'hobby' }],
    ['startedOn', { startedOn: null }],
    ['organization', { organization: ' ' }],
    ['sortOrder', { sortOrder: 1.5 }],
  ])('names %s when it is rejected', async (name, invalid) => {
    const patch = { ...ENTRY, ...invalid } as Partial<TimelineEntryContent>;

    expect(await rejectedField(timeline().create(patch))).toBe(name);
  });
});

describe('ManageSkills', () => {
  it('creates, renames and deletes a skill', async () => {
    const manage = skills();
    const { id } = await manage.create({ name: 'Next', category: 'frontend' });

    await manage.update(id, { name: 'Next.js' });

    expect(await manage.delete(id, 'Next.js')).toEqual({
      id,
      name: 'Next.js',
      category: 'frontend',
      imageUrl: null,
      relatedSkillIds: [],
      sortOrder: 0,
    });
  });

  it('names the rejected field', async () => {
    expect(await rejectedField(skills().create({ name: 'X' }))).toBe('category');
    expect(await rejectedField(skills().create({ category: 'data' }))).toBe('name');
  });

  it('relates two skills in both directions, and rejects itself and repeats', async () => {
    const manage = skills();
    const java = await manage.create({ name: 'Java', category: 'backend' });
    const junit = await manage.create({
      name: 'JUnit',
      category: 'tooling',
      relatedSkillIds: [java.id],
    });
    const relate = (...relatedSkillIds: string[]) => manage.update(java.id, { relatedSkillIds });

    expect((await manage.get(java.id)).relatedSkillIds).toEqual([junit.id]);
    expect(await rejectedField(relate(java.id))).toBe('relatedSkillIds');
    expect(await rejectedField(relate(junit.id, junit.id))).toBe('relatedSkillIds');
  });

  it('stores a raster logo, and names the field when it is not one', async () => {
    const docker = { name: 'Docker', category: 'tooling' } as const;

    expect((await skills().create({ ...docker, imageUrl: '/skills/docker.png' })).imageUrl).toBe(
      '/skills/docker.png',
    );
    expect(
      await rejectedField(skills().create({ ...docker, imageUrl: 'https://cdn.dev/docker.svg' })),
    ).toBe('imageUrl');
  });
});

describe('ManageSocialLinks', () => {
  it('creates a draft', async () => {
    const created = await socialLinks().create({
      platform: 'GitHub',
      url: 'https://github.com/NavesDev',
      iconSvg: ICON,
    });

    expect(created.isPublished).toBe(false);
  });

  it.each([
    ['platform', { platform: '' }],
    ['url', { url: 'not a url' }],
    ['iconSvg', { iconSvg: '<svg><script/></svg>' }],
  ])('names %s when it is rejected', async (name, invalid) => {
    const link = { platform: 'GitHub', url: 'https://github.com', iconSvg: ICON };

    expect(await rejectedField(socialLinks().create({ ...link, ...invalid }))).toBe(name);
  });
});
