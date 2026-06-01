import { motion } from 'framer-motion';
import type { SentenceToken } from '../../types';
import { cx } from '../../lib/cx';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface TokenProps {
  token: SentenceToken;
  colored: boolean;
  highlighted: boolean;
  selected: boolean;
  onClick: (tokenId: string) => void;
}

export function Token({ token, colored, highlighted, selected, onClick }: TokenProps) {
  const reduced = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={() => onClick(token.id)}
      whileTap={reduced ? undefined : { scale: 0.94 }}
      transition={{ duration: 0.18 }}
      title={token.lemma}
      aria-label={`${token.text} — ${token.grammaticalRole}`}
      className={cx(
        'vg',
        `vg-${token.visualGroup}`,
        'rounded-md px-1 py-0.5 font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500',
        colored && 'token-colored',
        highlighted && 'ring-2 ring-slate-800/70 dark:ring-slate-200/70',
        selected && 'ring-2 ring-sky-500',
        !colored && 'hover:bg-slate-100 dark:hover:bg-slate-800',
      )}
    >
      {token.text}
    </motion.button>
  );
}
