import type { Deck, LanguageCode } from '../../types';

/** Explanation languages actually authored for a given target language. */
export function explanationLanguagesForTarget(
  decks: Deck[],
  targetLanguage: LanguageCode,
): LanguageCode[] {
  const languages = new Set<LanguageCode>();
  for (const deck of decks) {
    if (deck.targetLanguage !== targetLanguage) continue;
    deck.supportedExplanationLanguages.forEach((code) => languages.add(code));
  }
  return [...languages];
}

export function targetLanguagesWithContent(decks: Deck[]): LanguageCode[] {
  return [...new Set(decks.map((deck) => deck.targetLanguage))];
}
