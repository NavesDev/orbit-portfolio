import { describe, expect, it } from 'vitest';

import { InvalidDisplaySettingsError } from '../errors/invalid-display-settings-error.ts';
import { DisplaySettings } from './display-settings.ts';

const valid = { featuredProjectsLimit: 3, timelinePageSize: 4 };

describe('DisplaySettings', () => {
  it('shows three projects and four entries by default', () => {
    expect(DisplaySettings.DEFAULT).toMatchObject(valid);
  });

  it.each([1, 50])('accepts the boundary %d', (count) => {
    const settings = { featuredProjectsLimit: count, timelinePageSize: count };

    expect(DisplaySettings.create(settings)).toMatchObject(settings);
  });

  it.each(['featuredProjectsLimit', 'timelinePageSize'] as const)(
    'refuses a %s out of range or not whole, and names it',
    (field) => {
      for (const value of [0, -1, 51, 2.5, Number.NaN]) {
        let error: unknown;

        try {
          DisplaySettings.create({ ...valid, [field]: value });
        } catch (caught) {
          error = caught;
        }

        expect(error).toBeInstanceOf(InvalidDisplaySettingsError);
        expect(error).toMatchObject({ field });
      }
    },
  );
});
