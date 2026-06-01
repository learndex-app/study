import type { CardProgress, Deck, Flashcard, LearningProfile } from '../../types';
import { buildStudyQueue } from '../study/studyQueue';

export interface DashboardStats {
  dueReviews: number;
  newCards: number;
  totalDue: number;
  totalNew: number;
  reviewedToday: number;
  totalReviews: number;
  streakDays: number;
  dailyTarget: number;
  dailyDone: number;
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

export function computeDashboardStats(
  progress: CardProgress[],
  profile: LearningProfile,
  cards: Flashcard[],
  decks: Deck[],
  now: Date = new Date(),
  selectedDeckIds: string[] = [],
): DashboardStats {
  const counts = buildStudyQueue({ cards, decks, progress, profile, now, selectedDeckIds });
  // Progress records carry their target language. Keep daily achievements,
  // streaks and totals scoped to the language currently being studied.
  const languageProgress = progress.filter(
    (record) => record.language === profile.targetLanguage,
  );
  const reviewedToday = languageProgress.filter(
    (record) =>
      record.fsrs.last_review &&
      dayKey(new Date(record.fsrs.last_review)) === dayKey(now),
  ).length;

  const totalReviews = languageProgress.reduce(
    (sum, record) => sum + record.fsrs.reps,
    0,
  );

  const reviewedDays = new Set(
    languageProgress
      .filter((record) => Boolean(record.fsrs.last_review))
      .map((record) => dayKey(new Date(record.fsrs.last_review as Date))),
  );

  let streakDays = 0;
  const cursor = new Date(now);
  if (!reviewedDays.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (reviewedDays.has(dayKey(cursor))) {
    streakDays += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return {
    dueReviews: counts.dueIds.length,
    newCards: counts.newIds.length,
    totalDue: counts.totalDue,
    totalNew: counts.totalNew,
    reviewedToday,
    totalReviews,
    streakDays,
    dailyTarget: profile.dailyNewCards + profile.dailyReviewLimit,
    dailyDone: Math.min(
      profile.dailyNewCards + profile.dailyReviewLimit,
      reviewedToday,
    ),
  };
}
