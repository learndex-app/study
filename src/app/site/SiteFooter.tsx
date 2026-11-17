import { useApp } from '../providers';
import { availableTargetLanguages, languages } from '../../../data';
import { localizedLanguageName } from '../../lib/language';
import { learnPath, sitePath } from './routing';
import { analyticsEnabled } from '../../lib/analytics';
import { openCookiePreferences } from '../../components/site/CookieConsent';

export function SiteFooter() {
  const { t, uiLanguage } = useApp();
  const targets = availableTargetLanguages.filter((code) => code !== uiLanguage);

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-12 text-sm text-slate-600 dark:text-slate-400">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <img src="/logo.svg" alt="" aria-hidden="true" className="h-7 w-7" />
            <span className="font-serif text-lg font-bold text-slate-900 dark:text-slate-100">LearnDex</span>
          </div>
          <p className="mt-4 max-w-xs text-xs leading-relaxed">{t('site.footer.tagline')}</p>
        </div>

        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
            {t('site.footer.rights')}
          </h3>
          <ul className="space-y-2 text-xs">
            <li><a href="/study" className="hover:text-slate-900 dark:hover:text-slate-100">{t('site.nav.start')}</a></li>
            <li><a href={sitePath(uiLanguage, 'home')} hrefLang={uiLanguage} className="hover:text-slate-900 dark:hover:text-slate-100">{t('site.nav.home')}</a></li>
            <li><a href={sitePath(uiLanguage, 'blog')} hrefLang={uiLanguage} className="hover:text-slate-900 dark:hover:text-slate-100">{t('site.nav.blog')}</a></li>
            <li><a href={sitePath(uiLanguage, 'terms')} hrefLang={uiLanguage} className="hover:text-slate-900 dark:hover:text-slate-100">{t('site.footer.terms')}</a></li>
            <li><a href={sitePath(uiLanguage, 'privacy')} hrefLang={uiLanguage} className="hover:text-slate-900 dark:hover:text-slate-100">{t('site.footer.privacy')}</a></li>
            {analyticsEnabled() && (
              <li>
                <button
                  type="button"
                  onClick={() => void openCookiePreferences()}
                  className="text-start hover:text-slate-900 dark:hover:text-slate-100"
                >
                  {t('site.footer.cookies')}
                </button>
              </li>
            )}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
            {t('site.learn.footerTitle')}
          </h3>
          <div className="grid grid-cols-1 gap-x-6 gap-y-2 text-xs sm:grid-cols-2">
            {targets.map((code) => (
              <a key={code} href={learnPath(uiLanguage, code)} hrefLang={uiLanguage} className="hover:text-amber-400">
                {t('site.learn.title', {
                  language: localizedLanguageName(code, uiLanguage, languages),
                })}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
