import { describe, expect, it } from 'vitest';

import { Skill } from '../../../domain/entities/skill.ts';
import { FakeSkillRepository } from '../../ports/__fakes__/fake-skill-repository.ts';
import { ListSkills } from './list-skills.ts';

const skill = (name: string, sortOrder: number) =>
  Skill.create({ id: name, name, category: 'backend', sortOrder });

describe('ListSkills', () => {
  it('lists used skills in order and leaves the others out', async () => {
    const repository = new FakeSkillRepository(
      [skill('SQL', 1), skill('Unused', 0), skill('Node.js', 0)],
      new Set(['SQL', 'Node.js']),
    );

    expect(await new ListSkills(repository).execute()).toEqual({
      skills: [
        { name: 'Node.js', category: 'backend' },
        { name: 'SQL', category: 'backend' },
      ],
    });
  });
});
