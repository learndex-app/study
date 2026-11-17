import { useApp } from '../../../app/providers';
import { learnPath } from '../routing';
import { BookOpenCheck, BrainCircuit, Globe2, Layers3, Map, WifiOff } from 'lucide-react';
import { availableTargetLanguages, languages } from '../../../../data';
import { localizedLanguageName } from '../../../lib/language';
import { followHref } from '../../../lib/navigate';

interface FeaturesPageProps {
  onNavigate: (path: string) => void;
}

const FEATURES = [
  ['site.features.1.title', 'site.features.1.desc', BookOpenCheck],
  ['site.features.2.title', 'site.features.2.desc', Layers3],
  ['site.features.3.title', 'site.features.3.desc', Map],
  ['site.features.4.title', 'site.features.4.desc', BrainCircuit],
  ['site.features.5.title', 'site.features.5.desc', WifiOff],
  ['site.features.6.title', 'site.features.6.desc', Globe2],
] as const;

export function FeaturesPage({ onNavigate }: FeaturesPageProps) {
  const { t, uiLanguage } = useApp();

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h1 className="font-serif text-4xl text-slate-900 dark:text-slate-50 sm:text-5xl">{t('site.features.title')}</h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-500 dark:text-slate-400">{t('site.features.subtitle')}</p>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(([titleKey, descKey, Icon]) => (
          <div key={titleKey} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <Icon size={20} className="text-amber-400" />
            <h2 className="mt-5 font-medium text-slate-900 dark:text-slate-100">{t(titleKey)}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{t(descKey)}</p>
          </div>
        ))}
      </div>

      <div className="mt-20 border-t border-slate-200 dark:border-slate-800 pt-14">
        <h2 className="font-serif text-3xl text-slate-900 dark:text-slate-50">{t('site.languages.title', { language: 'any' })}</h2>
        <p className="mt-3 text-slate-500 dark:text-slate-400">{t('site.languages.subtitle')}</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {availableTargetLanguages.map((code) => {
            const name = localizedLanguageName(code, uiLanguage, languages);
            return (
              <a
                key={code}
                href={learnPath(uiLanguage, code)}
                hrefLang={uiLanguage}
                onClick={(event) =>
                  followHref(event, learnPath(uiLanguage, code), onNavigate)
                }
                className="flex items-center justify-between rounded-xl border border-slate-200 p-4 text-start transition-colors hover:border-amber-500/40 hover:bg-white dark:border-slate-800 dark:hover:bg-slate-900"
              >
                <span>
                  <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                    {t('site.languages.title', { language: name })}
                  </span>
                  <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{code.toUpperCase()}</span>
                </span>
                <span className="text-amber-600 dark:text-amber-400">→</span>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
