import { describe, expect, it } from 'vitest';
import {
  availableTargetLanguages,
  languageCodes,
  languages,
  loadLanguageContent,
} from '../../data';
import type { Flashcard } from '../types';

const TARGETS = ['ro', 'fr', 'it', 'es', 'de', 'pl', 'nl', 'fi', 'sv', 'en'];

function allMaps(card: Flashcard): Record<string, string>[] {
  return [
    card.context.description,
    card.sentence.translation,
    card.sentence.literalTranslation,
    ...card.tokens.map((token) => token.translations),
    ...card.tokens.map((token) => token.notes),
    ...card.grammar.flatMap((note) => [note.title, note.description]),
    card.sentenceAnalysis.subject.description,
    ...card.sentenceAnalysis.objects.map((object) => object.description),
    ...card.sentenceAnalysis.complements.map((complement) => complement.description),
  ];
}

describe('shipped content integrity', () => {
  it('exposes all ten target languages with content', () => {
    expect(availableTargetLanguages.sort()).toEqual([...TARGETS].sort());
    expect(languageCodes).toEqual(languages.map((language) => language.code));
  });

  it('loads 380 decks and 2280 cards with no validation issues', async () => {
    let deckCount = 0;
    let cardCount = 0;
    for (const target of TARGETS) {
      const content = await loadLanguageContent(target);
      expect(content.issues, `${target} validation issues`).toEqual([]);
      deckCount += content.decks.length;
      cardCount += content.cards.length;
      for (const deck of content.decks) {
        expect(deck.supportedExplanationLanguages.sort()).toEqual([...languageCodes].sort());
        expect(deck.cardIds).toHaveLength(6);
        for (const id of deck.cardIds) {
          const card = content.cardsById[id];
          expect(card, `${deck.id} missing ${id}`).toBeDefined();
          expect(card.deckId).toBe(deck.id);
        }
      }
    }
    expect(deckCount).toBe(380);
    expect(cardCount).toBe(2280);
  });

  it('gives every translated field all twelve language keys', async () => {
    for (const target of TARGETS) {
      const { cards } = await loadLanguageContent(target);
      for (const card of cards) {
        expect(card.learning).not.toHaveProperty('srs');
        for (const map of allMaps(card)) {
          expect(Object.keys(map).sort()).toEqual([...languageCodes].sort());
        }
      }
    }
  });

  it('keeps all token references inside the same card', async () => {
    for (const target of TARGETS) {
      const { cards } = await loadLanguageContent(target);
      for (const card of cards) {
        const tokenIds = card.tokens.map((token) => token.id);
        expect(new Set(tokenIds).size).toBe(tokenIds.length);
        const available = new Set(tokenIds);
        const referenced = [
          ...card.sentence.segments.flatMap((segment) => segment.tokenIds),
          ...card.grammar.flatMap((note) => note.highlightTokenIds),
          ...card.sentenceAnalysis.subject.tokenIds,
          ...card.sentenceAnalysis.predicate.tokenIds,
          ...card.sentenceAnalysis.objects.flatMap((object) => object.tokenIds),
          ...card.sentenceAnalysis.complements.flatMap((complement) => complement.tokenIds),
        ];
        for (const id of referenced) {
          expect(available.has(id), `${card.id} references unknown token ${id}`).toBe(true);
        }
      }
    }
  });
});
