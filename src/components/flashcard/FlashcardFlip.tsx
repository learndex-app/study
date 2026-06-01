import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface FlashcardFlipProps {
  revealed: boolean;
  front: ReactNode;
  back: ReactNode;
}

export function FlashcardFlip({ revealed, front, back }: FlashcardFlipProps) {
  const reduced = useReducedMotion();

  return (
    <div style={{ perspective: 1200 }} className="w-full">
      <motion.div
        className="grid [transform-style:preserve-3d]"
        animate={
          reduced
            ? { opacity: 1 }
            : { rotateY: revealed ? 180 : 0, scale: revealed ? 0.98 : 1 }
        }
        transition={{ duration: reduced ? 0 : 0.5, ease: [0.2, 0.75, 0.25, 1] }}
      >
        <div
          className="col-start-1 row-start-1 rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
          style={{
            backfaceVisibility: 'hidden',
            pointerEvents: revealed ? 'none' : 'auto',
            opacity: reduced && revealed ? 0 : 1,
          }}
          aria-hidden={revealed}
        >
          {front}
        </div>
        <div
          className="col-start-1 row-start-1 rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
          style={{
            backfaceVisibility: 'hidden',
            transform: reduced ? 'none' : 'rotateY(180deg)',
            pointerEvents: revealed ? 'auto' : 'none',
            opacity: reduced && !revealed ? 0 : 1,
          }}
          aria-hidden={!revealed}
        >
          {back}
        </div>
      </motion.div>
    </div>
  );
}
