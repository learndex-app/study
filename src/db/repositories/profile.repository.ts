import { db } from '../database';
import type { LearningProfile } from '../../types';

export const profileRepository = {
  get(id: string) {
    return db.profiles.get(id);
  },
  getAll() {
    return db.profiles.toArray();
  },
  async ensure(defaultProfile: LearningProfile): Promise<LearningProfile> {
    const existing = await db.profiles.get(defaultProfile.id);
    if (existing) return existing;
    await db.profiles.put(defaultProfile);
    return defaultProfile;
  },
  put(profile: LearningProfile) {
    return db.profiles.put(profile);
  },
};
