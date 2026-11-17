import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../providers';
import showcase from '../../../../data/showcase.json';
import { languages } from '../../../../data';
import { localizedLanguageName, pickTranslation } from '../../../lib/language';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import { cx } from '../../../lib/cx';
import type { SentenceToken } from '../../../types';
import { TokenDetailSheet } from '../../../components/token/TokenDetailSheet';
import { TokenPopover } from '../../../components/token/TokenPopover';

const GROUP_STYLES: Record<string, string> = {
  negation: 'bg-red-500/15 text-red-700 dark:text-red-300',
  verb: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  object: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  'indirect-object': 'bg-teal-500/15 text-teal-700 dark:text-teal-300',
  modifier: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
  grammar: 'bg-yellow-500/15 text-yellow-800 dark:text-yellow-300',
  subject: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  connector: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
  other: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export function HomeShowcase() {
  const { t, uiLanguage } = useApp();
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
  const current = showcase[index];
  const selectedToken = current.tokens.find(
    (token) => token.id === selectedTokenId,
  ) as SentenceToken | undefined;

  useEffect(() => {
    setSelectedTokenId(null);
  }, [index]);

  useEffect(() => {
    if (paused || reduced || selectedTokenId || showcase.length < 2) return;
    const timer = window.setInterval(
      () => setIndex((value) => (value + 1) % showcase.length),
      5000,
    );
    return () => window.clearInterval(timer);
  }, [paused, reduced, selectedTokenId]);

  return (
    <div className="relative flex items-center justify-center">
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div className="mb-5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>{t('site.home.cardLabel')}</span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {current.level}
          </span>
        </div>

        <div className="min-h-[7rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.code}
              initial={reduced ? { opacity: 0 } : { opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, x: -16 }}
              transition={{ duration: reduced ? 0 : 0.28, ease: 'easeOut' }}
            >
              <p
                lang={current.code}
                className="font-serif text-3xl text-slate-900 dark:text-slate-50"
              >
                {current.sentence}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {current.tokens.map((token) => (
                  <button
                    key={token.id}
                    type="button"
                    onClick={() => setSelectedTokenId(token.id)}
                    aria-label={pickTranslation(
                      token.translations,
                      uiLanguage,
                      current.code,
                    )}
                    className={cx(
                      'rounded-md px-2 py-1 text-sm transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500',
                      GROUP_STYLES[token.visualGroup] ?? GROUP_STYLES.other,
                      selectedTokenId === token.id && 'scale-105 ring-2 ring-amber-500',
                    )}
                  >
                    {token.text}
                  </button>
                ))}
              </div>
              <p className="mt-6 border-t border-slate-200 pt-4 text-slate-700 dark:border-slate-800 dark:text-slate-300">
                {pickTranslation(current.translations, uiLanguage, 'en')}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          {t('site.home.cardHint')}
        </p>

        <div className="mt-5 flex flex-wrap justify-center gap-1.5">
          {showcase.map((item, itemIndex) => (
            <button
              key={item.code}
              type="button"
              onClick={() => setIndex(itemIndex)}
              aria-label={localizedLanguageName(item.code, uiLanguage, languages)}
              aria-pressed={itemIndex === index}
              className={cx(
                'h-8 w-9 rounded-md text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500',
                itemIndex === index
                  ? 'bg-amber-500 text-stone-950'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700',
              )}
            >
              {item.code.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {selectedToken && (
        <>
          <TokenDetailSheet
            token={selectedToken}
            explanationLanguage={uiLanguage}
            fallbackLanguage={current.code}
            open
            onClose={() => setSelectedTokenId(null)}
          />
          <TokenPopover
            token={selectedToken}
            explanationLanguage={uiLanguage}
            fallbackLanguage={current.code}
            open
            onClose={() => setSelectedTokenId(null)}
          />
        </>
      )}
    </div>
  );
}
