import type { Card, ReviewLog } from 'ts-fsrs';

export type Rating = 'again' | 'hard' | 'good' | 'easy';

/** Per-profile, per-card FSRS state. Stored in IndexedDB, never in content. */
export interface CardProgress {
  id: string;
  profileId: string;
  cardId: string;
  language: string;
  fsrs: Card;
  firstSeenAt: Date;
  updatedAt: Date;
}

export interface ReviewLogRecord {
  id?: number;
  profileId: string;
  cardId: string;
  language: string;
  rating: Rating;
  reviewedAt: Date;
  elapsedDays: number;
  scheduledDays: number;
  previousState: number;
  newState: number;
  fsrs: ReviewLog;
}

export interface DeckProgress {
  id: string;
  profileId: string;
  deckId: string;
  startedAt: Date;
  completedAt?: Date;
}

export type SpeechProvider = 'browser' | 'piper';
export type SpeechSpeed = 'slow' | 'normal' | 'fast';

export interface StoredSettings {
  profileId: string;
  theme: 'light' | 'dark' | 'system';
  audioAutoplay: boolean;
  showLiteralTranslation: boolean;
  showGrammarAnalysis: boolean;
  showSentenceDiagram: boolean;
  speechProvider: SpeechProvider;
  speechSpeed: SpeechSpeed;
  /** Chosen voice id per language, selected from the static catalog. */
  selectedVoices: Record<string, string>;
  /** Empty means all decks; otherwise only these decks enter the study queue. */
  selectedDeckIds: string[];
}

export interface StoredStudySession {
  id: string;
  profileId: string;
  language: string;
  mode?: 'mixed' | 'reviews' | 'new';
  startedAt: Date;
  endedAt?: Date;
  cardIds: string[];
  completedIds: string[];
  summary?: {
    newCards: number;
    reviews: number;
  };
}
