import { Moon, Sun } from 'lucide-react';
import { NAV_ITEMS, type AppView } from '../../app/routes';
import { cx } from '../../lib/cx';
import { languageLabel } from '../../lib/language';
import { useApp } from '../../app/providers';
import { Button } from '../ui/Button';

interface HeaderProps {
  view: AppView;
  onNavigate: (view: AppView) => void;
}

export function Header({ view, onNavigate }: HeaderProps) {
  const { languages, profile, settings, updateSettings, t } = useApp();
  const isDark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="me-auto flex items-center gap-2 rounded-lg text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
        >
          <img
            src="/logo.svg"
            alt=""
            aria-hidden="true"
            className="h-9 w-9 shrink-0"
          />
          <span className="hidden sm:block">
            <span className="block text-sm font-semibold leading-tight text-slate-900 dark:text-slate-100">
              {t('app.name')}
            </span>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              {languageLabel(languages, profile.targetLanguage)} →{' '}
              {languageLabel(languages, profile.explanationLanguage)}
            </span>
          </span>
        </button>

        <nav className="flex items-center gap-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = view === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigate(item.view)}
                aria-current={active ? 'page' : undefined}
                className={cx(
                  'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500',
                  active
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
                )}
              >
                <Icon size={16} />
                <span className="hidden sm:inline">{t(item.labelKey)}</span>
              </button>
            );
          })}
        </nav>

        <Button
          variant="ghost"
          size="sm"
          aria-label="Toggle color theme"
          title={settings.theme}
          onClick={() =>
            updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
          }
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </Button>
      </div>
    </header>
  );
}
