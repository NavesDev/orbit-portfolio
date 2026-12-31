import {
  ContentConflictError,
  InvalidContentError,
  ManageProjects,
  ManageSkills,
  ManageSocialLinks,
  ManageTimeline,
} from '@portfolio/core';
import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';

import { exclusively } from '../../../src/exclusively.ts';
import { PostgresProjectRepository } from '../../../src/repositories/postgres-project.repository.ts';
import { PostgresSkillRepository } from '../../../src/repositories/postgres-skill.repository.ts';
import { PostgresSocialLinkRepository } from '../../../src/repositories/postgres-social-link.repository.ts';
import { PostgresTimelineRepository } from '../../../src/repositories/postgres-timeline.repository.ts';
import { withScratchDatabase } from '../../helpers/scratch-database.ts';

/*
 * The write side through the use cases that drive it, against a real database.
 * What is under test is storage: atomic links, round trips and translated
 * errors. The field rules are unit-tested in `core`.
 */
const { pool } = withScratchDatabase();
const ids = { next: () => randomUUID() };

const projects = () => new ManageProjects(new PostgresProjectRepository(pool()), ids);
const timeline = () => new ManageTimeline(new PostgresTimelineRepository(pool()), ids);
const skills = () => new ManageSkills(new PostgresSkillRepository(pool()), ids);
const socialLinks = () => new ManageSocialLinks(new PostgresSocialLinkRepository(pool()), ids);

const ICON = '<svg viewBox="0 0 24 24"><path d="M0 0"/></svg>';
const PROJECT = { slug: 'orbit', title: { 'en-US': 'Orbit', 'pt-BR': 'Órbita' } };
const ENTRY = {
  kind: 'academic',
  title: { 'en-US': 'Degree' },
  organization: 'UnB',
  startedOn: '2024-03-01',
} as const;

const skill = async (name: string) => (await skills().create({ name, category: 'backend' })).id;

beforeEach(async () => {
  await pool().query('DELETE FROM projects');
  await pool().query('DELETE FROM timeline_entries');
  await pool().query('DELETE FROM skills');
  await pool().query('DELETE FROM social_links');
});

