import type { LanguageCode } from './language';

export type LearningMode = 'sentence-first' | 'translation-first';

export interface LearningProfile {
  id: string;
  motherLanguage: LanguageCode;
  targetLanguage: LanguageCode;
  explanationLanguage: LanguageCode;
  dailyNewCards: number;
  dailyReviewLimit: number;
  learningMode: LearningMode;
  showLiteralTranslation: boolean;
  showGrammarAnalysis: boolean;
  showSentenceDiagram: boolean;
  showPronunciation: boolean;
  reviewSettings: {
    desiredRetention: number;
    maximumIntervalDays: number;
    learningSteps: string[];
    relearningSteps: string[];
  };
}
