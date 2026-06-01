import { describe, expect, it } from 'vitest';
import { db } from '../../db/database';
import { profileRepository, settingsRepository } from '../../db/repositories';
import { makeProfile } from '../../test/factories';
import { recordReview } from '../review/reviewService';
import { exportBackup, importBackup } from './backupService';

describe('backup service', () => {
  it('exports and restores profile-scoped user data', async () => {
    const profile = makeProfile();
    await profileRepository.ensure(profile);
    await settingsRepository.ensure({
      profileId: profile.id,
      theme: 'dark',
      audioAutoplay: false,
      showLiteralTranslation: true,
      showGrammarAnalysis: true,
      showSentenceDiagram: true,
      speechProvider: 'browser',
      speechSpeed: 'normal',
      selectedVoices: {},
      selectedDeckIds: [],
    });
    await recordReview(profile, 'card-1', 'good');

    const backup = await exportBackup(profile.id);
    expect(backup.progress).toHaveLength(1);
    expect(backup.reviewLogs).toHaveLength(1);

    await db.cardProgress.clear();
    await db.reviewLogs.clear();
    await importBackup(backup);

    expect(await db.cardProgress.count()).toBe(1);
    expect(await db.reviewLogs.count()).toBe(1);
  });

  it('rejects an unknown backup version', async () => {
    await expect(importBackup({ version: 99 } as never)).rejects.toThrow(
      'Unsupported backup file',
    );
  });
});
