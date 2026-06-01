import { describe, expect, it } from 'vitest';
import { computeAchievements, deckProgress } from './deckStats';
import { makeDeck, makeProgress } from '../../test/factories';

describe('deck progress', () => {
  it('reports not started, in progress and completed decks', () => {
    const deck = makeDeck(['c1', 'c2', 'c3']);
    expect(deckProgress(deck, []).status).toBe('not-started');

    const partial = [makeProgress('c1')];
    expect(deckProgress(deck, partial)).toMatchObject({
      studied: 1,
      total: 3,
      status: 'in-progress',
    });

    const complete = ['c1', 'c2', 'c3'].map((id) => makeProgress(id));
    expect(deckProgress(deck, complete).status).toBe('completed');
  });

  it('aggregates achievements across decks', () => {
    const decks = [makeDeck(['c1', 'c2'], 'ro', 'd1'), makeDeck(['c3', 'c4'], 'ro', 'd2')];
    const progress = ['c1', 'c2', 'c3'].map((id) => makeProgress(id));
    const stats = computeAchievements(decks, progress);

    expect(stats.decksTotal).toBe(2);
    expect(stats.decksCompleted).toBe(1);
    expect(stats.cardsMastered).toBe(3);
    expect(stats.completed[0].deckId).toBe('d1');
  });
});
