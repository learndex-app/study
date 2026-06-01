import type { SentenceSegment, SentenceToken } from '../../types';
import { Token } from '../token/Token';

interface SentenceSegmentProps {
  segment: SentenceSegment;
  tokensById: Record<string, SentenceToken>;
  colored: boolean;
  highlightedTokenIds: string[];
  selectedTokenId: string | null;
  onTokenClick: (tokenId: string) => void;
}

function trailingPunctuation(segment: SentenceSegment, tokens: SentenceToken[]): string {
  const last = tokens[tokens.length - 1];
  if (!last) return '';
  const index = segment.text.lastIndexOf(last.text);
  const remainder = index >= 0 ? segment.text.slice(index + last.text.length) : '';
  const match = remainder.match(/^\s*([\p{P}\p{S}]+)$/u);
  return match ? match[1] : '';
}

export function SentenceSegmentView({
  segment,
  tokensById,
  colored,
  highlightedTokenIds,
  selectedTokenId,
  onTokenClick,
}: SentenceSegmentProps) {
  const tokens = segment.tokenIds
    .map((id) => tokensById[id])
    .filter((token): token is SentenceToken => Boolean(token));
  const punctuation = trailingPunctuation(segment, tokens);

  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1 whitespace-pre-wrap">
      {tokens.length > 0 ? (
        tokens.map((token) => (
          <Token
            key={token.id}
            token={token}
            colored={colored}
            highlighted={highlightedTokenIds.includes(token.id)}
            selected={selectedTokenId === token.id}
            onClick={onTokenClick}
          />
        ))
      ) : (
        <span>{segment.text}</span>
      )}
      {punctuation && <span className="text-slate-400">{punctuation}</span>}
    </span>
  );
}
