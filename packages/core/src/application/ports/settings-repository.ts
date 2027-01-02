import type { DisplaySettings } from '../../domain/value-objects/display-settings.ts';

/** The one set of settings the site has. There is no id, no list and no deletion. */
export interface SettingsRepository {
  /** `null` until the author changes something. */
  find(): Promise<DisplaySettings | null>;
  save(settings: DisplaySettings): Promise<void>;
}
