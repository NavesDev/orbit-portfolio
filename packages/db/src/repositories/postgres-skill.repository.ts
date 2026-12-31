import { ContentConflictError, type Skill, type SkillRepository } from '@portfolio/core';

import { skillMapper, type SkillRow } from '../mappers/skill.mapper.ts';
import { BaseRepository, type Queryable } from './base.repository.ts';

const COLUMNS = 'id, name, category, sort_order';
const ORDER = 'ORDER BY sort_order ASC, name ASC';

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

  async listInPublishedUse(): Promise<Skill[]> {
    const rows = await this.rows<SkillRow>(
      `SELECT ${COLUMNS}
         FROM skills s
        WHERE EXISTS (SELECT 1
                        FROM project_skill ps
                        JOIN projects p ON p.id = ps.project_id
                       WHERE ps.skill_id = s.id AND p.is_published)
           OR EXISTS (SELECT 1
                        FROM timeline_entry_skill ts
                        JOIN timeline_entries t ON t.id = ts.timeline_entry_id
                       WHERE ts.skill_id = s.id AND t.is_published)
        ${ORDER}`,
    );

    return rows.map((row) => skillMapper.toDomain(row));
  }

  async findById(id: string): Promise<Skill | null> {
    const [row] = await this.rows<SkillRow>(`SELECT ${COLUMNS} FROM skills WHERE id = $1`, [id]);

    return row === undefined ? null : skillMapper.toDomain(row);
  }

  async save(skill: Skill): Promise<void> {
    await this.write(
      `INSERT INTO skills (${COLUMNS})
            VALUES ($1, $2, $3, $4)
       ON CONFLICT (id) DO UPDATE
              SET name = EXCLUDED.name,
                  category = EXCLUDED.category,
                  sort_order = EXCLUDED.sort_order,
                  updated_at = now()`,
      [skill.id, skill.name, skill.category, skill.sortOrder],
      inUse,
    );
  }

  async delete(id: string): Promise<void> {
    await this.write('DELETE FROM skills WHERE id = $1', [id], inUse);
  }
}
