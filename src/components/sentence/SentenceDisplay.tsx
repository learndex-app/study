import { useMemo } from 'react';
import type { Flashcard, SentenceSegment, SentenceToken } from '../../types';
import { SentenceSegmentView } from './SentenceSegment';

interface SentenceDisplayProps {
  card: Flashcard;
  colored: boolean;
  highlightedTokenIds: string[];
  selectedTokenId: string | null;
  onTokenClick: (tokenId: string) => void;
  direction?: 'ltr' | 'rtl';
}

export function SentenceDisplay({
  card,
  colored,
  highlightedTokenIds,
  selectedTokenId,
  onTokenClick,
  direction = 'ltr',
}: SentenceDisplayProps) {
  const tokensById = useMemo(
    () => Object.fromEntries(card.tokens.map((token) => [token.id, token])),
    [card.tokens],
  );

  const segments: SentenceSegment[] =
    card.sentence.segments.length > 0
      ? card.sentence.segments
      : [
          {
            id: 'whole-sentence',
            text: card.sentence.text,
            tokenIds: card.tokens.map((token) => token.id),
          },
        ];

  return (
    <div
      lang={card.languages.source}
      dir={direction}
      className="flex flex-wrap gap-x-2 gap-y-1.5 text-2xl leading-relaxed text-slate-900 sm:text-3xl dark:text-slate-50"
    >
      {segments.map((segment) => (
        <SentenceSegmentView
          key={segment.id}
          segment={segment}
          tokensById={tokensById as Record<string, SentenceToken>}
          colored={colored}
          highlightedTokenIds={highlightedTokenIds}
          selectedTokenId={selectedTokenId}
          onTokenClick={onTokenClick}
        />
      ))}
    </div>
  );
}
