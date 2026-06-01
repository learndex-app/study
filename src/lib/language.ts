import type {
  Flashcard,
  LanguageCode,
  LanguageInfo,
  TranslationMap,
} from '../types';

/**
 * Pick the best available translation without assuming English (or any
 * other language) is present. Falls back to the card's authored
 * explanation language, then to the first non-empty value.
 */
export function pickTranslation(
  map: TranslationMap | undefined | null,
  preferred: LanguageCode,
  fallback?: LanguageCode,
): string {
  if (!map) return '';
  const direct = map[preferred];
  if (typeof direct === 'string' && direct.trim()) return direct;
  if (fallback) {
    const secondary = map[fallback];
    if (typeof secondary === 'string' && secondary.trim()) return secondary;
  }
  const first = Object.values(map).find(
    (value) => typeof value === 'string' && value.trim().length > 0,
  );
  return first ?? '';
}

export function getLanguageInfo(
  languages: LanguageInfo[],
  code: LanguageCode,
): LanguageInfo | undefined {
  return languages.find((language) => language.code === code);
}

/** Language name written in the given display language, e.g. tr+es -> İspanyolca. */
export function localizedLanguageName(
  code: LanguageCode,
  displayLanguage: LanguageCode,
  languages: LanguageInfo[] = [],
): string {
  try {
    const locale = languages.find((item) => item.code === displayLanguage)?.locale ?? displayLanguage;
    const displayNames = new Intl.DisplayNames([locale], { type: 'language' });
    const name = displayNames.of(code);
    if (name && name !== code) return name;
  } catch {
    // Fall back to the registry name below.
  }
  return languages.find((item) => item.code === code)?.name ?? code;
}

export function languageLabel(
  languages: LanguageInfo[],
  code: LanguageCode,
): string {
  const info = getLanguageInfo(languages, code);
  return info ? info.nativeName || info.name : code;
}

/**
 * Explanation language is profile-driven. Cards advertise the language
 * they were authored in; that is used only as a fallback.
 */
export function explanationLanguageFor(
  card: Flashcard,
  profileExplanationLanguage: LanguageCode,
): LanguageCode {
  return profileExplanationLanguage || card.languages.explanation;
}

export function translationFallbackFor(card: Flashcard): LanguageCode {
  return card.languages.explanation;
}
