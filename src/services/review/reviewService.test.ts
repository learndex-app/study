import { describe, expect, it } from 'vitest';
import { db } from '../../db/database';
import { progressRepository, reviewsRepository } from '../../db/repositories';
import { makeProfile } from '../../test/factories';
import { recordReview, resetProfileProgress } from './reviewService';

const NOW = new Date('2026-11-25T19:00:00.000Z');

describe('recordReview', () => {
  it('writes progress and a review log for a new card', async () => {
    const profile = makeProfile();
    await db.profiles.put(profile);

    const { progress, log } = await recordReview(profile, 'card-1', 'good', NOW);

    expect(progress.fsrs.reps).toBe(1);
    expect(progress.cardId).toBe('card-1');
    expect(await progressRepository.get(profile.id, 'card-1')).toBeTruthy();
    expect(await reviewsRepository.forCard(profile.id, 'card-1')).toHaveLength(1);
    expect(log.rating).toBe('good');
    expect(log.language).toBe(profile.targetLanguage);
  });

  it('reuses existing FSRS state on later reviews', async () => {
    const profile = makeProfile();
    await db.profiles.put(profile);
    await recordReview(profile, 'card-2', 'good', NOW);
    const { progress } = await recordReview(
      profile,
      'card-2',
      'easy',
      new Date(NOW.getTime() + 86400000),
    );
    expect(progress.fsrs.reps).toBe(2);
    expect(await reviewsRepository.forCard(profile.id, 'card-2')).toHaveLength(2);
  });

  it('resets only the requested profile', async () => {
    const profile = makeProfile();
    const other = makeProfile({ id: 'profile_other' });
    await db.profiles.bulkPut([profile, other]);
    await recordReview(profile, 'card-3', 'good', NOW);
    await recordReview(other, 'card-3', 'good', NOW);

    await resetProfileProgress(profile.id);

    expect(await progressRepository.allForProfile(profile.id)).toHaveLength(0);
    expect(await progressRepository.allForProfile(other.id)).toHaveLength(1);
  });
});
