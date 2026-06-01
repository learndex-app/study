import { useCallback, useMemo, useReducer } from 'react';
import type {
  CardProgress,
  Deck,
  Flashcard,
  LearningProfile,
  Rating,
  StoredStudySession,
} from '../../types';
import { isNewCard } from '../../services/fsrs/scheduler';
import { IDLE_STUDY_STATE, studyReducer, type StudyState } from './studyReducer';
import { buildStudyQueue, getStudyCounts, type StudyMode } from './studyQueue';

interface UseStudySessionInput {
  cards: Flashcard[];
  cardsById: Record<string, Flashcard>;
  decks: Deck[];
  profile: LearningProfile;
  mode: StudyMode;
  selectedDeckIds: string[];
  progress: CardProgress[];
  applyRating: (cardId: string, rating: Rating) => Promise<void>;
  session: StoredStudySession | null;
  setSession: (session: StoredStudySession | null) => void;
}

function newSessionId(profileId: string): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${profileId}:${random}`;
}

function validSession(
  session: StoredStudySession | null,
  input: UseStudySessionInput,
): StoredStudySession | null {
  if (!session) return null;
  const cardIds = session.cardIds.filter((id) => {
    const card = input.cardsById[id];
    return (
      Boolean(card?.learning.active) &&
      card.languages.source === input.profile.targetLanguage
    );
  });
  if (cardIds.length === 0) return null;
  return {
    ...session,
    cardIds,
    completedIds: session.completedIds.filter((id) => cardIds.includes(id)),
  };
}

export function useStudySession(input: UseStudySessionInput) {
  const {
    cards,
    cardsById,
    decks,
    profile,
    mode,
    selectedDeckIds,
    progress,
    applyRating,
    session,
    setSession,
  } = input;

  const [state, dispatch] = useReducer(
    studyReducer,
    undefined,
    (): StudyState => {
      const restored = validSession(session, input);
      return restored
        ? studyReducer(IDLE_STUDY_STATE, { type: 'restore', session: restored })
        : IDLE_STUDY_STATE;
    },
  );

  const counts = useMemo(
    () => getStudyCounts({ cards, decks, progress, profile, selectedDeckIds }),
    [cards, decks, progress, profile, selectedDeckIds],
  );

  const currentCard =
    state.status === 'active' ? (cardsById[state.cardIds[state.index]] ?? null) : null;

  const start = useCallback(() => {
    const now = new Date();
    const { cardIds } = buildStudyQueue({
      cards,
      decks,
      progress,
      profile,
      now,
      mode,
      selectedDeckIds,
    });
    dispatch({ type: 'start', cardIds, now });
    setSession(
      cardIds.length > 0
        ? {
            id: newSessionId(profile.id),
            profileId: profile.id,
            language: profile.targetLanguage,
            mode,
            startedAt: now,
            cardIds,
            completedIds: [],
          }
        : null,
    );
  }, [cards, decks, progress, profile, mode, selectedDeckIds, setSession]);

  const reveal = useCallback(() => dispatch({ type: 'reveal' }), []);

  const rate = useCallback(
    async (rating: Rating) => {
      if (!currentCard || !state.revealed) return;
      const record = progress.find((item) => item.cardId === currentCard.id);
      const wasNew = !record || isNewCard(record.fsrs);
      const now = new Date();

      await applyRating(currentCard.id, rating);
      dispatch({ type: 'rate', cardId: currentCard.id, wasNew });

      const completedIds = [...state.completedIds, currentCard.id];
      if (completedIds.length >= state.cardIds.length) {
        setSession(null);
        return;
      }
      setSession({
        id: session?.id ?? newSessionId(profile.id),
        profileId: profile.id,
        language: profile.targetLanguage,
        mode: session?.mode ?? mode,
        startedAt: state.startedAt ?? now,
        cardIds: state.cardIds,
        completedIds,
        summary: {
          newCards: state.newDone + (wasNew ? 1 : 0),
          reviews: state.reviewsDone + (wasNew ? 0 : 1),
        },
      });
    },
    [
      currentCard,
      state.revealed,
      state.completedIds,
      state.cardIds,
      state.startedAt,
      state.newDone,
      state.reviewsDone,
      progress,
      session,
      mode,
      profile.id,
      applyRating,
      setSession,
    ],
  );

  const reset = useCallback(() => {
    dispatch({ type: 'reset' });
    setSession(null);
  }, [setSession]);

  return { state, currentCard, counts, start, reveal, rate, reset };
}
