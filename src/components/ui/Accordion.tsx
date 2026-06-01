import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface AccordionProps {
  title: ReactNode;
  meta?: ReactNode;
  /** Omit for uncontrolled usage. */
  open?: boolean;
  onToggle?: () => void;
  defaultOpen?: boolean;
  children: ReactNode;
  className?: string;
}

export function Accordion({
  title,
  meta,
  open,
  onToggle,
  defaultOpen = false,
  children,
  className,
}: AccordionProps) {
  const reduced = useReducedMotion();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;
  const handleToggle = () => {
    if (onToggle) onToggle();
    else setInternalOpen((value) => !value);
  };

  return (
    <div className={cx('rounded-xl border border-slate-200 dark:border-slate-800', className)}>
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{title}</span>
          {meta && <span className="text-xs text-slate-500 dark:text-slate-400">{meta}</span>}
        </span>
        <ChevronDown
          size={18}
          className={cx(
            'shrink-0 text-slate-500 transition-transform duration-200',
            isOpen && 'rotate-180',
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.25, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="border-t border-slate-100 px-4 py-3 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
