import { useState, type ChangeEvent } from 'react';
import { useApp } from '../../app/providers';
import { exportBackup, importBackup } from '../../services/backup/backupService';
import { VoicePackSettings } from './VoicePackSettings';
import { availableTargetLanguages } from '../../../data';
import { Button } from '../../components/ui/Button';
import { InfoHint } from '../../components/ui/InfoHint';
import { Card } from '../../components/ui/Card';
import { languageLabel } from '../../lib/language';
import { explanationLanguagesForTarget } from '../settings/learningSettings';
import type { LearningProfile } from '../../types';

export function SettingsPage() {
  const {
    languages,
    decks,
    profile,
    updateProfile,
    resetProfile,
    settings,
    updateSettings,
    resetAllProgress,
    t,
  } = useApp();

  const languageSelect = (
    label: string,
    key: 'motherLanguage' | 'targetLanguage' | 'explanationLanguage',
    hint: string,
    options: string[] = languages.map((language) => language.code),
  ) => (
    <label className="block">
      <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{label}</span>
      <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{hint}</span>
      <select
        data-ignore-shortcuts
        value={profile[key]}
        onChange={(event) => updateProfile({ [key]: event.target.value })}
        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
      >
        {languages
          .filter((language) => options.includes(language.code))
          .map((language) => (
            <option key={language.code} value={language.code}>
              {language.nativeName} ({language.code})
            </option>
          ))}
      </select>
    </label>
  );

  const numberField = (
    label: string,
    key: 'dailyNewCards' | 'dailyReviewLimit',
    hint: string,
  ) => (
    <label className="block">
      <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{label}</span>
      <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{hint}</span>
      <input
        data-ignore-shortcuts
        type="number"
        min={0}
        max={500}
        value={profile[key]}
        onChange={(event) =>
          updateProfile({ [key]: Math.max(0, Number(event.target.value) || 0) })
        }
        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
      />
    </label>
  );

  const toggle = (
    label: string,
    key: 'showLiteralTranslation' | 'showGrammarAnalysis' | 'showSentenceDiagram' | 'showPronunciation',
    hint: string,
  ) => (
    <label className="flex items-start gap-3">
      <input
        type="checkbox"
        checked={profile[key]}
        onChange={(event) => updateProfile({ [key]: event.target.checked })}
        className="mt-1 h-4 w-4 accent-slate-900 dark:accent-slate-100"
      />
      <span>
        <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">{label}</span>
        <span className="block text-xs text-slate-500 dark:text-slate-400">{hint}</span>
      </span>
    </label>
  );

  const updateReviewSetting = (patch: Partial<LearningProfile['reviewSettings']>) =>
    updateProfile({ reviewSettings: { ...profile.reviewSettings, ...patch } });

  const supportedExplanations = explanationLanguagesForTarget(
    decks,
    profile.targetLanguage,
  );

  const [backupMessage, setBackupMessage] = useState('');

  const handleExport = async () => {
    try {
      const data = await exportBackup(profile.id);
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
      );
      const link = document.createElement('a');
      link.href = url;
      link.download = `learndex-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setBackupMessage(t('settings.exported'));
    } catch {
      setBackupMessage(t('settings.exportFailed'));
    }
  };

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      await importBackup(JSON.parse(await file.text()));
      setBackupMessage(t('settings.imported'));
    } catch {
      setBackupMessage(t('settings.importFailed'));
    }
    event.target.value = '';
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50">
          {t('settings.title')}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {t('settings.subtitle')}
        </p>
      </div>

      <Card className="p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
          {t('settings.languageRoles')}
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {languageSelect(t('settings.native'), 'motherLanguage', t('settings.nativeHint'))}
          {languageSelect(
            t('settings.target'),
            'targetLanguage',
            t('settings.targetHint'),
            availableTargetLanguages,
          )}
          {languageSelect(
            t('settings.explanation'),
            'explanationLanguage',
            supportedExplanations.length > 0
              ? t('settings.authoredFor', { languages: supportedExplanations.join(', ') })
              : t('settings.noDecks'),
          )}
        </div>
        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
          {t('settings.currentPair', {
            target: languageLabel(languages, profile.targetLanguage),
            explanation: languageLabel(languages, profile.explanationLanguage),
          })}
        </p>
      </Card>

      <Card className="p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
          {t('settings.dailyLimits')}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {numberField(t('onboarding.newCards'), 'dailyNewCards', t('onboarding.newCards.help'))}
          {numberField(t('settings.reviewCap'), 'dailyReviewLimit', t('settings.reviewCapHint'))}
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
          {t('settings.cardDetails')}
        </h2>
        <div className="space-y-4">
          {toggle(
            t('onboarding.literal'),
            'showLiteralTranslation',
            t('onboarding.literal.help'),
          )}
          {toggle(t('onboarding.grammar'), 'showGrammarAnalysis', t('onboarding.grammar.help'))}
          {toggle(t('onboarding.diagram'), 'showSentenceDiagram', t('onboarding.diagram.help'))}
          {toggle(
            t('onboarding.pronunciation'),
            'showPronunciation',
            t('onboarding.pronunciation.help'),
          )}
        </div>
      </Card>

      <VoicePackSettings />

      <Card className="p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
          {t('settings.scheduler')}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="flex items-center gap-1.5 text-sm font-medium text-slate-800 dark:text-slate-200">
              {t('onboarding.retention')}
              <InfoHint text={t('onboarding.retention.help')} />
            </span>
            <input
              data-ignore-shortcuts
              type="number"
              min={0.7}
              max={0.99}
              step={0.01}
              value={profile.reviewSettings.desiredRetention}
              onChange={(event) =>
                updateReviewSetting({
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
              data-ignore-shortcuts
              type="number"
              min={1}
              value={profile.reviewSettings.maximumIntervalDays}
              onChange={(event) =>
                updateReviewSetting({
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
              data-ignore-shortcuts
              value={profile.reviewSettings.learningSteps.join(', ')}
              onChange={(event) =>
                updateReviewSetting({
                  learningSteps: event.target.value
                    .split(',')
                    .map((step) => step.trim())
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
              data-ignore-shortcuts
              value={profile.reviewSettings.relearningSteps.join(', ')}
              onChange={(event) =>
                updateReviewSetting({
                  relearningSteps: event.target.value
                    .split(',')
                    .map((step) => step.trim())
                    .filter(Boolean),
                })
              }
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </label>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
          {t('settings.appearanceData')}
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-sm text-slate-700 dark:text-slate-300" htmlFor="theme-select">
            {t('common.theme')}
          </label>
          <select
            id="theme-select"
            data-ignore-shortcuts
            value={settings.theme}
            onChange={(event) =>
              updateSettings({ theme: event.target.value as typeof settings.theme })
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="system">{t('common.system')}</option>
            <option value="light">{t('common.light')}</option>
            <option value="dark">{t('common.dark')}</option>
          </select>
        </div>
        <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
          <Button
            variant="danger"
            onClick={() => {
              if (window.confirm(t('settings.resetConfirm'))) {
                resetAllProgress();
              }
            }}
          >
            {t('settings.resetProgress')}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              if (window.confirm(t('settings.restoreDefaultConfirm'))) resetProfile();
            }}
          >
            {t('settings.restoreDefault')}
          </Button>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
          <Button variant="secondary" onClick={handleExport}>
            {t('settings.export')}
          </Button>
          <label className="inline-flex cursor-pointer items-center rounded-lg bg-white px-4 py-2 text-sm font-medium text-slate-800 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700">
            {t('settings.import')}
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImport}
            />
          </label>
          {backupMessage && (
            <span className="text-xs text-slate-500 dark:text-slate-400">{backupMessage}</span>
          )}
        </div>
      </Card>
    </div>
  );
}
