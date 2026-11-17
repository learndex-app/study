import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '../../providers';
import { loadLanguageContent } from '../../../../data';
import type { Flashcard, VisualGroup } from '../../../types';
import {
  getLanguageInfo,
  localizedLanguageName,
  pickTranslation,
} from '../../../lib/language';
import { SentenceDisplay } from '../../../components/sentence/SentenceDisplay';
import { SentenceLegend } from '../../../components/sentence/SentenceLegend';
import { SentenceDiagram } from '../../../components/sentence/SentenceDiagram';
import { LiteralTranslation } from '../../../components/sentence/LiteralTranslation';
import { GrammarAccordion } from '../../../components/grammar/GrammarAccordion';
import { TokenHighlight } from '../../../components/token/TokenHighlight';
import { TokenDetailSheet } from '../../../components/token/TokenDetailSheet';
import { TokenPopover } from '../../../components/token/TokenPopover';
import { Accordion } from '../../../components/ui/Accordion';
import { followHref } from '../../../lib/navigate';
import { learnPath, sitePath } from '../routing';

interface LearnPageProps {
  mainLang: string;
  targetLang: string;
  onNavigate: (path: string) => void;
  /** Preloaded card for static rendering; the browser still loads its own. */
  initialCard?: Flashcard | null;
}

