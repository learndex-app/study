import { createEmptyCard, State } from 'ts-fsrs';
import type { CardProgress, Deck, Flashcard, LearningProfile } from '../types';
import { progressKey } from '../db/repositories';

export function makeCard(
  id: string,
  options: {
    source?: string;
    active?: boolean;
    deckId?: string;
    level?: Flashcard['level'];
  } = {},
): Flashcard {
  const source = options.source ?? 'ro';
  return {
    id,
    deckId: options.deckId ?? 'deck-1',
    contentVersion: 1,
    languages: { source, explanation: 'en' },
    level: options.level ?? 'A2',
    difficulty: 1,
    tags: [],
    context: { category: 'test', scenario: 'test', description: { en: 'test' } },
    sentence: {
      text: 'Test sentence.',
      translation: { en: 'Test sentence.' },
      literalTranslation: { en: 'Test sentence.' },
      segments: [],
    },
    tokens: [
      {
        id: 't1',
        text: 'Test',
        lemma: 'test',
        translations: { en: 'test' },
        partOfSpeech: 'NOUN',
        grammaticalRole: 'noun',
        sentenceRole: 'subject',
        visualGroup: 'subject',
        morphology: {},
        notes: {},
      },
    ],
    grammar: [],
    sentenceAnalysis: {
      subject: { tokenIds: ['t1'], text: 'Test', implicit: false, description: {} },
      predicate: { tokenIds: [], type: 'nominal-predicate' },
      objects: [],
      complements: [],
    },
    pronunciation: { ipa: null, audioUrl: null, ttsText: 'Test sentence.' },
    learning: { newCard: true, active: options.active ?? true },
  };
}

export function makeProfile(patch: Partial<LearningProfile> = {}): LearningProfile {
  return {
    id: 'profile_test',
    motherLanguage: 'en',
    targetLanguage: 'ro',
    explanationLanguage: 'en',
    dailyNewCards: 10,
    dailyReviewLimit: 100,
    learningMode: 'sentence-first',
    showLiteralTranslation: true,
    showGrammarAnalysis: true,
    showSentenceDiagram: true,
    showPronunciation: false,
    reviewSettings: {
      desiredRetention: 0.9,
      maximumIntervalDays: 365,
      learningSteps: ['1m', '10m'],
      relearningSteps: ['10m'],
    },
    ...patch,
  };
}

export function makeDeck(
  cardIds: string[],
  targetLanguage = 'ro',
  id = 'deck-1',
): Deck {
  return {
    id,
    title: { en: 'Deck' },
    description: { en: 'Deck' },
    targetLanguage,
    supportedExplanationLanguages: ['en'],
    level: 'A2',
    category: 'test',
    tags: [],
    cardIds,
    totalCards: cardIds.length,
    version: 1,
  };
}

export function makeProgress(
  cardId: string,
  profileId = 'profile_test',
  now: Date = new Date('2026-11-25T19:00:00.000Z'),
  state = State.Review,
  language = 'ro',
): CardProgress {
  const fsrs = createEmptyCard(now);
  return {
    id: progressKey(profileId, cardId),
    profileId,
    cardId,
    language,
    fsrs: {
      ...fsrs,
      state,
      due: now,
      reps: state === State.New ? 0 : 2,
      last_review: state === State.New ? undefined : now,
    },
    firstSeenAt: now,
    updatedAt: now,
  };
}
