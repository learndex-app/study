import type { LanguageCode, TranslationMap } from './language';

export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type PartOfSpeech =
  | 'NOUN'
  | 'PROPN'
  | 'VERB'
  | 'AUX'
  | 'ADJ'
  | 'ADV'
  | 'PRON'
  | 'DET'
  | 'ADP'
  | 'NUM'
  | 'CONJ'
  | 'PART'
  | 'INTJ'
  | 'PUNCT'
  | 'OTHER';

export type SentenceRole =
  | 'subject'
  | 'verb'
  | 'auxiliary'
  | 'object'
  | 'direct-object'
  | 'indirect-object'
  | 'complement'
  | 'complement-verb'
  | 'modifier'
  | 'negation'
  | 'marker'
  | 'connector'
  | 'other';

export type VisualGroup =
  | 'subject'
  | 'verb'
  | 'object'
  | 'indirect-object'
  | 'modifier'
  | 'negation'
  | 'grammar'
  | 'connector'
  | 'other';

export interface TokenMorphology {
  person?: number;
  number?: 'singular' | 'plural';
  gender?: 'masculine' | 'feminine' | 'neuter';
  case?: string;
  tense?: string;
  mood?: string;
  verbForm?: string;
  voice?: string;
  aspect?: string;
  definiteness?: 'definite' | 'indefinite';
  degree?: 'positive' | 'comparative' | 'superlative';
  [key: string]: string | number | boolean | undefined;
}

export interface SentenceToken {
  id: string;
  text: string;
  lemma: string;
  translations: TranslationMap;
  partOfSpeech: PartOfSpeech;
  grammaticalRole: string;
  sentenceRole: SentenceRole;
  visualGroup: VisualGroup;
  morphology: TokenMorphology;
  notes: TranslationMap;
}

export interface SentenceSegment {
  id: string;
  text: string;
  tokenIds: string[];
}

export interface SentenceContent {
  text: string;
  translation: TranslationMap;
  literalTranslation: TranslationMap;
  segments: SentenceSegment[];
}

export interface GrammarNote {
  id: string;
  title: TranslationMap;
  description: TranslationMap;
  highlightTokenIds: string[];
  importance: 'low' | 'medium' | 'high';
}

export interface SentenceAnalysis {
  subject: {
    tokenIds: string[];
    text: string | null;
    implicit: boolean;
    description: TranslationMap;
  };
  predicate: { tokenIds: string[]; type: string };
  objects: Array<{
    tokenIds: string[];
    type: string;
    description: TranslationMap;
  }>;
  complements: Array<{
    tokenIds: string[];
    type: string;
    description: TranslationMap;
  }>;
}

export interface Flashcard {
  id: string;
  deckId: string;
  contentVersion: number;
  languages: { source: LanguageCode; explanation: LanguageCode };
  level: CEFRLevel;
  difficulty: number;
  tags: string[];
  context: {
    category: string;
    scenario: string;
    description: TranslationMap;
  };
  sentence: SentenceContent;
  tokens: SentenceToken[];
  grammar: GrammarNote[];
  sentenceAnalysis: SentenceAnalysis;
  pronunciation: {
    ipa: string | null;
    audioUrl: string | null;
    ttsText: string;
  };
  /** Content-level flags only. No scheduling state lives in content JSON. */
  learning: { newCard: boolean; active: boolean };
}
