import type { GrammarNote as GrammarNoteType, LanguageCode } from '../../types';
import { pickTranslation } from '../../lib/language';
import { TokenHighlight } from '../token/TokenHighlight';

interface GrammarNoteProps {
  note: GrammarNoteType;
  explanationLanguage: LanguageCode;
  fallbackLanguage: LanguageCode;
  tokensById: Record<string, import('../../types').SentenceToken>;
  highlightedTokenIds: string[];
  onTokenClick: (tokenId: string) => void;
}

const IMPORTANCE_STYLES: Record<GrammarNoteType['importance'], string> = {
  high: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300',
  medium: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  low: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};

export function GrammarNote({
  note,
  explanationLanguage,
  fallbackLanguage,
  tokensById,
  highlightedTokenIds,
  onTokenClick,
}: GrammarNoteProps) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded px-1.5 py-0.5 text-[11px] font-semibold uppercase ${IMPORTANCE_STYLES[note.importance]}`}
        >
          {note.importance}
        </span>
      </div>
      <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        {pickTranslation(note.description, explanationLanguage, fallbackLanguage)}
      </p>
      {note.highlightTokenIds.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {note.highlightTokenIds.map((id) => {
            const token = tokensById[id];
            if (!token) return null;
            return (
              <TokenHighlight
                key={id}
                token={token}
                highlighted={highlightedTokenIds.includes(id)}
                onClick={onTokenClick}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
