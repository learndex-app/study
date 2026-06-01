import { describe, expect, it } from 'vitest';
import { buildStudyQueue, getStudyCounts } from './studyQueue';
import { makeCard, makeDeck, makeProfile, makeProgress } from '../../test/factories';
import type { CardProgress } from '../../types';

const NOW = new Date('2026-11-25T19:00:00.000Z');

function dueAt(record: CardProgress, iso: string): CardProgress {
  return { ...record, fsrs: { ...record.fsrs, due: new Date(iso) } };
}

describe('buildStudyQueue', () => {
  const cards = ['c1', 'c2', 'c3', 'c4', 'c5'].map((id) => makeCard(id));
  const decks = [makeDeck(['c1', 'c2', 'c3', 'c4', 'c5'])];

  it('puts due reviews first, ordered by FSRS due date', () => {
    const progress = [
      dueAt(makeProgress('c1'), '2026-11-25T10:00:00.000Z'),
      dueAt(makeProgress('c2'), '2026-11-25T08:00:00.000Z'),
      dueAt(makeProgress('c3'), '2026-12-01T10:00:00.000Z'),
    ];
    const result = buildStudyQueue({
      cards,
      decks,
      progress,
      profile: makeProfile(),
      now: NOW,
    });
    expect(result.dueIds).toEqual(['c2', 'c1']);
    expect(result.cardIds).toEqual(['c2', 'c1', 'c4', 'c5']);
    expect(result.newIds).toEqual(['c4', 'c5']);
  });

  it('respects review cap and new-card quota independently', () => {
    const progress = ['c1', 'c2', 'c3'].map((id) => makeProgress(id));
    const profile = makeProfile({ dailyReviewLimit: 2, dailyNewCards: 1 });
    const result = buildStudyQueue({ cards, decks, progress, profile, now: NOW });

    expect(result.dueIds).toEqual(['c1', 'c2']);
    expect(result.newIds).toEqual(['c4']);
    expect(result.cardIds).toEqual(['c1', 'c2', 'c4']);
    expect(result.totalDue).toBe(3);
    expect(result.totalNew).toBe(2);
  });

  it('excludes inactive cards and cards in another target language', () => {
    const mixedCards = [
      ...cards,
      makeCard('inactive', { active: false }),
      makeCard('other-lang', { source: 'tr' }),
    ];
    const mixedDecks = [...decks, makeDeck(['inactive', 'other-lang'], 'tr', 'deck-tr')];
    const result = buildStudyQueue({
      cards: mixedCards,
      decks: mixedDecks,
      progress: [],
      profile: makeProfile(),
      now: NOW,
    });
    expect(result.cardIds).not.toContain('inactive');
    expect(result.cardIds).not.toContain('other-lang');
    expect(result.cardIds).toEqual(['c1', 'c2', 'c3', 'c4', 'c5']);
  });

  it('supports focused review-only and new-only sessions', () => {
    const progress = ['c1', 'c2'].map((id) => makeProgress(id));
    const base = { cards, decks, progress, profile: makeProfile(), now: NOW };

    const reviews = buildStudyQueue({ ...base, mode: 'reviews' });
    expect(reviews.cardIds).toEqual(['c1', 'c2']);
    expect(reviews.newIds).toEqual([]);

    const newOnly = buildStudyQueue({ ...base, mode: 'new' });
    expect(newOnly.dueIds).toEqual([]);
    expect(newOnly.newIds).toEqual(['c3', 'c4', 'c5']);
  });

  it('uses only the decks selected by the user', () => {
    const twoDecks = [makeDeck(['c1', 'c2']), makeDeck(['c3', 'c4'], 'ro', 'deck-2')];
    const result = buildStudyQueue({
      cards,
      decks: twoDecks,
      progress: [],
      profile: makeProfile(),
      now: NOW,
      selectedDeckIds: ['deck-2'],
    });
    expect(result.newIds).toEqual(['c3', 'c4']);
  });

  it('reports empty queue when quotas are zero', () => {
    const profile = makeProfile({ dailyNewCards: 0, dailyReviewLimit: 0 });
    const counts = getStudyCounts({ cards, decks, progress: [], profile, now: NOW });
    expect(counts).toMatchObject({ dueReviews: 0, newCards: 0, totalDue: 0, totalNew: 5 });
  });
});
