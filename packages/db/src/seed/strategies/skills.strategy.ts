import type { PoolClient } from 'pg';
import { seedContent } from '../data.ts';
import { seedId } from '../ids.ts';
import type { SeedStrategy } from './seed-strategy.ts';

export class SkillsSeedStrategy implements SeedStrategy {
  readonly table = 'skills';

  async run(client: PoolClient): Promise<void> {
    for (const skill of seedContent.skills) {
      await client.query(
        `INSERT INTO skills (id, name, category, image_url, sort_order)
              VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO UPDATE
                SET name = EXCLUDED.name,
                    category = EXCLUDED.category,
                    image_url = EXCLUDED.image_url,
                    sort_order = EXCLUDED.sort_order,
                    updated_at = now()`,
        [seedId('skill', skill.name), skill.name, skill.category, skill.imageUrl ?? null, skill.sortOrder],
      );
    }

    for (const [one, other] of seedContent.skillRelations) {
      // The foreign key rejects a misspelled name: its id belongs to no skill.
      await client.query(
        `INSERT INTO skill_relations (skill_id, related_skill_id)
              VALUES (LEAST($1::uuid, $2::uuid), GREATEST($1::uuid, $2::uuid))
         ON CONFLICT DO NOTHING`,
        [seedId('skill', one), seedId('skill', other)],
      );
    }
  }
}
