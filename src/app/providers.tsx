import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  EMPTY_CONTENT,
  defaultProfile,
  languages,
  loadLanguageContent,
  type LanguageContent,
} from '../../data';
import {
  profileRepository,
  progressRepository,
  sessionsRepository,
  settingsRepository,
} from '../db/repositories';
import { resetProfileProgress, recordReview } from '../services/review/reviewService';
import { translate, type MessageKey } from '../i18n/translate';
import type { ValidationIssue } from '../lib/validation';
import type {
  CardProgress,
  Deck,
  Flashcard,
  LanguageInfo,
  LearningProfile,
  Rating,
  StoredSettings,
  StoredStudySession,
} from '../types';

export interface AppContextValue {
  languages: LanguageInfo[];
  decks: Deck[];
  cards: Flashcard[];
  cardsById: Record<string, Flashcard>;
  dataIssues: ValidationIssue[];
  contentLoading: boolean;
  storageError: boolean;
  needsOnboarding: boolean;
  uiLanguage: string;
  setUiLanguage: (language: string) => void;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  completeOnboarding: (
    profile: LearningProfile,
    settings: StoredSettings,
  ) => Promise<void>;
  profile: LearningProfile;
  updateProfile: (patch: Partial<LearningProfile>) => Promise<void>;
  resetProfile: () => Promise<void>;
  progress: CardProgress[];
  applyRating: (cardId: string, rating: Rating) => Promise<void>;
  resetAllProgress: () => Promise<void>;
  settings: StoredSettings;
  updateSettings: (patch: Partial<StoredSettings>) => Promise<void>;
  session: StoredStudySession | null;
  setSession: (session: StoredStudySession | null) => Promise<void>;
}

export const DEFAULT_STORED_SETTINGS: StoredSettings = {
  profileId: defaultProfile.id,
  theme: 'system',
  audioAutoplay: false,
  showLiteralTranslation: true,
  showGrammarAnalysis: true,
  showSentenceDiagram: true,
  speechProvider: 'piper',
  speechSpeed: 'normal',
  selectedVoices: {},
  selectedDeckIds: [],
};

export const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<LearningProfile | null>(null);
  const [settings, setSettings] = useState<StoredSettings | null>(null);
  const [progress, setProgress] = useState<CardProgress[]>([]);
  const [session, setSessionState] = useState<StoredStudySession | null>(null);
  const [dbLoading, setDbLoading] = useState(true);
  const [storageError, setStorageError] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [uiLanguage, setUiLanguage] = useState(defaultProfile.motherLanguage);

  const [content, setContent] = useState<LanguageContent>(EMPTY_CONTENT);
  const [contentLoading, setContentLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const savedProfiles = await profileRepository.getAll();
      const loadedProfile = savedProfiles[0];

      if (!loadedProfile) {
        if (active) {
          setNeedsOnboarding(true);
          setSettings({
            ...DEFAULT_STORED_SETTINGS,
            profileId: defaultProfile.id,
          });
          setDbLoading(false);
        }
        return;
      }

      const loadedSettings = await settingsRepository.ensure({
        ...DEFAULT_STORED_SETTINGS,
        profileId: loadedProfile.id,
      });
      const loadedProgress = await progressRepository.allForProfile(loadedProfile.id);
      const loadedSession = await sessionsRepository.active(loadedProfile.id);
      if (!active) return;
      setProfile(loadedProfile);
      setSettings(loadedSettings);
      setProgress(loadedProgress);
      setSessionState(loadedSession ?? null);
      setDbLoading(false);
    })().catch(() => {
      if (active) {
        setStorageError(true);
        setDbLoading(false);
      }
    });

    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      void navigator.storage.persist().catch(() => undefined);
    }

    return () => {
      active = false;
    };
  }, []);

  const effectiveProfile = profile ?? defaultProfile;
  const t = useCallback(
    (key: MessageKey, vars?: Record<string, string | number>) =>
      translate(uiLanguage, key, vars),
    [uiLanguage],
  );

  useEffect(() => {
    let active = true;
    setContentLoading(true);
    loadLanguageContent(effectiveProfile.targetLanguage)
      .then((loaded) => {
        if (!active) return;
        setContent(loaded);
        setContentLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setContent(EMPTY_CONTENT);
        setContentLoading(false);
      });
    return () => {
      active = false;
    };
  }, [effectiveProfile.targetLanguage]);

  const updateProfile = useCallback(
    async (patch: Partial<LearningProfile>) => {
      if (!profile) return;
      const next: LearningProfile = {
        ...profile,
        ...patch,
        reviewSettings: { ...profile.reviewSettings, ...patch.reviewSettings },
      };
      await profileRepository.put(next);
      setProfile(next);
      if (patch.motherLanguage) setUiLanguage(patch.motherLanguage);
    },
    [profile],
  );

  const resetProfile = useCallback(async () => {
    await profileRepository.put(defaultProfile);
    setProfile(defaultProfile);
  }, []);

  const completeOnboarding = useCallback(
    async (newProfile: LearningProfile, newSettings: StoredSettings) => {
      await profileRepository.put(newProfile);
      await settingsRepository.put(newSettings);
      setProfile(newProfile);
      setSettings(newSettings);
      setUiLanguage(newProfile.motherLanguage);
      setNeedsOnboarding(false);
    },
    [],
  );

  const applyRating = useCallback(
    async (cardId: string, rating: Rating) => {
      if (!profile) return;
      await recordReview(profile, cardId, rating);
      setProgress(await progressRepository.allForProfile(profile.id));
    },
    [profile],
  );

  const setSession = useCallback(
    async (next: StoredStudySession | null) => {
      setSessionState(next);
      if (!profile) return;
      if (next) {
        await sessionsRepository.put(next);
        return;
      }
      const active = await sessionsRepository.active(profile.id);
      if (active) {
        await sessionsRepository.put({ ...active, endedAt: new Date() });
      }
    },
    [profile],
  );

  const resetAllProgress = useCallback(async () => {
    if (!profile) return;
    await resetProfileProgress(profile.id);
    setProgress([]);
    setSessionState(null);
  }, [profile]);

  const updateSettings = useCallback(
    async (patch: Partial<StoredSettings>) => {
      const next = { ...(settings ?? DEFAULT_STORED_SETTINGS), ...patch };
      await settingsRepository.put(next);
      setSettings(next);
    },
    [settings],
  );

  useEffect(() => {
    const theme = settings?.theme ?? 'system';
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches);
      root.classList.toggle('dark', dark);
      root.style.colorScheme = dark ? 'dark' : 'light';
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [settings?.theme]);

  const value = useMemo<AppContextValue>(
    () => ({
      languages,
      decks: content.decks,
      cards: content.cards,
      cardsById: content.cardsById,
      dataIssues: content.issues,
      contentLoading: contentLoading || dbLoading,
      storageError,
      needsOnboarding,
      uiLanguage,
      setUiLanguage,
      t,
      completeOnboarding,
      profile: effectiveProfile,
      updateProfile,
      resetProfile,
      progress,
      applyRating,
      resetAllProgress,
      settings: settings ?? DEFAULT_STORED_SETTINGS,
      updateSettings,
      session,
      setSession,
    }),
    [
      content,
      contentLoading,
      dbLoading,
      storageError,
      needsOnboarding,
      uiLanguage,
      setUiLanguage,
      t,
      completeOnboarding,
      effectiveProfile,
      updateProfile,
      resetProfile,
      progress,
      applyRating,
      resetAllProgress,
      settings,
      updateSettings,
      session,
      setSession,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
