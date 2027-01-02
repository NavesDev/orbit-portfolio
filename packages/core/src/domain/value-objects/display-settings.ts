import * as DISPLAY_SETTINGS_CONSTANTS from '../constants/display-settings.ts';
import { InvalidDisplaySettingsError } from '../errors/invalid-display-settings-error.ts';

export interface DisplaySettingsProperties {
  readonly featuredProjectsLimit: number;
  readonly timelinePageSize: number;
}

/** How much of each list the home page shows at once (FR-50). */
export class DisplaySettings implements DisplaySettingsProperties {
  static readonly DEFAULT = new DisplaySettings(
    DISPLAY_SETTINGS_CONSTANTS.DEFAULT_FEATURED_PROJECTS_LIMIT,
    DISPLAY_SETTINGS_CONSTANTS.DEFAULT_TIMELINE_PAGE_SIZE,
  );

  private constructor(
    readonly featuredProjectsLimit: number,
    readonly timelinePageSize: number,
  ) {}

  static create(properties: DisplaySettingsProperties): DisplaySettings {
    return new DisplaySettings(
      itemCount('featuredProjectsLimit', properties.featuredProjectsLimit),
      itemCount('timelinePageSize', properties.timelinePageSize),
    );
  }
}

function itemCount(field: keyof DisplaySettingsProperties, value: number): number {
  const { MIN_ITEMS, MAX_ITEMS } = DISPLAY_SETTINGS_CONSTANTS;

  if (!Number.isInteger(value) || value < MIN_ITEMS || value > MAX_ITEMS) {
    throw new InvalidDisplaySettingsError(
      field,
      `Must be an integer from ${MIN_ITEMS} to ${MAX_ITEMS}.`,
    );
  }

  return value;
}
