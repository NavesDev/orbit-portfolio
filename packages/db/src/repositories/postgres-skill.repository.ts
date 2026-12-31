import {
  ContentConflictError,
  LocalizedText,
  type Skill,
  type SkillRepository,
  type SkillUsage,
  TITLE_MAX_LENGTH,
  USAGE_NOTE_MAX_LENGTH,
} from '@portfolio/core';

import { skillMapper, type SkillRow } from '../mappers/skill.mapper.ts';
import { BaseRepository, type Queryable } from './base.repository.ts';

const COLUMNS = 'id, name, category, image_url, sort_order';
const ORDER = 'ORDER BY sort_order ASC, name ASC';

interface SkillUsageRow extends SkillRow {
  readonly title: unknown;
  readonly slug: string | null;
  readonly organization: string | null;
  readonly usage_note: unknown | null;
}

const inUse = () =>
  new ContentConflictError(null, 'This skill is still used by a project or timeline entry.');

/** `SkillRepository` over PostgreSQL. */
export class PostgresSkillRepository extends BaseRepository implements SkillRepository {
  constructor(db: Queryable) {
    super(db);
  }

  async listAll(): Promise<Skill[]> {
    const rows = await this.rows<SkillRow>(`SELECT ${COLUMNS} FROM skills ${ORDER}`);

    return rows.map((row) => skillMapper.toDomain(row));
  }

  async listPublishedUsage(): Promise<SkillUsage[]> {
    const rows = await this.rows<SkillUsageRow>(
      `SELECT s.id, s.name, s.category, s.image_url, s.sort_order,
              used.title, used.slug, used.organization, used.usage_note
         FROM (SELECT ps.skill_id, ps.usage_note, p.title, p.slug, NULL AS organization,
                      0 AS source, p.sort_order AS position, p.started_on, p.id
                 FROM project_skill ps
                 JOIN projects p ON p.id = ps.project_id
                WHERE p.is_published
                UNION ALL
               SELECT ts.skill_id, ts.usage_note, t.title, NULL, t.organization,
                      1, 0, t.started_on, t.id
                 FROM timeline_entry_skill ts
                 JOIN timeline_entries t ON t.id = ts.timeline_entry_id
                WHERE t.is_published) used
         JOIN skills s ON s.id = used.skill_id
        ORDER BY used.source, used.position, used.started_on DESC NULLS LAST, used.id`,
    );

    return rows.map((row) => ({
      skill: skillMapper.toDomain(row),
      title: LocalizedText.create(row.title, TITLE_MAX_LENGTH),
      projectSlug: row.slug,
      organization: row.organization,
      usageNote:
        row.usage_note === null
          ? null
          : LocalizedText.create(row.usage_note, USAGE_NOTE_MAX_LENGTH),
    }));
  }

  async findById(id: string): Promise<Skill | null> {
    const [row] = await this.rows<SkillRow>(`SELECT ${COLUMNS} FROM skills WHERE id = $1`, [id]);

    return row === undefined ? null : skillMapper.toDomain(row);
  }

  async save(skill: Skill): Promise<void> {
    await this.write(
      `INSERT INTO skills (${COLUMNS})
            VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (id) DO UPDATE
              SET name = EXCLUDED.name,
                  category = EXCLUDED.category,
                  image_url = EXCLUDED.image_url,
                  sort_order = EXCLUDED.sort_order,
                  updated_at = now()`,
      [
        skill.id,
        skill.name,
        skill.category,
        skill.imageUrl?.toString() ?? null,
        skill.sortOrder,
      ],
      inUse,
    );
  }

  async delete(id: string): Promise<void> {
    await this.write('DELETE FROM skills WHERE id = $1', [id], inUse);
  }
}
