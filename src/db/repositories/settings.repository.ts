import { db } from '../database';
import { StoredSettingsSchema } from '../../lib/validation';
import type { StoredSettings } from '../../types';

/** Apply schema defaults to settings written before newer fields existed. */
function normalize(value: unknown): StoredSettings | undefined {
  const result = StoredSettingsSchema.safeParse(value);
  return result.success ? result.data : undefined;
}

export const settingsRepository = {
  async get(profileId: string): Promise<StoredSettings | undefined> {
    const raw = await db.settings.get(profileId);
    const parsed = normalize(raw);
    if (parsed && JSON.stringify(parsed) !== JSON.stringify(raw)) {
      await db.settings.put(parsed);
    }
    return parsed;
  },

  async ensure(defaultSettings: StoredSettings): Promise<StoredSettings> {
    const existing = await this.get(defaultSettings.profileId);
    if (existing) return existing;
    await db.settings.put(defaultSettings);
    return defaultSettings;
  },

  put(settings: StoredSettings) {
    return db.settings.put(settings);
  },
};
