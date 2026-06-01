import type { SentenceToken } from '../../types';
import { cx } from '../../lib/cx';

interface TokenHighlightProps {
  token: SentenceToken;
  highlighted?: boolean;
  onClick?: (tokenId: string) => void;
}

/** Compact token pill used in the diagram and grammar notes. */
export function TokenHighlight({
  token,
  highlighted = false,
  onClick,
}: TokenHighlightProps) {
  const className = cx(
    'vg',
    `vg-${token.visualGroup}`,
    'rounded-md px-2 py-1 text-xs font-medium transition-colors duration-200',
    highlighted && 'token-colored ring-1 ring-slate-400 dark:ring-slate-500',
    !highlighted && 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  );

  if (!onClick) return <span className={className}>{token.text}</span>;

  return (
    <button type="button" className={className} onClick={() => onClick(token.id)}>
      {token.text}
    </button>
  );
}
