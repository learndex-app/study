import { useApp } from '../../../app/providers';
import { HomeShowcase } from './HomeShowcase';
import { ArrowRight, BookOpenCheck, Download, Ear, Eye, Layers3, Map, Sparkles } from 'lucide-react';
import { followHref } from '../../../lib/navigate';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

const STEPS = [
  ['site.how.1.title', 'site.how.1.desc', BookOpenCheck],
  ['site.how.2.title', 'site.how.2.desc', Eye],
  ['site.how.3.title', 'site.how.3.desc', Layers3],
  ['site.how.4.title', 'site.how.4.desc', Sparkles],
] as const;

const BENEFITS = [
  ['site.benefit.local.title', 'site.benefit.local.desc', Download],
  ['site.benefit.offline.title', 'site.benefit.offline.desc', Ear],
  ['site.benefit.sentence.title', 'site.benefit.sentence.desc', BookOpenCheck],
  ['site.benefit.visual.title', 'site.benefit.visual.desc', Map],
  ['site.benefit.srs.title', 'site.benefit.srs.desc', Sparkles],
  ['site.benefit.free.title', 'site.benefit.free.desc', Layers3],
] as const;

export function HomePage({ onNavigate }: HomePageProps) {
  const { t } = useApp();

  return (
    <div>
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-28">
          <div className="flex flex-col justify-center">
            <span className="mb-6 w-fit rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-300">
              {t('site.home.badge')}
            </span>
            <h1 className="font-serif text-4xl leading-tight text-slate-900 dark:text-slate-50 sm:text-6xl">
              {t('site.home.title')}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-500 dark:text-slate-400">
              {t('site.home.subtitle')}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a
                href="/study"
                onClick={(event) => followHref(event, '/study', onNavigate)}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-amber-500 px-5 text-sm font-semibold text-stone-950 transition-colors hover:bg-amber-400"
              >
                {t('site.home.cta')}
                <ArrowRight size={16} />
              </a>
              <a
                href="#how"
                onClick={(event) => {
                  event.preventDefault();
                  document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex h-11 items-center rounded-lg border border-slate-300 px-5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {t('site.home.secondary')}
              </a>
            </div>
            <p className="mt-4 text-xs text-slate-900 dark:text-slate-500">{t('site.home.caption')}</p>
          </div>

          <HomeShowcase />
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="font-serif text-3xl text-slate-900 dark:text-slate-50 sm:text-4xl">{t('site.how.title')}</h2>
        <p className="mt-3 text-slate-500 dark:text-slate-400">{t('site.how.subtitle')}</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([titleKey, descKey, Icon], index) => (
            <div key={titleKey} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="mb-4 flex items-center justify-between">
                <Icon size={20} className="text-amber-400" />
                <span className="font-serif text-2xl text-white/20">{index + 1}</span>
              </div>
              <h3 className="font-medium text-slate-900 dark:text-slate-100">{t(titleKey)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{t(descKey)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="font-serif text-3xl text-slate-900 dark:text-slate-50 sm:text-4xl">{t('site.why.title')}</h2>
          <p className="mt-3 text-slate-500 dark:text-slate-400">{t('site.why.subtitle')}</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map(([titleKey, descKey, Icon]) => (
              <div key={titleKey} className="rounded-xl border border-slate-200 dark:border-slate-800 p-5">
                <Icon size={18} className="text-amber-400" />
                <h3 className="mt-4 font-medium text-slate-900 dark:text-slate-100">{t(titleKey)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{t(descKey)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-8 text-center sm:p-12">
          <h2 className="font-serif text-3xl text-slate-900 dark:text-slate-50 sm:text-4xl">{t('site.free.title')}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-slate-500 dark:text-slate-400">{t('site.free.desc')}</p>
          <a
            href="/study"
            onClick={(event) => followHref(event, '/study', onNavigate)}
            className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-amber-500 px-5 text-sm font-semibold text-stone-950 hover:bg-amber-400"
          >
            {t('site.free.cta')}
            <ArrowRight size={16} />
          </a>
        </div>
      </section>
    </div>
  );
}
