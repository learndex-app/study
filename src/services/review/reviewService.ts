import { db } from '../../db/database';
import { progressKey } from '../../db/repositories';
import { createScheduler, newFSRSCard, reviewCard } from '../fsrs/scheduler';
import type {
  CardProgress,
  LearningProfile,
  Rating,
  ReviewLogRecord,
} from '../../types';

export interface ReviewResult {
  progress: CardProgress;
  log: ReviewLogRecord;
}

/**
 * Scheduling update and review-log insertion happen in one IndexedDB
 * transaction, so a crash leaves neither a half-written progress record nor
 * an orphan log entry.
 */
export async function recordReview(
  profile: LearningProfile,
  cardId: string,
  rating: Rating,
  now: Date = new Date(),
): Promise<ReviewResult> {
  const scheduler = createScheduler(profile);
  const id = progressKey(profile.id, cardId);

  return db.transaction('rw', db.cardProgress, db.reviewLogs, async () => {
    const existing = await db.cardProgress.get(id);
    const current = existing?.fsrs ?? newFSRSCard(now);
    const { card, log } = reviewCard(scheduler, current, rating, now);

    const progress: CardProgress = {
      id,
      profileId: profile.id,
      cardId,
      language: profile.targetLanguage,
      fsrs: card,
      firstSeenAt: existing?.firstSeenAt ?? now,
      updatedAt: now,
    };
    await db.cardProgress.put(progress);

    const reviewLog: ReviewLogRecord = {
      profileId: profile.id,
      cardId,
      language: profile.targetLanguage,
      rating,
      reviewedAt: now,
      elapsedDays: log.elapsed_days,
      scheduledDays: log.scheduled_days,
      previousState: log.state,
      newState: card.state,
      fsrs: log,
    };
    await db.reviewLogs.add(reviewLog);

    return { progress, log: reviewLog };
  });
}

export async function resetProfileProgress(profileId: string): Promise<void> {
  await db.transaction(
    'rw',
    db.cardProgress,
    db.reviewLogs,
    db.deckProgress,
    db.studySessions,
    async () => {
      await db.cardProgress.where('profileId').equals(profileId).delete();
      await db.reviewLogs.where('profileId').equals(profileId).delete();
      await db.deckProgress.where('profileId').equals(profileId).delete();
      await db.studySessions.where('profileId').equals(profileId).delete();
    },
  );
}
