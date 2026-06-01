import { describe, expect, it } from 'vitest';
import { computeDashboardStats } from './progressStats';
import { makeCard, makeDeck, makeProfile, makeProgress } from '../../test/factories';
import type { CardProgress } from '../../types';

const NOW = new Date('2026-11-25T19:00:00.000Z');

function reviewedOn(cardId: string, iso: string, reps: number): CardProgress {
  const record = makeProgress(cardId);
  const review = new Date(iso);
  return {
    ...record,
    fsrs: { ...record.fsrs, last_review: review, due: new Date(review.getTime() + 86400000), reps },
  };
}

describe('computeDashboardStats', () => {
  it('counts today reviews and consecutive-day streaks', () => {
    const progress = [
      reviewedOn('c1', '2026-11-25T09:00:00.000Z', 3),
      reviewedOn('c2', '2026-11-24T09:00:00.000Z', 2),
      reviewedOn('c3', '2026-11-22T09:00:00.000Z', 1),
    ];
    const stats = computeDashboardStats(
      progress,
      makeProfile(),
      ['c1', 'c2', 'c3'].map((id) => makeCard(id)),
      [makeDeck(['c1', 'c2', 'c3'])],
      NOW,
    );
    expect(stats.reviewedToday).toBe(1);
    expect(stats.totalReviews).toBe(6);
    expect(stats.streakDays).toBe(2);
    expect(stats.dailyTarget).toBe(110);
  });

  it('scopes daily progress to the selected target language', () => {
    const ro = reviewedOn('c1', '2026-11-25T09:00:00.000Z', 2);
    const italian = { ...reviewedOn('c2', '2026-11-25T10:00:00.000Z', 5), language: 'it' };
    const cards = [makeCard('c1'), makeCard('c2', { source: 'it' })];
    const decks = [makeDeck(['c1']), makeDeck(['c2'], 'it', 'deck-it')];

    const romanianStats = computeDashboardStats(
      [ro, italian],
      makeProfile(),
      cards,
      decks,
      NOW,
    );
    expect(romanianStats.reviewedToday).toBe(1);
    expect(romanianStats.totalReviews).toBe(2);

    const italianStats = computeDashboardStats(
      [ro, italian],
      makeProfile({ targetLanguage: 'it' }),
      cards,
      decks,
      NOW,
    );
    expect(italianStats.reviewedToday).toBe(1);
    expect(italianStats.totalReviews).toBe(5);
  });

  it('uses yesterday as the streak start when nothing was reviewed today', () => {
    const progress = [reviewedOn('c1', '2026-11-24T09:00:00.000Z', 1)];
    const stats = computeDashboardStats(
      progress,
      makeProfile(),
      [makeCard('c1')],
      [makeDeck(['c1'])],
      NOW,
    );
    expect(stats.streakDays).toBe(1);
    expect(stats.reviewedToday).toBe(0);
  });
});
