import { useState } from 'react';
import { Info } from 'lucide-react';
import { cx } from '../../lib/cx';

interface InfoHintProps {
  text: string;
}

/** Click-to-open help text. Native title tooltips are unreliable on touch. */
export function InfoHint({ text }: InfoHintProps) {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-flex align-middle">
      <button
        type="button"
        aria-label={text}
        aria-expanded={open}
        title={text}
        onClick={() => setOpen((value) => !value)}
        className={cx(
          'inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200',
          open && 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
        )}
      >
        <Info size={13} />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute left-1/2 top-7 z-30 w-56 -translate-x-1/2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs font-normal leading-relaxed text-slate-700 shadow-lg dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          {text}
        </span>
      )}
    </span>
  );
}
