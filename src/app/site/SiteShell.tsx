import type { ReactNode } from 'react';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { Faq } from '../../components/site/Faq';
import { parseSitePath } from './routing';

interface SiteShellProps {
  path: string;
  onNavigate: (path: string) => void;
  children: ReactNode;
}

export function SiteShell({ path, onNavigate, children }: SiteShellProps) {
  const route = parseSitePath(path);
  const showFaq = !(route.page === 'blog' && !route.slug);
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <SiteHeader path={path} onNavigate={onNavigate} />
      <main className="flex-1">
        {children}
        {showFaq && <Faq />}
      </main>
      <SiteFooter />
    </div>
  );
}
