import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface ProgressBarProps {
  value: number;
  label?: string;
}

export function ProgressBar({ value, label }: ProgressBarProps) {
  const reduced = useReducedMotion();
  const percent = Math.max(0, Math.min(100, Math.round(value * 100)));

  return (
    <div className="w-full">
      {label && (
        <div className="mb-1 flex justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>{label}</span>
          <span>{percent}%</span>
        </div>
      )}
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <motion.div
          className="h-full rounded-full bg-slate-800 dark:bg-slate-200"
          initial={false}
          animate={{ width: `${percent}%` }}
          transition={{ duration: reduced ? 0 : 0.4, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
