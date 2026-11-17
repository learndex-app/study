import type { MessageKey } from '../../../i18n/translate';
import { useApp } from '../../../app/providers';
import { Check, EyeOff, Heart, Server, Sparkles } from 'lucide-react';
import { followHref } from '../../../lib/navigate';
import { sitePath } from '../routing';

interface PricingPageProps {
  onNavigate: (path: string) => void;
}

const INCLUDED: MessageKey[] = [
  'site.pricing.1',
  'site.pricing.2',
  'site.pricing.3',
  'site.pricing.4',
  'site.pricing.5',
  'site.pricing.6',
];

const REASONS: Array<{ icon: typeof Heart; title: MessageKey; body: MessageKey }> = [
  {
    icon: Heart,
    title: 'site.pricing.why.1.h',
    body: 'site.pricing.why.1.p',
  },
  {
    icon: Server,
    title: 'site.pricing.why.2.h',
    body: 'site.pricing.why.2.p',
  },
  {
    icon: EyeOff,
    title: 'site.pricing.why.3.h',
    body: 'site.pricing.why.3.p',
  },
  {
    icon: Sparkles,
    title: 'site.pricing.why.4.h',
    body: 'site.pricing.why.4.p',
  },
];

export function PricingPage({ onNavigate }: PricingPageProps) {
  const { t, uiLanguage } = useApp();

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <h1 className="text-center font-serif text-4xl text-slate-900 dark:text-slate-50 sm:text-5xl">{t('site.pricing.title')}</h1>
      <p className="mx-auto mt-4 max-w-xl text-center text-lg text-slate-500 dark:text-slate-400">{t('site.pricing.subtitle')}</p>

      <div className="mt-12 rounded-2xl border border-amber-500/25 bg-white dark:bg-slate-900 p-8 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-slate-200 dark:border-slate-800 pb-8">
          <div>
            <p className="font-serif text-2xl text-slate-900 dark:text-slate-50">{t('site.pricing.plan')}</p>
            <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">{t('site.pricing.desc')}</p>
          </div>
          <div className="text-end">
            <span className="font-serif text-5xl text-slate-900 dark:text-slate-50">{t('site.pricing.price')}</span>
            <span className="ms-2 text-sm text-slate-900 dark:text-slate-500">{t('site.pricing.forever')}</span>
          </div>
        </div>

        <h2 className="mt-8 text-sm font-medium uppercase tracking-wide text-slate-900 dark:text-slate-500">
          {t('site.pricing.included')}
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {INCLUDED.map((key) => (
            <li key={key} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
              <Check size={16} className="mt-0.5 shrink-0 text-amber-400" />
              {t(key)}
            </li>
          ))}
        </ul>

        <a
          href="/study"
          onClick={(event) => followHref(event, '/study', onNavigate)}
          className="mt-10 inline-flex h-11 w-full items-center justify-center rounded-lg bg-amber-500 text-sm font-semibold text-stone-950 hover:bg-amber-400"
        >
          {t('site.pricing.cta')}
        </a>
        <p className="mt-4 text-center text-xs text-slate-900 dark:text-slate-500">{t('site.pricing.note')}</p>
      </div>

      <section className="mt-16">
        <h2 className="font-serif text-3xl text-slate-900 dark:text-slate-50">
          {t('site.pricing.why.title')}
        </h2>
        <p className="mt-3 max-w-2xl text-slate-500 dark:text-slate-400">
          {t('site.pricing.why.intro')}
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {REASONS.map((reason) => (
            <div
              key={reason.title}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <reason.icon size={20} className="text-amber-500" />
              <h3 className="mt-3 font-medium text-slate-900 dark:text-slate-100">
                {t(reason.title)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t(reason.body)}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm">
          <a
            href={sitePath(uiLanguage, 'terms')}
            className="text-amber-700 underline underline-offset-4 hover:text-amber-500 dark:text-amber-400"
          >
            {t('site.pricing.why.termsLink')}
          </a>
        </p>
      </section>
    </div>
  );
}
