import type { ReactNode } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Layers3,
  Play,
  Trophy,
} from 'lucide-react';
import { useApp } from '../../app/providers';
import { availableTargetLanguages } from '../../../data';
import type { AppView } from '../../app/routes';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/layout/ProgressBar';
import { languageLabel, pickTranslation } from '../../lib/language';
import { computeDashboardStats } from './progressStats';
import { computeAchievements, deckProgress } from './deckStats';
import type { StudyMode } from '../study/studyQueue';

interface DashboardProps {
  onNavigate: (view: AppView, mode?: StudyMode) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const {
    profile,
    updateProfile,
    progress,
    cards,
    decks,
    languages,
    session,
    dataIssues,
    settings,
    updateSettings,
    t,
  } = useApp();
  const selectedDeckIds = settings.selectedDeckIds;
  const stats = computeDashboardStats(
    progress,
    profile,
    cards,
    decks,
    new Date(),
    selectedDeckIds,
  );
  const targetDecks = decks.filter((deck) => deck.targetLanguage === profile.targetLanguage);
  const achievements = computeAchievements(targetDecks, progress);
  const deckInfo = new Map(targetDecks.map((deck) => [deck.id, deckProgress(deck, progress)]));

  const toggleDeck = (deckId: string) =>
    updateSettings({
      selectedDeckIds: selectedDeckIds.includes(deckId)
        ? selectedDeckIds.filter((id) => id !== deckId)
        : [...selectedDeckIds, deckId],
    });

