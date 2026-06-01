import { describe, expect, it } from 'vitest';
import sampleCards from '../../data/cards/ro/a1/ro-basic-conversation-001.json';
import decksFile from '../../data/decks/ro/a1.json';
import languagesFile from '../../data/languages.json';
import profileFile from '../../data/learning-profile.json';
import {
  DeckSchema,
  FlashcardSchema,
  LanguagesFileSchema,
  LearningProfileSchema,
  validateCardCollection,
} from './validation';
import { pickTranslation } from './language';

describe('static content schemas', () => {
  it('accepts the shipped language registry, decks and profile', () => {
    expect(LanguagesFileSchema.safeParse(languagesFile).success).toBe(true);
    expect(LearningProfileSchema.safeParse(profileFile).success).toBe(true);
    for (const deck of decksFile.decks) {
      expect(DeckSchema.safeParse(deck).success).toBe(true);
    }
  });

  it('accepts every sample card', () => {
    const { cards, issues } = validateCardCollection(sampleCards, 'sample.json');
    expect(issues).toEqual([]);
    expect(cards).toHaveLength(6);
  });

  it('requires all eight language keys on translated fields', () => {
    const keys = ['ro', 'en', 'tr', 'fr', 'it', 'es', 'de', 'pl', 'ar', 'nl', 'fi', 'sv'];
    const card = sampleCards[0];
    expect(Object.keys(card.sentence.translation).sort()).toEqual([...keys].sort());
    expect(Object.keys(card.context.description).sort()).toEqual([...keys].sort());
    expect(Object.keys(card.tokens[0].notes).sort()).toEqual([...keys].sort());
  });

  it('rejects a card with a missing required field', () => {
    const { id, ...withoutId } = sampleCards[0];
    expect(id).toBeTruthy();
    expect(FlashcardSchema.safeParse(withoutId).success).toBe(false);
  });

  it('rejects an unknown visual group', () => {
    const invalid = {
      ...sampleCards[0],
      tokens: sampleCards[0].tokens.map((token, index) =>
        index === 0 ? { ...token, visualGroup: 'banana' } : token,
      ),
    };
    expect(FlashcardSchema.safeParse(invalid).success).toBe(false);
  });
});

describe('translation lookup', () => {
  it('prefers the requested language, then the fallback, then any value', () => {
    const map = { en: 'hello', tr: 'merhaba' };
    expect(pickTranslation(map, 'tr', 'en')).toBe('merhaba');
    expect(pickTranslation(map, 'fr', 'en')).toBe('hello');
    expect(pickTranslation(map, 'fr')).toBe('hello');
    expect(pickTranslation({}, 'en')).toBe('');
  });
});
