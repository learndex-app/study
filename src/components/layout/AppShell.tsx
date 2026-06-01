import type { ReactNode } from 'react';
import type { AppView } from '../../app/routes';
import { useApp } from '../../app/providers';
import { Header } from './Header';
import { InstallPrompt } from '../pwa/InstallPrompt';

interface AppShellProps {
  view: AppView;
  onNavigate: (view: AppView) => void;
  children: ReactNode;
}

export function AppShell({ view, onNavigate, children }: AppShellProps) {
  const { t, storageError } = useApp();
  return (
    <div className="flex min-h-screen flex-col">
      <Header view={view} onNavigate={onNavigate} />
      {storageError && (
        <div className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          {t('common.storageUnavailable')}
        </div>
      )}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
      <footer className="px-4 pb-6 text-center text-xs text-slate-400 dark:text-slate-600">
        {t('dashboard.footer')}
      </footer>
      <InstallPrompt />
    </div>
  );
}