  return (
    <div className="space-y-6">
      {dataIssues.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
          <p className="font-medium">{t('dashboard.contentIssues', { count: dataIssues.length })}</p>
          <ul className="mt-1 list-disc pl-4 text-xs">
            {dataIssues.slice(0, 3).map((issue, index) => (
              <li key={index}>
                {issue.source}: {issue.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{t('dashboard.today')}</p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-900 sm:text-3xl dark:text-slate-50">
              {languageLabel(languages, profile.targetLanguage)}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t('dashboard.explanationsIn', {
                language: languageLabel(languages, profile.explanationLanguage),
              })}
              {profile.motherLanguage !== profile.explanationLanguage &&
                ` · ${t('dashboard.nativeLanguage', {
                  language: languageLabel(languages, profile.motherLanguage),
                })}`}
            </p>
            <label className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              {t('dashboard.learning')}
              <select
                data-ignore-shortcuts
                aria-label={t('onboarding.targetLanguage')}
                value={profile.targetLanguage}
                onChange={(event) => updateProfile({ targetLanguage: event.target.value })}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {languages
                  .filter((language) => availableTargetLanguages.includes(language.code))
                  .map((language) => (
                    <option key={language.code} value={language.code}>
                      {language.nativeName}
                    </option>
                  ))}
              </select>
            </label>
          </div>
          <Button variant="primary" size="lg" onClick={() => onNavigate('study')}>
            <Play size={18} />
            {session ? t('dashboard.resumeSession') : t('dashboard.startSession')}
          </Button>
        </div>

        <div className="mt-6">
          <ProgressBar
            value={stats.dailyTarget > 0 ? stats.dailyDone / stats.dailyTarget : 0}
            label={t('dashboard.dailyProgress', {
              language: languageLabel(languages, profile.targetLanguage),
              done: stats.dailyDone,
              total: stats.dailyTarget,
            })}
          />
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Clock size={18} />}
          label={t('dashboard.dueReviews')}
          value={stats.dueReviews}
          hint={`${t('dashboard.totalDue', { count: stats.totalDue })} · ${t('dashboard.tapReview')}`}
          disabled={stats.dueReviews === 0}
          onClick={() => onNavigate('study', 'reviews')}
        />
        <StatCard
          icon={<BookOpen size={18} />}
          label={t('dashboard.newCards')}
          value={stats.newCards}
          hint={`${t('dashboard.available', { count: stats.totalNew })} · ${t('dashboard.tapStudy')}`}
          disabled={stats.newCards === 0}
          onClick={() => onNavigate('study', 'new')}
        />
        <StatCard
          icon={<Layers3 size={18} />}
          label={t('dashboard.reviewedToday')}
          value={stats.reviewedToday}
          hint={t('dashboard.allTime', { count: stats.totalReviews })}
        />
        <StatCard
          icon={<Flame size={18} />}
          label={t('dashboard.streak')}
          value={stats.streakDays}
          hint={t('dashboard.consecutiveDays')}
        />
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100">
            <Trophy size={18} className="text-amber-500" />
            {t('dashboard.achievements')}
          </h2>
          <span className="text-sm text-slate-500 dark:text-slate-400">
            {achievements.decksCompleted} / {achievements.decksTotal}{' '}
            {t('dashboard.decksCompleted')} · {achievements.cardsMastered}{' '}
            {t('dashboard.cardsMastered')}
          </span>
        </div>
        {achievements.completed.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {achievements.completed.slice(0, 6).map((info) => {
              const deck = targetDecks.find((item) => item.id === info.deckId);
              if (!deck) return null;
              return (
                <span
                  key={info.deckId}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                >
                  <CheckCircle2 size={13} />
                  {pickTranslation(
                    deck.title,
                    profile.explanationLanguage,
                    deck.supportedExplanationLanguages[0],
                  )}
                </span>
              );
            })}
          </div>
        )}
      </Card>

      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            {t('dashboard.decksForLanguage')}
          </h2>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              {t('dashboard.studying')}:{' '}
              {selectedDeckIds.length === 0
                ? t('dashboard.allDecks')
                : selectedDeckIds.length.toString()}
            </span>
            {selectedDeckIds.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => updateSettings({ selectedDeckIds: [] })}
              >
                {t('dashboard.clearSelection')}
              </Button>
            )}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {targetDecks.map((deck) => {
            const info = deckInfo.get(deck.id)!;
            const isSelected = selectedDeckIds.includes(deck.id);
            const done = info.status === 'completed';
            return (
              <Card
                key={deck.id}
                className={`p-5 ${
                  isSelected ? 'ring-2 ring-slate-800 dark:ring-slate-200' : ''
                } ${done ? 'bg-emerald-50/40 dark:bg-emerald-950/20' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                      {done && (
                        <CheckCircle2
                          size={16}
                          className="shrink-0 text-emerald-600 dark:text-emerald-400"
                        />
                      )}
                      {pickTranslation(
                        deck.title,
                        profile.explanationLanguage,
                        deck.supportedExplanationLanguages[0],
                      )}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {pickTranslation(
                        deck.description,
                        profile.explanationLanguage,
                        deck.supportedExplanationLanguages[0],
                      )}
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {deck.level}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {info.studied}/{info.total} {t('dashboard.cardsMastered')}
                    {done && ` · ${t('dashboard.deckComplete')}`}
                  </span>
                  <Button
                    variant={isSelected ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => toggleDeck(deck.id)}
                  >
                    {isSelected ? <Check size={14} /> : <Play size={14} />}
                    {isSelected ? t('dashboard.selected') : t('dashboard.studyThisDeck')}
                  </Button>
                </div>
                {info.status === 'in-progress' && (
                  <div className="mt-3">
                    <ProgressBar value={info.studied / info.total} />
                  </div>
                )}
              </Card>
            );
          })}
          {targetDecks.length === 0 && (
            <Card className="p-5 text-sm text-slate-500 dark:text-slate-400">
              {t('dashboard.noDecks')}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: number;
  hint: string;
  onClick?: () => void;
  disabled?: boolean;
}

function StatCard({ icon, label, value, hint, onClick, disabled = false }: StatCardProps) {
  const content = (
    <>
      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
        {icon}
        <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
      </div>
      <div className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-50">
        {value}
      </div>
      <div className="mt-1 text-xs text-slate-400 dark:text-slate-500">{hint}</div>
    </>
  );

  if (!onClick) return <Card className="p-4">{content}</Card>;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`${label}: ${value}. ${hint}`}
      className="w-full text-left transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 enabled:hover:-translate-y-0.5 disabled:cursor-default disabled:opacity-60"
    >
      <Card className="p-4">{content}</Card>
    </button>
  );
}