export function LearnPage({
  mainLang,
  targetLang,
  onNavigate,
  initialCard = null,
}: LearnPageProps) {
  const { t, languages } = useApp();
  const [card, setCard] = useState<Flashcard | null>(initialCard);
  const [loading, setLoading] = useState(!initialCard);
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
  const [activeLegendGroup, setActiveLegendGroup] = useState<VisualGroup | null>(null);
  const [grammarHighlight, setGrammarHighlight] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadLanguageContent(targetLang)
      .then((content) => {
        if (!active) return;
        const showcaseId = `${targetLang}_grammar_b1_0001`;
        setCard(content.cardsById[showcaseId] ?? content.cards[0] ?? null);
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setCard(null);
          setLoading(false);
        }
      });
    return () => { active = false; };
  }, [targetLang]);

  const highlightedTokenIds = useMemo(() => {
    const ids = new Set<string>(grammarHighlight);
    if (activeLegendGroup && card) {
      card.tokens
        .filter((token) => token.visualGroup === activeLegendGroup)
        .forEach((token) => ids.add(token.id));
    }
    return [...ids];
  }, [card, grammarHighlight, activeLegendGroup]);

  const mainInfo = getLanguageInfo(languages, mainLang);
  const targetInfo = getLanguageInfo(languages, targetLang);
  const mainName = localizedLanguageName(mainLang, mainLang, languages);
  const targetName = localizedLanguageName(targetLang, mainLang, languages);
  const selectedToken = card?.tokens.find((token) => token.id === selectedTokenId);
  const detailProps = selectedToken
    ? { token: selectedToken, explanationLanguage: mainLang, fallbackLanguage: mainLang }
    : null;

  const otherTargets = languages
    .filter((language) => language.code !== targetLang && language.code !== mainLang)
    .slice(0, 8);

  if (loading) {
    return <div className="mx-auto max-w-4xl px-4 py-20 text-slate-900 dark:text-slate-500">…</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <a
        href={sitePath(mainLang, 'home')}
        hrefLang={mainLang}
        onClick={(event) => followHref(event, sitePath(mainLang, 'home'), onNavigate)}
        className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
      >
        <ArrowLeft size={14} />
        {t('site.learn.back')}
      </a>

      <h1 className="mt-6 font-serif text-4xl text-slate-900 dark:text-slate-50 sm:text-5xl">
        {t('site.learn.title', { language: targetName })}
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-500 dark:text-slate-400">
        {t('site.learn.subtitle', {
          target: targetName,
          main: mainName,
        })}
      </p>

      {card ? (
        <div className="mt-10 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-900 dark:text-slate-500">
            <span>{t('site.learn.cardLabel')}</span>
            <span>{t('site.learn.explain', { language: mainName })}</span>
          </div>

          <SentenceDisplay
            card={card}
            colored
            highlightedTokenIds={highlightedTokenIds}
            selectedTokenId={selectedTokenId}
            onTokenClick={setSelectedTokenId}
            direction={targetInfo?.direction}
          />
          <div className="mt-4">
            <SentenceLegend activeGroup={activeLegendGroup} onSelect={setActiveLegendGroup} />
          </div>

          <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-900 dark:text-slate-500">
              {t('card.translation')}
            </p>
            <p className="mt-2 text-lg text-slate-900 dark:text-slate-100" lang={mainLang} dir={mainInfo?.direction}>
              {pickTranslation(card.sentence.translation, mainLang, card.languages.explanation)}
            </p>
          </div>

          <div className="mt-5">
            <p className="mb-2 text-xs uppercase tracking-wide text-slate-900 dark:text-slate-500">{t('card.literal')}</p>
            <LiteralTranslation
              card={card}
              explanationLanguage={mainLang}
              fallbackLanguage={card.languages.explanation}
            />
          </div>

          <div className="mt-6 space-y-3">
            <Accordion title={t('card.wordBreakdown')} meta={t('card.tokens', { count: card.tokens.length })}>
              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {card.tokens.map((token) => (
                  <li key={token.id} className="flex flex-wrap items-baseline gap-x-2 gap-y-1 py-1.5">
                    <TokenHighlight
                      token={token}
                      highlighted={highlightedTokenIds.includes(token.id)}
                      onClick={setSelectedTokenId}
                    />
                    <span className="text-sm text-slate-200">
                      {pickTranslation(token.translations, mainLang, card.languages.explanation)}
                    </span>
                    <span className="text-xs text-slate-500">
                      {token.partOfSpeech} · {token.grammaticalRole}
                    </span>
                  </li>
                ))}
              </ul>
            </Accordion>

            <Accordion title={t('card.structure')} meta={t('card.structureMeta')}>
              <SentenceDiagram
                card={card}
                explanationLanguage={mainLang}
                fallbackLanguage={card.languages.explanation}
                highlightedTokenIds={highlightedTokenIds}
                onTokenClick={setSelectedTokenId}
              />
            </Accordion>

            <GrammarAccordion
              card={card}
              explanationLanguage={mainLang}
              fallbackLanguage={card.languages.explanation}
              highlightedTokenIds={highlightedTokenIds}
              onHighlight={setGrammarHighlight}
              onTokenClick={setSelectedTokenId}
            />
          </div>
        </div>
      ) : (
        <p className="mt-10 text-slate-900 dark:text-slate-500">—</p>
      )}

      <a
        href={`/study?lang=${targetLang}`}
        onClick={(event) => followHref(event, `/study?lang=${targetLang}`, onNavigate)}
        className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-amber-500 px-5 text-sm font-semibold text-stone-950 hover:bg-amber-400"
      >
        {t('site.learn.try', { language: targetName })}
        <ArrowRight size={16} />
      </a>

      <div className="mt-16 border-t border-slate-200 dark:border-slate-800 pt-8">
        <h2 className="font-serif text-2xl text-slate-900 dark:text-slate-100">{t('site.learn.footerTitle')}</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {otherTargets.map((language) => {
            const href = learnPath(mainLang, language.code);
            return (
              <a
                key={language.code}
                href={href}
                hrefLang={mainLang}
                onClick={(event) => followHref(event, href, onNavigate)}
                className="rounded-full border border-slate-200 px-3 py-1.5 text-xs text-slate-500 hover:border-amber-500/40 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
              >
                {localizedLanguageName(language.code, mainLang, languages)}
              </a>
            );
          })}
        </div>
      </div>

      {detailProps && (
        <>
          <TokenDetailSheet {...detailProps} open onClose={() => setSelectedTokenId(null)} />
          <TokenPopover {...detailProps} open onClose={() => setSelectedTokenId(null)} />
        </>
      )}
    </div>
  );
}
