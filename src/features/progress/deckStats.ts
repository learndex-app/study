import type { CardProgress, Deck } from '../../types';
import { State } from 'ts-fsrs';

export type DeckStatus = 'not-started' | 'in-progress' | 'completed';

export interface DeckProgressInfo {
  deckId: string;
  total: number;
  studied: number;
  status: DeckStatus;
}

export interface AchievementStats {
  decksTotal: number;
  decksCompleted: number;
  cardsMastered: number;
  completed: DeckProgressInfo[];
}

/** A card counts as studied once it has left the FSRS New state. */
export function deckProgress(
  deck: Deck,
  progress: CardProgress[],
): DeckProgressInfo {
  const byCard = new Map(progress.map((record) => [record.cardId, record]));
  const studied = deck.cardIds.filter((id) => {
    const record = byCard.get(id);
    return record && record.fsrs.state !== State.New;
  }).length;

  const status: DeckStatus =
    studied === 0
      ? 'not-started'
      : studied >= deck.cardIds.length && deck.cardIds.length > 0
        ? 'completed'
        : 'in-progress';

  return { deckId: deck.id, total: deck.cardIds.length, studied, status };
}

export function computeAchievements(
  decks: Deck[],
  progress: CardProgress[],
): AchievementStats {
  const infos = decks.map((deck) => deckProgress(deck, progress));
  return {
    decksTotal: decks.length,
    decksCompleted: infos.filter((info) => info.status === 'completed').length,
    cardsMastered: progress.filter((record) => record.fsrs.state !== State.New).length,
    completed: infos.filter((info) => info.status === 'completed'),
  };
}
