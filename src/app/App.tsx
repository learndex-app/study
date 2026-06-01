import { useCallback, useEffect, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Dashboard } from '../features/progress/Dashboard';
import { OnboardingPage } from '../features/onboarding/OnboardingPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { StudySession } from '../features/study/StudySession';
import type { StudyMode } from '../features/study/studyQueue';
import { useApp } from './providers';
import { parseSitePath } from './site/routing';
import type { AppView } from './routes';
import { SiteShell } from './site/SiteShell';
import { HomePage } from './site/pages/HomePage';
import { FeaturesPage } from './site/pages/FeaturesPage';
import { BlogPage } from './site/pages/BlogPage';
import { PricingPage } from './site/pages/PricingPage';
import { LearnPage } from './site/pages/LearnPage';
import { LegalPage } from './site/pages/LegalPage';
import { availableTargetLanguages } from '../../data';
import { applySeo, getSeo } from '../lib/seo';
import { CookieConsent } from '../components/site/CookieConsent';
import { GoogleAnalytics } from '../components/site/GoogleAnalytics';

type StudyNavigate = (view: AppView, mode?: StudyMode) => void;

function currentLocation() {
  return window.location.pathname + window.location.search;
}

export function App() {
  const [location, setLocation] = useState(currentLocation);
  const [view, setView] = useState<AppView>('dashboard');
  const [studyMode, setStudyMode] = useState<StudyMode>('mixed');
  const [pathname] = location.split('?');
  const { contentLoading, needsOnboarding, t, languages, profile, updateProfile, setUiLanguage } =
    useApp();

  useEffect(() => {
    const onPopState = () => setLocation(currentLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const routeLanguage = pathname.startsWith('/study')
    ? profile.motherLanguage
    : parseSitePath(pathname).lang;

  useEffect(() => {
    const language = languages.find((item) => item.code === routeLanguage);
    document.documentElement.lang = routeLanguage;
    document.documentElement.dir = language?.direction === 'rtl' ? 'rtl' : 'ltr';
  }, [languages, routeLanguage]);

  useEffect(() => {
    setUiLanguage(routeLanguage);
  }, [routeLanguage, setUiLanguage]);

  useEffect(() => {
    applySeo(getSeo(pathname, routeLanguage));
  }, [pathname, routeLanguage]);

  useEffect(() => {
    const [path, search] = location.split('?');
    if (!path.startsWith('/study')) return;
    const requested = new URLSearchParams(search).get('lang');
    if (requested && availableTargetLanguages.includes(requested) && requested !== profile.targetLanguage) {
      void updateProfile({ targetLanguage: requested });
    }
    // Intentionally keyed on location: a language link should apply once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  const navigateStudy = useCallback<StudyNavigate>((next, mode = 'mixed') => {
    setStudyMode(mode);
    setView(next);
  }, []);

  const navigateSite = useCallback((path: string) => {
    window.history.pushState({}, '', path);
    setLocation(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isStudy = pathname.startsWith('/study');
  const analytics = <GoogleAnalytics path={location} />;
  const consent = <CookieConsent />;

  if (isStudy && needsOnboarding)
    return (
      <>
        <OnboardingPage />
        {analytics}
        {consent}
      </>
    );

  if (!isStudy) {
    const route = parseSitePath(pathname);
    let page = <HomePage onNavigate={navigateSite} />;
    if (route.page === 'features') page = <FeaturesPage onNavigate={navigateSite} />;
    else if (route.page === 'blog')
      page = <BlogPage slug={route.slug} onNavigate={navigateSite} />;
    else if (route.page === 'pricing') page = <PricingPage onNavigate={navigateSite} />;
    else if (route.page === 'terms') page = <LegalPage kind="terms" />;
    else if (route.page === 'privacy') page = <LegalPage kind="privacy" />;
    else if (route.page === 'learn' && route.slug && availableTargetLanguages.includes(route.slug))
      page = (
        <LearnPage
          mainLang={route.lang}
          targetLang={route.slug}
          onNavigate={navigateSite}
        />
      );
    return (
      <>
        <SiteShell path={pathname} onNavigate={navigateSite}>{page}</SiteShell>
        {analytics}
        {consent}
      </>
    );
  }

  return (
    <>
      <AppShell view={view} onNavigate={navigateStudy}>
        {contentLoading ? (
          <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
            {t('common.loading')}
          </div>
        ) : (
          <>
            {view === 'dashboard' && <Dashboard onNavigate={navigateStudy} />}
            {view === 'study' && (
              <StudySession mode={studyMode} onNavigate={navigateStudy} />
            )}
            {view === 'settings' && <SettingsPage />}
          </>
        )}
      </AppShell>
      {analytics}
      {consent}
    </>
  );
}
