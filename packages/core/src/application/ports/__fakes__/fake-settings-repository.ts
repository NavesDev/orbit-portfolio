import type { DisplaySettings } from '../../../domain/value-objects/display-settings.ts';
import type { SettingsRepository } from '../settings-repository.ts';

/** In-memory `SettingsRepository` for use-case and route tests. */
export class FakeSettingsRepository implements SettingsRepository {
  private settings: DisplaySettings | null = null;

  find(): Promise<DisplaySettings | null> {
    return Promise.resolve(this.settings);
  }

  save(settings: DisplaySettings): Promise<void> {
    this.settings = settings;
    return Promise.resolve();
  }
}
