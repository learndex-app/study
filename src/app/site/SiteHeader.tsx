import { useState } from 'react';
import { BookOpen, Check, ChevronDown, Globe, Home, Moon, Sun } from 'lucide-react';
import { useApp } from '../providers';
import { languages } from '../../../data';
import { cx } from '../../lib/cx';
import { followHref } from '../../lib/navigate';
import { Button } from '../../components/ui/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../components/ui/DropdownMenu';
import {
  pathForLanguage,
  parseSitePath,
  sitePath,
  type SitePage,
} from './routing';

interface SiteHeaderProps {
  path: string;
  onNavigate: (path: string) => void;
}

export function SiteHeader({ path, onNavigate }: SiteHeaderProps) {
  const { t, uiLanguage, settings, updateSettings } = useApp();
  const [languageOpen, setLanguageOpen] = useState(false);
  const route = parseSitePath(path);
  const { lang, page } = route;
  const isDark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const languagePath = (code: string) => pathForLanguage(code, route);

  const links: Array<{
    page: Exclude<SitePage, 'learn'>;
    label: string;
    icon: typeof Home;
  }> = [
    { page: 'home', label: t('site.nav.home'), icon: Home },
    { page: 'features', label: t('site.nav.features'), icon: BookOpen },
    { page: 'blog', label: t('site.nav.blog'), icon: BookOpen },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <a
          href={sitePath(lang, 'home')}
          onClick={(event) => followHref(event, sitePath(lang, 'home'), onNavigate)}
          className="flex items-center gap-2.5 rounded-lg text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
        >
          <img src="/logo.svg" alt="" aria-hidden="true" className="h-9 w-9" />
          <span className="font-serif text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">LearnDex</span>
        </a>

        <nav className="me-auto ms-4 hidden items-center gap-1 sm:flex" aria-label="Site">
          {links.map((link) => {
            const target = sitePath(lang, link.page);
            return (
              <a
                key={link.page}
                href={target}
                onClick={(event) => followHref(event, target, onNavigate)}
                aria-current={page === link.page ? 'page' : undefined}
                className={cx(
                  'rounded-lg px-3 py-2 text-sm transition-colors',
                  page === link.page
                    ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-50'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100',
                )}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <DropdownMenu open={languageOpen} onOpenChange={setLanguageOpen}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Site language"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-100 px-2 py-1.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <Globe size={14} />
              {uiLanguage.toUpperCase()}
              <ChevronDown size={12} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Site language</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {languages.map((language) => {
              const href = languagePath(language.code);
              return (
                <DropdownMenuItem
                  key={language.code}
                  asChild
                  onSelect={() => setLanguageOpen(false)}
                >
                  <a
                    href={href}
                    hrefLang={language.code}
                    aria-current={language.code === uiLanguage ? 'true' : undefined}
                    onClick={(event) => {
                      if (
                        event.metaKey ||
                        event.ctrlKey ||
                        event.shiftKey ||
                        event.altKey ||
                        event.button !== 0
                      ) {
                        return;
                      }
                      followHref(event, href, (path) => {
                        setLanguageOpen(false);
                        onNavigate(path);
                      });
                    }}
                    className="flex items-center justify-between gap-3"
                  >
                    <span>
                      {language.nativeName}{' '}
                      <span className="text-slate-400">({language.code.toUpperCase()})</span>
                    </span>
                    {language.code === uiLanguage && <Check size={14} className="text-amber-500" />}
                  </a>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        <a
          href="/study"
          onClick={(event) => followHref(event, '/study', onNavigate)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
        >
          {t('site.nav.start')}
        </a>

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
