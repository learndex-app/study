import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { LanguageCode, SentenceToken } from '../../types';
import { pickTranslation } from '../../lib/language';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { Button } from '../ui/Button';
import { useApp } from '../../app/providers';

const MORPHOLOGY_LABELS: Record<string, string> = {
  person: 'Person',
  number: 'Number',
  gender: 'Gender',
  case: 'Case',
  tense: 'Tense',
  mood: 'Mood',
  verbForm: 'Verb form',
  voice: 'Voice',
  aspect: 'Aspect',
  definiteness: 'Definiteness',
  degree: 'Degree',
};

export interface TokenDetailBodyProps {
  token: SentenceToken;
  explanationLanguage: LanguageCode;
  fallbackLanguage: LanguageCode;
}

export function TokenDetailBody({
  token,
  explanationLanguage,
  fallbackLanguage,
}: TokenDetailBodyProps) {
  const { t } = useApp();
  const translation = pickTranslation(
    token.translations,
    explanationLanguage,
    fallbackLanguage,
  );
  const note = pickTranslation(token.notes, explanationLanguage, fallbackLanguage);
  const morphology = Object.entries(token.morphology).filter(
    ([, value]) => value !== undefined && value !== '',
  );

  return (
    <div className="space-y-4">
      <div>
        <div className="text-2xl font-semibold text-slate-900 dark:text-slate-50">
          {token.text}
        </div>
        <div className="text-sm text-slate-500 dark:text-slate-400">
          {token.lemma !== token.text
            ? `${t('token.lemma')}: ${token.lemma}`
            : token.lemma}
        </div>
      </div>

      {translation && (
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {t('token.translation')}
          </div>
          <div className="mt-1 text-base text-slate-800 dark:text-slate-200">
            {translation}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {t('token.pos')}
          </div>
          <div className="mt-0.5 text-slate-800 dark:text-slate-200">
            {token.partOfSpeech}
          </div>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {t('token.role')}
          </div>
          <div className="mt-0.5 text-slate-800 dark:text-slate-200">
            {token.grammaticalRole}
          </div>
        </div>
      </div>

      {morphology.length > 0 && (
        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
            {t('token.morphology')}
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            {morphology.map(([key, value]) => (
              <div key={key} className="flex justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">
                  {MORPHOLOGY_LABELS[key] ?? key}
                </dt>
                <dd className="font-medium text-slate-800 dark:text-slate-200">
                  {String(value)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {note && (
        <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {note}
        </div>
      )}
    </div>
  );
}

interface TokenPopoverProps extends TokenDetailBodyProps {
  open: boolean;
  onClose: () => void;
}

/** Desktop presentation: a soft fade/scale panel beside the card. */
export function TokenPopover({ open, onClose, ...bodyProps }: TokenPopoverProps) {
  const reduced = useReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          className="fixed right-6 top-24 z-40 hidden w-80 rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-700 dark:bg-slate-900 md:block"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: reduced ? 0 : 0.2 }}
        >
          <div className="mb-3 flex justify-end">
            <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close word detail">
              <X size={16} />
            </Button>
          </div>
          <TokenDetailBody {...bodyProps} />
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
