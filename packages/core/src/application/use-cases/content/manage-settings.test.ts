import { describe, expect, it } from 'vitest';

import { FakeSettingsRepository } from '../../ports/__fakes__/fake-settings-repository.ts';
import { ManageSettings } from './manage-settings.ts';

describe('ManageSettings', () => {
  it('answers with the defaults until the author changes them', async () => {
    expect(await new ManageSettings(new FakeSettingsRepository()).get()).toEqual({
      featuredProjectsLimit: 3,
      timelinePageSize: 4,
    });
  });

  it('changes the field sent and keeps the other', async () => {
    const settings = new ManageSettings(new FakeSettingsRepository());

    await settings.update({ timelinePageSize: 8 });

    expect(await settings.update({ featuredProjectsLimit: 6 })).toEqual({
      featuredProjectsLimit: 6,
      timelinePageSize: 8,
    });
  });

  it('names the field it refuses, and stores nothing', async () => {
    const settings = new ManageSettings(new FakeSettingsRepository());

    await expect(
      settings.update({ featuredProjectsLimit: 6, timelinePageSize: 0 }),
    ).rejects.toMatchObject({ name: 'InvalidContentError', field: 'timelinePageSize' });
    expect((await settings.get()).featuredProjectsLimit).toBe(3);
  });
});
