import {
  InvalidContentError,
  LocalizedText,
  USAGE_NOTE_MAX_LENGTH,
  type SkillLink,
} from '@portfolio/core';

import { BaseRepository, type Queryable } from './base.repository.ts';

/** The table of an aggregate root, and the join table it owns. */
export interface SkillLinkedTables {
  readonly root: string;
  readonly links: string;
  readonly rootId: string;
}

interface SkillLinkRow {
  readonly skill_id: string;
  readonly usage_note: unknown | null;
}

/**
 * What `projects` and `timeline_entries` share: a row, plus skill links that
 * are written with it (clean-architecture.md § 4).
 *
 * Table and column names are interpolated because SQL cannot take them as
 * parameters. They come from constants in the subclasses, never from a caller.
 */
export abstract class SkillLinkedRepository extends BaseRepository {
  protected constructor(
    db: Queryable,
    private readonly tables: SkillLinkedTables,
  ) {
    super(db);
  }

  async listSkillLinks(id: string): Promise<SkillLink[]> {
    const { links, rootId } = this.tables;
    const rows = await this.rows<SkillLinkRow>(
      `SELECT l.skill_id, l.usage_note
         FROM ${links} l
         JOIN skills s ON s.id = l.skill_id
        WHERE l.${rootId} = $1
        ORDER BY s.sort_order ASC, s.name ASC`,
      [id],
    );

    return rows.map((row) => ({
      skillId: row.skill_id,
      usageNote:
        row.usage_note === null
          ? null
          : LocalizedText.create(row.usage_note, USAGE_NOTE_MAX_LENGTH),
    }));
  }

  async delete(id: string): Promise<void> {
    await this.execute(`DELETE FROM ${this.tables.root} WHERE id = $1`, [id]);
  }

  /**
   * Writes the row and its links in one statement, which is what makes them
   * atomic: PostgreSQL applies all of it or none, with no transaction to manage.
   */
  protected async saveWithLinks(
    row: Readonly<Record<string, unknown>> & { readonly id: string },
    links: readonly SkillLink[],
  ): Promise<void> {
    const { root, links: linkTable, rootId } = this.tables;
    const columns = Object.keys(row);
    const values = columns.map((_, index) => `$${index + 1}`);
    const updates = columns
      .filter((column) => column !== 'id')
      .map((column) => `${column} = EXCLUDED.${column}`);
    const linksParameter = `$${columns.length + 1}`;

    await this.write(
      `WITH incoming AS (
              SELECT skill_id, usage_note
                FROM jsonb_to_recordset(${linksParameter}::jsonb)
                  AS link(skill_id uuid, usage_note jsonb)
            ), saved AS (
              INSERT INTO ${root} (${columns.join(', ')})
                   VALUES (${values.join(', ')})
              ON CONFLICT (id) DO UPDATE
                      SET ${updates.join(', ')}, updated_at = now()
            ), removed AS (
              DELETE FROM ${linkTable}
                    WHERE ${rootId} = $1
                      AND skill_id NOT IN (SELECT skill_id FROM incoming)
            )
       INSERT INTO ${linkTable} (${rootId}, skill_id, usage_note)
            SELECT $1, skill_id, usage_note FROM incoming
       ON CONFLICT (${rootId}, skill_id) DO UPDATE
               SET usage_note = EXCLUDED.usage_note`,
      [
        ...Object.values(row),
        JSON.stringify(
          links.map((link) => ({ skill_id: link.skillId, usage_note: link.usageNote })),
        ),
      ],
      () => new InvalidContentError('skills', 'One of these skills does not exist.'),
    );
  }
}
