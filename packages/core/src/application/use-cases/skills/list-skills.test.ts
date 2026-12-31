import { describe, expect, it } from 'vitest';

import { TITLE_MAX_LENGTH, USAGE_NOTE_MAX_LENGTH } from '../../../domain/constants/text-budgets.ts';
import { Skill } from '../../../domain/entities/skill.ts';
import { LocalizedText } from '../../../domain/value-objects/localized-text.ts';
import { FakeSkillRepository } from '../../ports/__fakes__/fake-skill-repository.ts';
import type { SkillUsage } from '../../read-models/skill-usage.ts';
import { ListSkills } from './list-skills.ts';

const skill = (name: string, sortOrder: number) =>
  Skill.create({ id: name, name, category: 'backend', imageUrl: null, sortOrder });

const usage = (used: Skill, overrides: Partial<SkillUsage> = {}): SkillUsage => ({
  skill: used,
  title: LocalizedText.create({ 'en-US': 'Navi' }, TITLE_MAX_LENGTH),
  projectSlug: 'navi',
  organization: null,
  usageNote: null,
  ...overrides,
});

const list = (usages: SkillUsage[], locale: 'en-US' | 'pt-BR' = 'en-US') =>
  new ListSkills(new FakeSkillRepository([], usages)).execute(locale);

describe('ListSkills', () => {
  it('puts the most used first, counting projects and timeline entries alike (FR-20)', async () => {
    const [sql, node, java] = [skill('SQL', 9), skill('Node.js', 0), skill('Java', 1)];
    const { skills } = await list([
      usage(java),
      usage(node),
      usage(sql),
      usage(sql, { projectSlug: null, organization: 'Acme' }),
    ]);

    expect(skills.map(({ name, usages }) => [name, usages.length])).toEqual([
      ['SQL', 2],
      ['Node.js', 1],
      ['Java', 1],
    ]);
  });

  it('resolves each usage in the language asked for, falling back to en-US', async () => {
    const java = skill('Java', 0);
    const { skills } = await list(
      [
        usage(java, {
          title: LocalizedText.create({ 'en-US': 'Intern', 'pt-BR': 'Estagiário' }, TITLE_MAX_LENGTH),
          projectSlug: null,
          organization: 'Acme',
          usageNote: LocalizedText.create({ 'en-US': 'REST endpoints.' }, USAGE_NOTE_MAX_LENGTH),
        }),
      ],
      'pt-BR',
    );

    expect(skills).toEqual([
      {
        name: 'Java',
        category: 'backend',
        imageUrl: null,
        related: [],
        usages: [
          { title: 'Estagiário', projectSlug: null, organization: 'Acme', note: 'REST endpoints.' },
        ],
      },
    ]);
  });

  it('names the related skills in both directions, and leaves out unused ones (FR-46, FR-43)', async () => {
    const [java, junit, draft] = [skill('Java', 0), skill('JUnit', 1), skill('Draft', 2)];
    const { skills } = await new ListSkills(
      new FakeSkillRepository(
        [draft],
        [usage(java), usage(junit)],
        [
          ['JUnit', 'Java'],
          ['Java', 'Draft'],
        ],
      ),
    ).execute('en-US');

    expect(skills.map(({ name, related }) => [name, related])).toEqual([
      ['Java', ['JUnit']],
      ['JUnit', ['Java']],
    ]);
  });
});