describe('writing content', () => {
  it('stores every field of a project and reads the same content back', async () => {
    const content = {
      ...PROJECT,
      category: { 'en-US': 'Web' },
      description: { 'en-US': 'Lead.' },
      tags: { 'en-US': ['Next.js', 'SQL'] },
      repoUrl: 'https://example.com/repo',
      liveUrl: 'https://example.com',
      progressPercent: 40,
      startedOn: '2026-01-02',
      endedOn: '2026-02-03',
      visualSvg: ICON,
      imageUrls: ['/projects/navi.webp', '/projects/navi-2.webp'],
      isFeatured: true,
      sortOrder: 3,
      skills: [{ skillId: await skill('SQL'), usageNote: { 'en-US': 'By hand.' } }],
    };

    const { id } = await projects().create(content);

    expect(await projects().get(id)).toEqual({ id, ...content, isPublished: false });
  });

  it('stores every field of a timeline entry and reads the same content back', async () => {
    const content = {
      ...ENTRY,
      description: { 'en-US': 'Software.' },
      credentialUrl: 'https://example.com/credential',
      endedOn: '2028-01-01',
      isFeatured: true,
      sortOrder: 1,
      skills: [{ skillId: await skill('SQL'), usageNote: null }],
    };

    const { id } = await timeline().create(content);

    expect(await timeline().get(id)).toEqual({ id, ...content, isPublished: false });
  });

  it('adds, changes and removes skill links in one save', async () => {
    const [kept, dropped, added] = [await skill('A'), await skill('B'), await skill('C')];
    const { id } = await projects().create({
      ...PROJECT,
      skills: [
        { skillId: kept, usageNote: null },
        { skillId: dropped, usageNote: null },
      ],
    });

    const after = [
      { skillId: kept, usageNote: { 'en-US': 'Changed.' } },
      { skillId: added, usageNote: null },
    ];

    expect((await projects().update(id, { skills: after })).skills).toEqual(after);
    expect((await projects().update(id, { skills: [] })).skills).toEqual([]);
  });

  it('changes nothing when one of the links is invalid', async () => {
    const { id } = await projects().create(PROJECT);
    const write = projects().update(id, {
      title: { 'en-US': 'Never stored' },
      skills: [{ skillId: randomUUID(), usageNote: null }],
    });

    await expect(write).rejects.toMatchObject({ field: 'skills' });
    await expect(write).rejects.toThrow(InvalidContentError);
    expect((await projects().get(id)).title).toEqual(PROJECT.title);
  });

  it('stores, changes and clears the logo of a skill', async () => {
    const { id } = await skills().create({
      name: 'Docker',
      category: 'tooling',
      imageUrl: '/skills/docker.png',
    });

    expect((await skills().get(id)).imageUrl).toBe('/skills/docker.png');
    expect((await skills().update(id, { sortOrder: 3 })).imageUrl).toBe('/skills/docker.png');
    expect((await skills().update(id, { imageUrl: null })).imageUrl).toBeNull();
    expect((await skills().get(id)).imageUrl).toBeNull();
  });

  it('replaces the related skills, seen from both sides', async () => {
    const [java, junit, liferay] = [await skill('Java'), await skill('JUnit'), await skill('Liferay')];
    const related = async (id: string) => (await skills().get(id)).relatedSkillIds;

    await skills().update(java, { relatedSkillIds: [junit, liferay] });
    expect(await related(java)).toEqual([junit, liferay]);
    expect(await related(junit)).toEqual([java]);

    await skills().update(junit, { sortOrder: 4 });
    expect(await related(junit)).toEqual([java]);

    await skills().update(junit, { relatedSkillIds: [liferay] });
    expect(await related(java)).toEqual([liferay]);
    expect(await related(liferay)).toHaveLength(2);

    await skills().delete(liferay, 'Liferay');
    expect(await related(java)).toEqual([]);
  });

  it('rejects a related skill that does not exist, and saves nothing', async () => {
    const java = await skill('Java');

    await expect(
      skills().update(java, { name: 'Java 25', relatedSkillIds: [randomUUID()] }),
    ).rejects.toMatchObject({ field: 'relatedSkillIds' });
    expect((await skills().get(java)).name).toBe('Java');
  });

  it('reports a taken slug and a taken skill name as conflicts', async () => {
    await projects().create(PROJECT);
    await skill('SQL');

    await expect(projects().create(PROJECT)).rejects.toMatchObject({ field: 'slug' });
    await expect(skill('SQL')).rejects.toMatchObject({ field: 'name' });
    await expect(skill('SQL')).rejects.toThrow(ContentConflictError);
  });

  it('keeps every one of the edits made at the same time', async () => {
    const { id } = await projects().create(PROJECT);
    const edit = (patch: object) =>
      exclusively(pool(), id, (db) =>
        new ManageProjects(new PostgresProjectRepository(db), ids).update(id, patch),
      );

    const changes = [
      { isPublished: true },
      { isFeatured: true },
      { progressPercent: 50 },
      { sortOrder: 3 },
      { startedOn: '2026-01-02' },
      { liveUrl: 'https://example.com' },
    ];

    await Promise.all(changes.map(edit));

    expect(await projects().get(id)).toMatchObject(Object.assign({}, ...changes));
  });

  it('does not bring back an item deleted while it is edited', async () => {
    const { id } = await projects().create(PROJECT);
    const manage = <Output>(work: (manager: ManageProjects) => Promise<Output>) =>
      exclusively(pool(), id, (db) =>
        work(new ManageProjects(new PostgresProjectRepository(db), ids)),
      );

    await Promise.allSettled([
      manage((manager) => manager.delete(id, 'orbit')),
      manage((manager) => manager.update(id, { progressPercent: 50 })),
    ]);

    expect(await projects().list()).toEqual([]);
  });

  it('undoes everything and frees the item when the work fails', async () => {
    const { id } = await projects().create(PROJECT);
    const failed = exclusively(pool(), id, async (db) => {
      await db.query('DELETE FROM projects');
      throw new Error('stopped');
    });

    await expect(failed).rejects.toThrow('stopped');
    expect(await exclusively(pool(), id, () => projects().get(id))).toMatchObject({ id });
  });

  it('fails only the call when its connection drops', async () => {
    /* An `error` event nobody listens to would end the process, and this run. */
    const dropped = exclusively(pool(), 'any', async (db) => {
      const { rows } = await db.query<{ pid: number }>('SELECT pg_backend_pid() AS pid');
      await pool().query('SELECT pg_terminate_backend($1)', [rows[0]?.pid]);
      await db.query('SELECT 1');
    });

    await expect(dropped).rejects.toThrow();
    expect(await exclusively(pool(), 'any', () => Promise.resolve('free'))).toBe('free');
  });

  it('refuses to delete a skill in use, and allows it once nothing uses it', async () => {
    const skillId = await skill('SQL');
    const { id } = await projects().create({ ...PROJECT, skills: [{ skillId, usageNote: null }] });

    await expect(skills().delete(skillId, 'SQL')).rejects.toThrow(ContentConflictError);

    await projects().delete(id, 'orbit');
    await skills().delete(skillId, 'SQL');

    expect(await skills().list()).toEqual([]);
  });

  it('reports a value the column cannot hold instead of a driver error', async () => {
    await expect(projects().create({ ...PROJECT, sortOrder: 2 ** 40 })).rejects.toThrow(
      InvalidContentError,
    );
  });

  it('lists a skill as public only while published content uses it (FR-43)', async () => {
    const skillId = await skill('SQL');
    await skill('Unused');
    const { id } = await timeline().create({ ...ENTRY, skills: [{ skillId, usageNote: null }] });
    const inPublishedUse = async () =>
      (await new PostgresSkillRepository(pool()).listPublishedUsage()).map((row) => row.skill.name);

    expect(await inPublishedUse()).toEqual([]);

    await timeline().update(id, { isPublished: true });

    expect(await inPublishedUse()).toEqual(['SQL']);
  });

  it('lists where a skill is used across both tables, projects first (FR-18)', async () => {
    const skillId = await skill('SQL');
    const usageNote = { 'en-US': 'Queries.' };
    const entry = await timeline().create({ ...ENTRY, skills: [{ skillId, usageNote: null }] });
    const project = await projects().create({ ...PROJECT, skills: [{ skillId, usageNote }] });

    await timeline().update(entry.id, { isPublished: true });
    await projects().update(project.id, { isPublished: true });

    const usages = await new PostgresSkillRepository(pool()).listPublishedUsage();

    expect(
      usages.map((usage) => [
        usage.skill.name,
        usage.projectSlug,
        usage.organization,
        usage.usageNote?.resolve('en-US') ?? null,
      ]),
    ).toEqual([
      ['SQL', PROJECT.slug, null, 'Queries.'],
      ['SQL', null, ENTRY.organization, null],
    ]);
  });

  it('creates, publishes and deletes a social link', async () => {
    const { id } = await socialLinks().create({
      platform: 'GitHub',
      url: 'https://github.com/NavesDev',
      iconSvg: ICON,
    });

    expect((await socialLinks().update(id, { isPublished: true })).isPublished).toBe(true);

    await socialLinks().delete(id, 'GitHub');

    expect(await socialLinks().list()).toEqual([]);
  });
});
