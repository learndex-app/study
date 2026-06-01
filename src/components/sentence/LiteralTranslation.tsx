import type { Flashcard, LanguageCode } from '../../types';
import { pickTranslation } from '../../lib/language';

interface LiteralTranslationProps {
  card: Flashcard;
  explanationLanguage: LanguageCode;
  fallbackLanguage: LanguageCode;
}

export function LiteralTranslation({
  card,
  explanationLanguage,
  fallbackLanguage,
}: LiteralTranslationProps) {
  const literal = pickTranslation(
    card.sentence.literalTranslation,
    explanationLanguage,
    fallbackLanguage,
  );
  if (!literal) return null;

  return (
    <p className="text-sm italic text-slate-600 dark:text-slate-400">{literal}</p>
  );
}
