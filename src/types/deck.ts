import type { CEFRLevel } from './flashcard';
import type { LanguageCode, TranslationMap } from './language';

export interface Deck {
  id: string;
  title: TranslationMap;
  description: TranslationMap;
  targetLanguage: LanguageCode;
  supportedExplanationLanguages: LanguageCode[];
  level: CEFRLevel;
  category: string;
  tags: string[];
  cardIds: string[];
  totalCards: number;
  version: number;
}
