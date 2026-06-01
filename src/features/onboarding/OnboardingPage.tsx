import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useApp } from '../../app/providers';
import { availableTargetLanguages, languages, defaultProfile } from '../../../data';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { InfoHint } from '../../components/ui/InfoHint';
import type { LearningMode, LearningProfile, StoredSettings } from '../../types';
import type { MessageKey } from '../../i18n/translate';

const STEPS: MessageKey[] = [
  'onboarding.step.languages',
  'onboarding.step.goals',
  'onboarding.step.studyView',
  'onboarding.step.scheduler',
  'onboarding.step.review',
];

export function OnboardingPage() {
  const { completeOnboarding, t, setUiLanguage } = useApp();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState<LearningProfile>(defaultProfile);
  const [settings, setSettings] = useState<StoredSettings>({
    profileId: defaultProfile.id,
    theme: 'system',
    audioAutoplay: false,
    showLiteralTranslation: defaultProfile.showLiteralTranslation,
    showGrammarAnalysis: defaultProfile.showGrammarAnalysis,
    showSentenceDiagram: defaultProfile.showSentenceDiagram,
    speechProvider: 'piper',
    speechSpeed: 'normal',
    selectedVoices: {},
    selectedDeckIds: [],
  });

  const [error, setError] = useState('');

  const patchProfile = (patch: Partial<LearningProfile>) =>
    setProfile((previous) => ({ ...previous, ...patch }));
  const patchReview = (patch: Partial<LearningProfile['reviewSettings']>) =>
    setProfile((previous) => ({
      ...previous,
      reviewSettings: { ...previous.reviewSettings, ...patch },
    }));

  const canContinue = () => {
    if (step === 0) {
      return (
        Boolean(profile.motherLanguage) &&
        availableTargetLanguages.includes(profile.targetLanguage) &&
        Boolean(profile.explanationLanguage)
      );
    }
    if (step === 3) {
      return (
        profile.reviewSettings.learningSteps.length > 0 &&
        profile.reviewSettings.relearningSteps.length > 0
      );
    }
    return true;
  };

  const next = () => {
    if (!canContinue()) {
      setError(t('common.error'));
      return;
    }
    setError('');
    setStep((value) => Math.min(STEPS.length - 1, value + 1));
  };

  const back = () => {
    setError('');
    setStep((value) => Math.max(0, value - 1));
  };

  const finish = async () => {
    setSaving(true);
    try {
      await completeOnboarding(profile, settings);
    } finally {
      setSaving(false);
    }
  };

  const languageSelect = (
    label: string,
    value: string,
    hint: string,
    options: string[],
    onChange: (value: string) => void,
  ) => (
    <label className="block">
      <span className="flex items-center gap-1.5 text-sm font-medium text-slate-800 dark:text-slate-200">
        {label}
        <InfoHint text={hint} />
      </span>
      <select
        aria-label={label}
        data-ignore-shortcuts
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
      >
        {options.map((code) => {
          const language = languages.find((item) => item.code === code);
          return (
            <option key={code} value={code}>
              {language ? `${language.nativeName} (${code})` : code}
            </option>
          );
        })}
      </select>
    </label>
  );

  const numberField = (
    label: string,
    value: number,
    hint: string,
    min: number,
    onChange: (value: number) => void,
  ) => (
    <label className="block">
      <span className="flex items-center gap-1.5 text-sm font-medium text-slate-800 dark:text-slate-200">
        {label}
        <InfoHint text={hint} />
      </span>
      <input
        aria-label={label}
        data-ignore-shortcuts
        type="number"
        min={min}
        max={500}
        value={value}
        onChange={(event) => onChange(Math.max(min, Number(event.target.value) || min))}
        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
      />
    </label>
  );

  const toggle = (
    label: string,
    checked: boolean,
    hint: string,
    onChange: (value: boolean) => void,
  ) => (
    <label className="flex items-start gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-4 w-4 accent-slate-900 dark:accent-slate-100"
      />
      <span>
        <span className="flex items-center gap-1.5 text-sm font-medium text-slate-800 dark:text-slate-200">
          {label}
          <InfoHint text={hint} />
        </span>
      </span>
    </label>
  );

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 dark:bg-slate-950 sm:px-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50 sm:text-3xl">
            {t('onboarding.welcome')}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {t('onboarding.subtitle')}
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {STEPS.map((label, index) => {
              const complete = index < step;
              const active = index === step;
              return (
                <button
                  key={label}
                  type="button"
                  disabled={!complete}
                  aria-current={active ? 'step' : undefined}
                  onClick={() => {
                    if (complete) {
                      setError('');
                      setStep(index);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                      : complete
                        ? 'cursor-pointer border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'cursor-default border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-500'
                  }`}
                >
                  <span
                    className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold ${
                      active
                        ? 'bg-white/20 text-white dark:bg-slate-900/20 dark:text-slate-900'
                        : complete
                          ? 'bg-emerald-200 text-emerald-800 dark:bg-emerald-800 dark:text-emerald-100'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {complete ? <Check size={11} /> : index + 1}
                  </span>
                  {t(label)}
                </button>
              );
            })}
          </div>
          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            {step + 1} / {STEPS.length} · {t(STEPS[step])}
          </p>
        </div>

        <Card className="p-6 sm:p-8">
          {step === 0 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {t('onboarding.languages.title')}
              </h2>
              {languageSelect(
                t('onboarding.mainLanguage'),
                profile.motherLanguage,
                t('onboarding.mainLanguage.help'),
                languages.map((language) => language.code),
                (value) => {
                  patchProfile({ motherLanguage: value });
                  setUiLanguage(value);
                },
              )}
              {languageSelect(
                t('onboarding.targetLanguage'),
                profile.targetLanguage,
                t('onboarding.targetLanguage.help'),
                availableTargetLanguages,
                (value) => patchProfile({ targetLanguage: value }),
              )}
              {languageSelect(
                t('onboarding.helperLanguage'),
                profile.explanationLanguage,
                t('onboarding.helperLanguage.help'),
                languages.map((language) => language.code),
                (value) => patchProfile({ explanationLanguage: value }),
              )}
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {t('onboarding.goals.title')}
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {t('onboarding.goals.subtitle')}
                </p>
              </div>
              {numberField(
                t('onboarding.newCards'),
                profile.dailyNewCards,
                t('onboarding.newCards.help'),
                0,
                (value) => patchProfile({ dailyNewCards: value }),
              )}
              {numberField(
                t('onboarding.reviewLimit'),
                profile.dailyReviewLimit,
                t('onboarding.reviewLimit.help'),
                0,
                (value) => patchProfile({ dailyReviewLimit: value }),
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {t('onboarding.study.title')}
              </h2>
              <label className="block">
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {t('onboarding.learningMode')}
                </span>
                <select
                  aria-label={t('onboarding.learningMode')}
                  data-ignore-shortcuts
                  value={profile.learningMode}
                  onChange={(event) =>
                    patchProfile({ learningMode: event.target.value as LearningMode })
                  }
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="sentence-first">{t('onboarding.mode.sentenceFirst')}</option>
                  <option value="translation-first">{t('onboarding.mode.translationFirst')}</option>
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                {toggle(
                  t('onboarding.literal'),
                  profile.showLiteralTranslation,
                  t('onboarding.literal.help'),
                  (value) => patchProfile({ showLiteralTranslation: value }),
                )}
                {toggle(
                  t('onboarding.grammar'),
                  profile.showGrammarAnalysis,
                  t('onboarding.grammar.help'),
                  (value) => patchProfile({ showGrammarAnalysis: value }),
                )}
                {toggle(
                  t('onboarding.diagram'),
                  profile.showSentenceDiagram,
                  t('onboarding.diagram.help'),
                  (value) => patchProfile({ showSentenceDiagram: value }),
                )}
                {toggle(
                  t('onboarding.pronunciation'),
                  profile.showPronunciation,
                  t('onboarding.pronunciation.help'),
                  (value) => patchProfile({ showPronunciation: value }),
                )}
                <p className="ms-1 -mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {t('onboarding.pronunciation.storage')}
                </p>
                {toggle(
                  t('onboarding.audioAutoplay'),
                  settings.audioAutoplay,
                  t('onboarding.audioAutoplay.help'),
                  (value) => setSettings((previous) => ({ ...previous, audioAutoplay: value })),
                )}
              </div>
              <label className="block">
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{t('common.theme')}</span>
                <select
                  aria-label={t('common.theme')}
                  data-ignore-shortcuts
                  value={settings.theme}
                  onChange={(event) =>
                    setSettings((previous) => ({
                      ...previous,
                      theme: event.target.value as StoredSettings['theme'],
                    }))
                  }
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="system">{t('common.system')}</option>
                  <option value="light">{t('common.light')}</option>
                  <option value="dark">{t('common.dark')}</option>
                </select>
              </label>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {t('onboarding.scheduler.title')}
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {t('onboarding.scheduler.subtitle')}
                </p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                    {t('onboarding.retention')}
                    <InfoHint text={t('onboarding.retention.help')} />
                  </span>
                  <input
                    aria-label={t('onboarding.retention')}
                    data-ignore-shortcuts
                    type="number"
                    min={0.7}
                    max={0.99}
                    step={0.01}
                    value={profile.reviewSettings.desiredRetention}
                    onChange={(event) =>
                      patchReview({
                        desiredRetention: Math.min(
                          0.99,
                          Math.max(0.7, Number(event.target.value) || 0.9),
                        ),
                      })
                    }
                    className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </label>
                <label className="block">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                    {t('onboarding.maxInterval')}
                    <InfoHint text={t('onboarding.maxInterval.help')} />
                  </span>
                  <input
                    aria-label={t('onboarding.maxInterval')}
                    data-ignore-shortcuts
                    type="number"
                    min={1}
                    value={profile.reviewSettings.maximumIntervalDays}
                    onChange={(event) =>
                      patchReview({
                        maximumIntervalDays: Math.max(1, Number(event.target.value) || 365),
                      })
                    }
                    className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </label>
                <label className="block">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                    {t('onboarding.learningSteps')}
                    <InfoHint text={t('onboarding.learningSteps.help')} />
                  </span>
                  <input
                    aria-label={t('onboarding.learningSteps')}
                    data-ignore-shortcuts
                    value={profile.reviewSettings.learningSteps.join(', ')}
                    onChange={(event) =>
                      patchReview({
                        learningSteps: event.target.value
                          .split(',')
                          .map((item) => item.trim())
                          .filter(Boolean),
                      })
                    }
                    className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </label>
                <label className="block">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                    {t('onboarding.relearningSteps')}
                    <InfoHint text={t('onboarding.relearningSteps.help')} />
                  </span>
                  <input
                    aria-label={t('onboarding.relearningSteps')}
                    data-ignore-shortcuts
                    value={profile.reviewSettings.relearningSteps.join(', ')}
                    onChange={(event) =>
                      patchReview({
                        relearningSteps: event.target.value
                          .split(',')
                          .map((item) => item.trim())
                          .filter(Boolean),
                      })
                    }
                    className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </label>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {t('onboarding.review.title')}
              </h2>
              <dl className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
                <SummaryRow label={t('onboarding.summary.main')} value={profile.motherLanguage} />
                <SummaryRow label={t('onboarding.summary.target')} value={profile.targetLanguage} />
                <SummaryRow label={t('onboarding.summary.helper')} value={profile.explanationLanguage} />
                <SummaryRow
                  label={t('onboarding.summary.goals')}
                  value={`${profile.dailyNewCards} · ${profile.dailyReviewLimit}`}
                />
                <SummaryRow label={t('onboarding.summary.mode')} value={profile.learningMode} />
                <SummaryRow
                  label={t('onboarding.summary.retention')}
                  value={`${Math.round(profile.reviewSettings.desiredRetention * 100)}%`}
                />
                <SummaryRow label={t('common.theme')} value={settings.theme} />
              </dl>
            </div>
          )}

          {error && <p className="mt-5 text-sm text-red-600 dark:text-red-400">{error}</p>}

          <div className="mt-7 flex items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <Button variant="ghost" onClick={back} disabled={step === 0}>
              <ArrowLeft size={16} />
              {t('common.back')}
            </Button>
            {step < STEPS.length - 1 ? (
              <Button variant="primary" onClick={next}>
                {t('common.next')}
                <ArrowRight size={16} />
              </Button>
            ) : (
              <Button variant="primary" onClick={finish} disabled={saving}>
                <Check size={16} />
                {saving ? t('common.saving') : t('common.finish')}
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-2.5">
      <dt className="text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="font-medium text-slate-900 dark:text-slate-100">{value}</dd>
    </div>
  );
}
