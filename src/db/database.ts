import Dexie, { type EntityTable } from 'dexie';
import type {
  CardProgress,
  DeckProgress,
  LearningProfile,
  ReviewLogRecord,
  StoredSettings,
  StoredStudySession,
} from '../types';

/**
 * Mutable user data only. Static deck/card JSON is never copied in here.
 * Dexie version numbering handles user-data schema migrations.
 */
export class AppDatabase extends Dexie {
  profiles!: EntityTable<LearningProfile, 'id'>;
  cardProgress!: EntityTable<CardProgress, 'id'>;
  reviewLogs!: EntityTable<ReviewLogRecord, 'id'>;
  deckProgress!: EntityTable<DeckProgress, 'id'>;
  studySessions!: EntityTable<StoredStudySession, 'id'>;
  settings!: EntityTable<StoredSettings, 'profileId'>;

  constructor() {
    super('sentence-flashcards');

    this.version(1).stores({
      profiles: 'id, targetLanguage',
      cardProgress: 'id, profileId, cardId, language, fsrs.due',
      reviewLogs:
        '++id, profileId, cardId, language, [profileId+language], [profileId+cardId], reviewedAt',
      deckProgress: 'id, profileId, deckId',
      studySessions: 'id, profileId, language, [profileId+language], startedAt',
      settings: 'profileId',
    });
  }
}

export const db = new AppDatabase();
