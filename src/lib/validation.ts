import { z } from 'zod';

const LanguageCodeSchema = z.string().min(2).max(10);
const TranslationMapSchema = z.record(z.string(), z.string());

export const LanguageInfoSchema = z.object({
  code: LanguageCodeSchema,
  name: z.string().min(1),
  nativeName: z.string().min(1),
  script: z.string().min(1),
  direction: z.enum(['ltr', 'rtl']),
  locale: z.string().min(1),
});

export const LanguagesFileSchema = z.object({
  languages: z.array(LanguageInfoSchema).min(1),
});

const CEFRLevelSchema = z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);

export const DeckSchema = z.object({
  id: z.string().min(1),
  title: TranslationMapSchema,
  description: TranslationMapSchema,
  targetLanguage: LanguageCodeSchema,
  supportedExplanationLanguages: z.array(LanguageCodeSchema),
  level: CEFRLevelSchema,
  category: z.string().min(1),
  tags: z.array(z.string()),
  cardIds: z.array(z.string()),
  totalCards: z.number().int().nonnegative(),
  version: z.number().int().positive(),
});

export const DecksFileSchema = z.object({
  decks: z.array(DeckSchema),
});

const PartOfSpeechSchema = z.enum([
  'NOUN',
  'PROPN',
  'VERB',
  'AUX',
  'ADJ',
  'ADV',
  'PRON',
  'DET',
  'ADP',
  'NUM',
  'CONJ',
  'PART',
  'INTJ',
  'PUNCT',
  'OTHER',
]);

const SentenceRoleSchema = z.enum([
  'subject',
  'verb',
  'auxiliary',
  'object',
  'direct-object',
  'indirect-object',
  'complement',
  'complement-verb',
  'modifier',
  'negation',
  'marker',
  'connector',
  'other',
]);

const VisualGroupSchema = z.enum([
  'subject',
  'verb',
  'object',
  'indirect-object',
  'modifier',
  'negation',
  'grammar',
  'connector',
  'other',
]);

const MorphologySchema = z.record(
  z.string(),
  z.union([z.string(), z.number(), z.boolean()]),
);

const SentenceTokenSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  lemma: z.string(),
  translations: TranslationMapSchema,
  partOfSpeech: PartOfSpeechSchema,
  grammaticalRole: z.string(),
  sentenceRole: SentenceRoleSchema,
  visualGroup: VisualGroupSchema,
  morphology: MorphologySchema,
  notes: TranslationMapSchema,
});

const SentenceSegmentSchema = z.object({
  id: z.string().min(1),
  text: z.string(),
  tokenIds: z.array(z.string()),
});

const GrammarNoteSchema = z.object({
  id: z.string().min(1),
  title: TranslationMapSchema,
  description: TranslationMapSchema,
  highlightTokenIds: z.array(z.string()),
  importance: z.enum(['low', 'medium', 'high']),
});

const SentenceAnalysisSchema = z.object({
  subject: z.object({
    tokenIds: z.array(z.string()),
    text: z.string().nullable(),
    implicit: z.boolean(),
    description: TranslationMapSchema,
  }),
  predicate: z.object({ tokenIds: z.array(z.string()), type: z.string() }),
  objects: z.array(
    z.object({
      tokenIds: z.array(z.string()),
      type: z.string(),
      description: TranslationMapSchema,
    }),
  ),
  complements: z.array(
    z.object({
      tokenIds: z.array(z.string()),
      type: z.string(),
      description: TranslationMapSchema,
    }),
  ),
});

export const FlashcardSchema = z.object({
  id: z.string().min(1),
  deckId: z.string().min(1),
  contentVersion: z.number().int().positive(),
  languages: z.object({
    source: LanguageCodeSchema,
    explanation: LanguageCodeSchema,
  }),
  level: CEFRLevelSchema,
  difficulty: z.number(),
  tags: z.array(z.string()),
  context: z.object({
    category: z.string(),
    scenario: z.string(),
    description: TranslationMapSchema,
  }),
  sentence: z.object({
    text: z.string().min(1),
    translation: TranslationMapSchema,
    literalTranslation: TranslationMapSchema,
    segments: z.array(SentenceSegmentSchema),
  }),
  tokens: z.array(SentenceTokenSchema).min(1),
  grammar: z.array(GrammarNoteSchema),
  sentenceAnalysis: SentenceAnalysisSchema,
  pronunciation: z.object({
    ipa: z.string().nullable(),
    audioUrl: z.string().nullable(),
    ttsText: z.string(),
  }),
  learning: z.object({
    newCard: z.boolean(),
    active: z.boolean(),
  }),
});

export const LearningProfileSchema = z.object({
  id: z.string().min(1),
  motherLanguage: LanguageCodeSchema,
  targetLanguage: LanguageCodeSchema,
  explanationLanguage: LanguageCodeSchema,
  dailyNewCards: z.number().int().nonnegative(),
  dailyReviewLimit: z.number().int().nonnegative(),
  learningMode: z.enum(['sentence-first', 'translation-first']),
  showLiteralTranslation: z.boolean(),
  showGrammarAnalysis: z.boolean(),
  showSentenceDiagram: z.boolean(),
  showPronunciation: z.boolean(),
  reviewSettings: z.object({
    desiredRetention: z.number().min(0.7).max(0.99),
    maximumIntervalDays: z.number().int().positive(),
    learningSteps: z.array(z.string()),
    relearningSteps: z.array(z.string()),
  }),
});

export const StoredSettingsSchema = z.object({
  profileId: z.string().min(1),
  theme: z.enum(['light', 'dark', 'system']),
  audioAutoplay: z.boolean(),
  showLiteralTranslation: z.boolean(),
  showGrammarAnalysis: z.boolean(),
  showSentenceDiagram: z.boolean(),
  speechProvider: z.enum(['browser', 'piper']).default('piper'),
  speechSpeed: z.enum(['slow', 'normal', 'fast']).default('normal'),
  selectedVoices: z.record(z.string(), z.string()).default({}),
  selectedDeckIds: z.array(z.string()).default([]),
});

export type ValidationIssue = { source: string; message: string };

function formatIssues(source: string, issues: z.ZodIssue[]): ValidationIssue[] {
  return issues.map((issue) => ({
    source,
    message: `${issue.path.join('.') || '(root)'}: ${issue.message}`,
  }));
}

/** Parse a card collection (single object or array), returning all issues. */
export function validateCardCollection(
  value: unknown,
  source: string,
): { cards: z.infer<typeof FlashcardSchema>[]; issues: ValidationIssue[] } {
  const candidates = Array.isArray(value) ? value : [value];
  const cards: z.infer<typeof FlashcardSchema>[] = [];
  const issues: ValidationIssue[] = [];
  candidates.forEach((candidate, index) => {
    const result = FlashcardSchema.safeParse(candidate);
    if (result.success) {
      cards.push(result.data);
    } else {
      issues.push(...formatIssues(`${source}[${index}]`, result.error.issues));
    }
  });
  return { cards, issues };
}
