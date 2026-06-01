import type { CardProgress, Deck, Flashcard, LearningProfile } from '../../types';
import { isDue, isNewCard } from '../../services/fsrs/scheduler';

export type StudyMode = 'mixed' | 'reviews' | 'new';

export interface QueueInput {
  cards: Flashcard[];
  decks: Deck[];
  progress: CardProgress[];
  profile: LearningProfile;
  now?: Date;
  mode?: StudyMode;
  selectedDeckIds?: string[];
}

export interface QueueResult {
  dueIds: string[];
  newIds: string[];
  cardIds: string[];
  totalDue: number;
  totalNew: number;
}

/**
 * Due reviews (including learning/relearning steps) come first, then new
 * cards up to the daily quota. The new-card quota never caps reviews.
 */
export function buildStudyQueue({
  cards,
  decks,
  progress,
  profile,
  now = new Date(),
  mode = 'mixed',
  selectedDeckIds = [],
}: QueueInput): QueueResult {
  const progressByCard = new Map(progress.map((record) => [record.cardId, record]));
  const cardsById = new Map(cards.map((card) => [card.id, card]));
  const ordered: Flashcard[] = [];

  for (const deck of decks) {
    if (deck.targetLanguage !== profile.targetLanguage) continue;
    if (selectedDeckIds.length > 0 && !selectedDeckIds.includes(deck.id)) continue;
    for (const id of deck.cardIds) {
      const card = cardsById.get(id);
      if (
        card &&
        card.learning.active &&
        card.languages.source === profile.targetLanguage
      ) {
        ordered.push(card);
      }
    }
  }

  const dueCards = ordered.filter((card) => {
    const record = progressByCard.get(card.id);
    return record && !isNewCard(record.fsrs) && isDue(record.fsrs, now);
  });
  const newCards = ordered.filter((card) => {
    const record = progressByCard.get(card.id);
    return !record || isNewCard(record.fsrs);
  });

  dueCards.sort((a, b) => {
    const aTime = progressByCard.get(a.id)!.fsrs.due.getTime();
    const bTime = progressByCard.get(b.id)!.fsrs.due.getTime();
    return aTime - bTime;
  });

  const dueIds =
    mode === 'new'
      ? []
      : dueCards.slice(0, profile.dailyReviewLimit).map((card) => card.id);
  const newIds =
    mode === 'reviews'
      ? []
      : newCards.slice(0, profile.dailyNewCards).map((card) => card.id);

  return {
    dueIds,
    newIds,
    cardIds: [...dueIds, ...newIds],
    totalDue: dueCards.length,
    totalNew: newCards.length,
  };
}

export function getStudyCounts(input: QueueInput) {
  const { dueIds, newIds, totalDue, totalNew } = buildStudyQueue(input);
  return {
    dueReviews: dueIds.length,
    newCards: newIds.length,
    totalDue,
    totalNew,
  };
}
