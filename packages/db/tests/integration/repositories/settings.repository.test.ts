import { DisplaySettings } from '@portfolio/core';
import { beforeEach, describe, expect, it } from 'vitest';

import { PostgresSettingsRepository } from '../../../src/repositories/postgres-settings.repository.ts';
import { withScratchDatabase } from '../../helpers/scratch-database.ts';

const { pool } = withScratchDatabase();
const INSERT = 'INSERT INTO settings (featured_projects_limit, timeline_page_size) VALUES ($1, $2)';

beforeEach(async () => {
  await pool().query('DELETE FROM settings');
});

describe('PostgresSettingsRepository', () => {
  it('finds nothing until something is saved', async () => {
    expect(await new PostgresSettingsRepository(pool()).find()).toBeNull();
  });

  it('round-trips the settings, and replaces them on the next save', async () => {
    const repository = new PostgresSettingsRepository(pool());
    const first = DisplaySettings.create({ featuredProjectsLimit: 6, timelinePageSize: 8 });
    const second = DisplaySettings.create({ featuredProjectsLimit: 1, timelinePageSize: 50 });

    await repository.save(first);
    expect(await repository.find()).toEqual(first);

    await repository.save(second);
    expect(await repository.find()).toEqual(second);
  });
});

describe('settings constraints', () => {
  it('holds one row', async () => {
    await pool().query(INSERT, [3, 4]);

    await expect(pool().query(INSERT, [3, 4])).rejects.toThrow(/pk_settings/);
    await expect(
      pool().query(
        'INSERT INTO settings (id, featured_projects_limit, timeline_page_size) VALUES (false, 3, 4)',
      ),
    ).rejects.toThrow(/ck_settings__single_row/);
  });

  it.each([
    [0, 4, /ck_settings__featured_projects_range/],
    [51, 4, /ck_settings__featured_projects_range/],
    [3, 0, /ck_settings__timeline_page_range/],
    [3, 51, /ck_settings__timeline_page_range/],
  ])('refuses %d projects and %d entries', async (projects, entries, constraint) => {
    await expect(pool().query(INSERT, [projects, entries])).rejects.toThrow(constraint);
  });
});
