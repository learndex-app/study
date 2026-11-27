import type { ReactNode } from 'react';
import {
  AppContext,
  DEFAULT_STORED_SETTINGS,
  type AppContextValue,
} from '../app/providers';
import { defaultProfile, languages } from '../../data';
import { translate, type MessageKey } from '../i18n/translate';

const noop = () => undefined;

/** Minimal context for rendering public pages to static HTML at build time. */
export function StaticAppProvider({
  lang,
  children,
}: {
  lang: string;
  children: ReactNode;
}) {
  const value: AppContextValue = {
    languages,
    decks: [],
    cards: [],
    cardsById: {},
    dataIssues: [],
    contentLoading: false,
    storageError: false,
    needsOnboarding: false,
    uiLanguage: lang,
    setUiLanguage: noop,
    t: (key, vars) => translate(lang, key as MessageKey, vars),
    completeOnboarding: async () => undefined,
    profile: defaultProfile,
    updateProfile: async () => undefined,
    resetProfile: async () => undefined,
    progress: [],
    applyRating: async () => undefined,
    resetAllProgress: async () => undefined,
    settings: DEFAULT_STORED_SETTINGS,
    updateSettings: async () => undefined,
    session: null,
    setSession: async () => undefined,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
