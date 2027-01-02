import { InvalidDisplaySettingsError } from '../../../domain/errors/invalid-display-settings-error.ts';
import {
  DisplaySettings,
  type DisplaySettingsProperties,
} from '../../../domain/value-objects/display-settings.ts';
import type { ContentPatch } from '../../dto/content.ts';
import { InvalidContentError } from '../../errors/invalid-content-error.ts';
import type { SettingsRepository } from '../../ports/settings-repository.ts';

/**
 * Reads and edits the settings of the site (FR-50).
 *
 * Not a `ManageContent`: there is one set of settings, so nothing is listed,
 * created or deleted, and no id names it.
 */
export class ManageSettings {
  constructor(private readonly repository: SettingsRepository) {}

  async get(): Promise<DisplaySettingsProperties> {
    const { featuredProjectsLimit, timelinePageSize } =
      (await this.repository.find()) ?? DisplaySettings.DEFAULT;

    return { featuredProjectsLimit, timelinePageSize };
  }

  /** An absent field keeps its value. */
  async update(patch: ContentPatch<DisplaySettingsProperties>): Promise<DisplaySettingsProperties> {
    const current = await this.get();

    await this.repository.save(
      build({
        featuredProjectsLimit: patch.featuredProjectsLimit ?? current.featuredProjectsLimit,
        timelinePageSize: patch.timelinePageSize ?? current.timelinePageSize,
      }),
    );

    return this.get();
  }
}

function build(properties: DisplaySettingsProperties): DisplaySettings {
  try {
    return DisplaySettings.create(properties);
  } catch (error) {
    if (error instanceof InvalidDisplaySettingsError) {
      throw new InvalidContentError(error.field, error.message, { cause: error });
    }

    throw error;
  }
}
