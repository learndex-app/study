import { useMemo } from 'react';
import type { Flashcard, LanguageCode } from '../../types';
import { pickTranslation } from '../../lib/language';
import { TokenHighlight } from '../token/TokenHighlight';
import { useApp } from '../../app/providers';

interface DiagramGroup {
  id: string;
  label: string;
  type: string;
  tokenIds: string[];
  description?: string;
  implicit?: boolean;
}

interface SentenceDiagramProps {
  card: Flashcard;
  explanationLanguage: LanguageCode;
  fallbackLanguage: LanguageCode;
  highlightedTokenIds: string[];
  onTokenClick: (tokenId: string) => void;
}

export function SentenceDiagram({
  card,
  explanationLanguage,
  fallbackLanguage,
  highlightedTokenIds,
  onTokenClick,
}: SentenceDiagramProps) {
  const { t } = useApp();
  const groups = useMemo<DiagramGroup[]>(() => {
    const analysis = card.sentenceAnalysis;
    const result: DiagramGroup[] = [];

    if (analysis.subject.tokenIds.length > 0 || analysis.subject.implicit) {
      result.push({
        id: 'subject',
        label: 'Subject',
        type: analysis.subject.implicit ? 'implicit' : 'explicit',
        tokenIds: analysis.subject.tokenIds,
        description: pickTranslation(
          analysis.subject.description,
          explanationLanguage,
          fallbackLanguage,
        ),
        implicit: analysis.subject.implicit,
      });
    }

    result.push({
      id: 'predicate',
      label: 'Predicate',
      type: analysis.predicate.type,
      tokenIds: analysis.predicate.tokenIds,
    });

    analysis.objects.forEach((object, index) => {
      result.push({
        id: `object-${index}`,
        label: 'Object',
        type: object.type,
        tokenIds: object.tokenIds,
        description: pickTranslation(object.description, explanationLanguage, fallbackLanguage),
      });
    });

    analysis.complements.forEach((complement, index) => {
      result.push({
        id: `complement-${index}`,
        label: 'Complement',
        type: complement.type,
        tokenIds: complement.tokenIds,
        description: pickTranslation(complement.description, explanationLanguage, fallbackLanguage),
      });
    });

    const usedIds = new Set(result.flatMap((group) => group.tokenIds));
    const extraVerbs = card.tokens.filter(
      (token) =>
        ['verb', 'auxiliary', 'complement-verb'].includes(token.sentenceRole) &&
        !usedIds.has(token.id),
    );
    if (extraVerbs.length > 0) {
      result.push({
        id: 'other-verbs',
        label: 'Other verb',
        type: 'secondary-predicate',
        tokenIds: extraVerbs.map((token) => token.id),
      });
    }

    return result;
  }, [card, explanationLanguage, fallbackLanguage]);

  const tokensById = useMemo(
    () => Object.fromEntries(card.tokens.map((token) => [token.id, token])),
    [card.tokens],
  );

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {groups.map((group) => (
        <div
          key={group.id}
          className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"
        >
          <div className="mb-2 flex flex-wrap items-baseline gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {group.label}
            </span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {group.type}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {group.implicit && (
              <span className="rounded-md border border-dashed border-slate-300 px-2 py-1 text-xs italic text-slate-500 dark:border-slate-600 dark:text-slate-400">
                {t('card.implicitSubject')}
              </span>
            )}
            {group.tokenIds.map((id) => {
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
          {group.description && (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {group.description}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
