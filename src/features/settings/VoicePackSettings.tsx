import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Download, Play, Trash2 } from 'lucide-react';
import { useApp } from '../../app/providers';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { languageLabel } from '../../lib/language';
import { voiceFor, voicesFor } from '../../tts/models';
import {
  downloadVoice,
  isVoiceCached,
  removeVoice,
  speak,
} from '../../services/speech/speechService';

export function VoicePackSettings() {
  const { t, languages, profile, settings, updateSettings } = useApp();
  const language = profile.targetLanguage;
  const options = useMemo(() => voicesFor(language), [language]);
  const selected = voiceFor(language, settings.selectedVoices);
  const locale = languages.find((item) => item.code === language)?.locale ?? language;
  const storageSupported =
    typeof navigator !== 'undefined' && Boolean(navigator.storage?.getDirectory);

  const [cached, setCached] = useState<Record<string, boolean>>({});
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageOk, setMessageOk] = useState(false);

  const refreshCache = useCallback(async () => {
    const results = await Promise.all(
      options.map(async (option) => [option.id, await isVoiceCached(option)] as const),
    );
    setCached(Object.fromEntries(results));
  }, [options]);

  useEffect(() => {
    void refreshCache();
  }, [refreshCache]);

  const handleDownload = async () => {
    if (!selected) return;
    setBusy(true);
    setMessage('');
    setMessageOk(false);
    try {
      await downloadVoice(selected, ({ percent }) => setProgress(percent));
      await refreshCache();
    } catch {
      setMessage(t('settings.voiceDownloadFailed'));
    } finally {
      setBusy(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setMessage('');
    setMessageOk(false);
    const result = await speak('LearnDex', locale, settings);
    setMessageOk(result === 'piper');
    setMessage(
      result === 'piper'
        ? t('settings.voiceTestOk')
        : result === 'no-model'
          ? t('settings.fallbackNotice')
          : result === 'no-voice'
            ? t('study.noPiperVoice')
            : t('study.speechFailed'),
    );
    setTesting(false);
  };

  const handleRemove = async () => {
    if (!selected) return;
    await removeVoice(selected);
    await refreshCache();
  };

  const selectVoice = (id: string) =>
    updateSettings({
      selectedVoices: { ...settings.selectedVoices, [language]: id },
    });

  return (
    <Card className="p-6">
      <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
        {t('settings.pronunciation')}
      </h2>

      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
        {t('settings.engine.piperOnly')}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        {t('settings.piperNote')}
      </p>
      <p
        className={`mt-2 text-xs leading-relaxed ${
          storageSupported
            ? 'text-slate-500 dark:text-slate-400'
            : 'text-amber-700 dark:text-amber-400'
        }`}
      >
        {storageSupported ? t('settings.storageNote') : t('settings.storageUnsupported')}
      </p>

      <h3 className="mb-2 mt-6 text-sm font-semibold text-slate-800 dark:text-slate-200">
        {t('settings.voicePacks')} · {languageLabel(languages, language)}
      </h3>

      {options.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">{t('settings.noDecks')}</p>
      ) : (
        <div className="space-y-2">
          {options.map((option) => {
            const ready = Boolean(cached[option.id]);
            const active = selected?.id === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => selectVoice(option.id)}
                aria-pressed={active}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-slate-900 bg-slate-50 dark:border-slate-100 dark:bg-slate-800'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900'
                }`}
              >
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {option.label}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    ready
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {ready ? t('settings.voiceReady') : t('settings.voiceMissing')}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {selected && (
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          {cached[selected.id] ? (
            <Button variant="ghost" size="sm" onClick={() => void handleRemove()}>
              <Trash2 size={15} />
              {t('settings.deleteVoice')}
            </Button>
          ) : (
            <Button variant="secondary" size="sm" onClick={() => void handleDownload()} disabled={busy}>
              <Download size={15} />
              {busy ? t('settings.downloading', { percent: progress }) : t('settings.downloadVoice')}
            </Button>
          )}
          {busy && (
            <div className="h-1 w-32 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full bg-slate-700 transition-all dark:bg-slate-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void handleTest()}
            disabled={testing || busy}
          >
            <Play size={15} />
            {t('settings.voiceTest')}
          </Button>
          {cached[selected.id] && (
            <span className="text-emerald-600 dark:text-emerald-400">
              <Check size={14} className="inline" />
            </span>
          )}
        </div>
      )}
      {message && (
        <p
          className={`mt-3 text-xs ${
            messageOk ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
          }`}
        >
          {message}
        </p>
      )}
    </Card>
  );
}
