import languagesFile from './languages.json';
import profileFile from './learning-profile.json';
import {
  DeckSchema,
  LanguagesFileSchema,
  LearningProfileSchema,
  validateCardCollection,
  type ValidationIssue,
} from '../src/lib/validation';
import type { Deck, Flashcard, LanguageCode, LanguageInfo, LearningProfile } from '../src/types';

const languagesResult = LanguagesFileSchema.safeParse(languagesFile);
const languageIssues: ValidationIssue[] = languagesResult.success
  ? []
  : languagesResult.error.issues.map((issue) => ({
      source: 'languages.json',
      message: `${issue.path.join('.')}: ${issue.message}`,
    }));

export const languages: LanguageInfo[] = languagesResult.success
  ? (languagesResult.data.languages as LanguageInfo[])
  : [];
export const languageCodes: LanguageCode[] = languages.map((language) => language.code);

/** Data is split by language. Only the selected target language is loaded. */
const deckLoaders = import.meta.glob('./decks/*/*.json', { import: 'default' });
const cardLoaders = import.meta.glob('./cards/*/*/*.json', { import: 'default' });

export const availableTargetLanguages: LanguageCode[] = [
  ...new Set(Object.keys(deckLoaders).map((path) => path.split('/')[2])),
].sort();

const profileResult = LearningProfileSchema.safeParse(profileFile);
export const defaultProfile: LearningProfile = profileResult.success
  ? (profileResult.data as LearningProfile)
  : {
      id: 'profile_fallback',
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
    };

export interface LanguageContent {
  decks: Deck[];
  cards: Flashcard[];
  cardsById: Record<string, Flashcard>;
  issues: ValidationIssue[];
}

export const EMPTY_CONTENT: LanguageContent = {
  decks: [],
  cards: [],
  cardsById: {},
  issues: languageIssues,
};

async function loadDeckFile(path: string, loader: () => Promise<unknown>) {
  const raw = await loader();
  const candidates = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object' && 'decks' in raw
      ? (raw as { decks: unknown[] }).decks
      : [raw];
  const decks: Deck[] = [];
  const issues: ValidationIssue[] = [];
  candidates.forEach((candidate, index) => {
    const result = DeckSchema.safeParse(candidate);
    if (result.success) decks.push(result.data as Deck);
    else
      issues.push(
        ...result.error.issues.map((issue) => ({
          source: `${path}[${index}]`,
          message: `${issue.path.join('.')}: ${issue.message}`,
        })),
      );
  });
  return { decks, issues };
}

/** Load and validate only the content for one target language. */
export async function loadLanguageContent(targetLanguage: LanguageCode): Promise<LanguageContent> {
  const deckPaths = Object.keys(deckLoaders).filter(
    (path) => path.split('/')[2] === targetLanguage,
  );
  const cardPaths = Object.keys(cardLoaders).filter(
    (path) => path.split('/')[2] === targetLanguage,
  );

  const [decks, cards] = await Promise.all([
    Promise.all(deckPaths.map((path) => loadDeckFile(path, deckLoaders[path]))),
    Promise.all(
      cardPaths.map(async (path) => {
        const raw = await cardLoaders[path]();
        return validateCardCollection(raw, path);
      }),
    ),
  ]);

  const allDecks = decks.flatMap((result) => result.decks);
  const allCards = cards.flatMap((result) => result.cards as unknown as Flashcard[]);
  const cardsById: Record<string, Flashcard> = {};
  const deckIds = new Set(allDecks.map((deck) => deck.id));
  const referenceIssues: ValidationIssue[] = [];

  for (const card of allCards) {
    if (cardsById[card.id]) {
      referenceIssues.push({
        source: 'content',
        message: `duplicate card id ${card.id}`,
      });
    }
    cardsById[card.id] = card;
    if (!deckIds.has(card.deckId)) {
      referenceIssues.push({
        source: card.id,
        message: `card references unknown deck ${card.deckId}`,
      });
    }
  }

  for (const deck of allDecks) {
    for (const id of deck.cardIds) {
      const card = cardsById[id];
      if (!card) {
        referenceIssues.push({ source: deck.id, message: `missing card ${id}` });
      } else if (card.deckId !== deck.id) {
        referenceIssues.push({
          source: deck.id,
          message: `card ${id} belongs to ${card.deckId}`,
        });
      }
    }
  }

  const issues = [
    ...languageIssues,
    ...decks.flatMap((result) => result.issues),
    ...cards.flatMap((result) => result.issues),
    ...referenceIssues,
  ];

  return { decks: allDecks, cards: allCards, cardsById, issues };
}
