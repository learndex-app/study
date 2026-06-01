import { db } from '../../db/database';
import { StoredSettingsSchema } from '../../lib/validation';
import type {
  CardProgress,
  LearningProfile,
  ReviewLogRecord,
  StoredSettings,
  StoredStudySession,
} from '../../types';

export const BACKUP_VERSION = 1;

export interface BackupPayload {
  version: number;
  exportedAt: string;
  profileId: string;
  profile: LearningProfile;
  settings: StoredSettings;
  progress: CardProgress[];
  reviewLogs: ReviewLogRecord[];
  sessions: StoredStudySession[];
}

export async function exportBackup(profileId: string): Promise<BackupPayload> {
  const [profile, settings, progress, reviewLogs, sessions] = await Promise.all([
    db.profiles.get(profileId),
    db.settings.get(profileId),
    db.cardProgress.where('profileId').equals(profileId).toArray(),
    db.reviewLogs.where('profileId').equals(profileId).toArray(),
    db.studySessions.where('profileId').equals(profileId).toArray(),
  ]);

  if (!profile || !settings) throw new Error('No local profile to export');

  return {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    profileId,
    profile,
    settings,
    progress,
    reviewLogs,
    sessions,
  };
}

/** Restore a backup for its original profile, replacing that profile's data. */
export async function importBackup(payload: BackupPayload): Promise<void> {
  if (payload?.version !== BACKUP_VERSION || !payload.profileId || !payload.profile) {
    throw new Error('Unsupported backup file');
  }
  const settingsResult = StoredSettingsSchema.safeParse(payload.settings);
  if (!settingsResult.success) throw new Error('Unsupported backup file');
  const settings = settingsResult.data;
  const profileId = payload.profileId;

  await db.transaction(
    'rw',
    db.profiles,
    db.settings,
    db.cardProgress,
    db.reviewLogs,
    db.studySessions,
    async () => {
      await db.cardProgress.where('profileId').equals(profileId).delete();
      await db.reviewLogs.where('profileId').equals(profileId).delete();
      await db.studySessions.where('profileId').equals(profileId).delete();

      await db.profiles.put(payload.profile);
      await db.settings.put(settings);
      if (payload.progress.length) await db.cardProgress.bulkPut(payload.progress);
      if (payload.reviewLogs.length) {
        await db.reviewLogs.bulkPut(
          payload.reviewLogs.map(({ id: _id, ...log }) => log),
        );
      }
      if (payload.sessions.length) await db.studySessions.bulkPut(payload.sessions);
    },
  );
}
