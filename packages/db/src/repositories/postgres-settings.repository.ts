import { DisplaySettings, type SettingsRepository } from '@portfolio/core';

import { BaseRepository, type Queryable } from './base.repository.ts';

interface SettingsRow {
  readonly featured_projects_limit: number;
  readonly timeline_page_size: number;
}

/** `SettingsRepository` over the single row of `settings` (FR-50). */
export class PostgresSettingsRepository extends BaseRepository implements SettingsRepository {
  constructor(db: Queryable) {
    super(db);
  }

  async find(): Promise<DisplaySettings | null> {
    const [row] = await this.rows<SettingsRow>(
      'SELECT featured_projects_limit, timeline_page_size FROM settings',
    );

    return row === undefined
      ? null
      : DisplaySettings.create({
          featuredProjectsLimit: row.featured_projects_limit,
          timelinePageSize: row.timeline_page_size,
        });
  }

  async save(settings: DisplaySettings): Promise<void> {
    await this.execute(
      `INSERT INTO settings (featured_projects_limit, timeline_page_size)
            VALUES ($1, $2)
       ON CONFLICT (id) DO UPDATE
              SET featured_projects_limit = EXCLUDED.featured_projects_limit,
                  timeline_page_size = EXCLUDED.timeline_page_size,
                  updated_at = now()`,
      [settings.featuredProjectsLimit, settings.timelinePageSize],
    );
  }
}
