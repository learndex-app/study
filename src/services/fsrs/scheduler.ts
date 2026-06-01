import {
  createEmptyCard,
  fsrs,
  Rating as FSRSRating,
  State,
  type Card,
  type Grade,
  type ReviewLog,
} from 'ts-fsrs';
import type { LearningProfile, Rating } from '../../types';

export type { Card, ReviewLog };

type StepValue = `${number}${'m' | 'h' | 'd'}`;

const GRADES: Record<Rating, Grade> = {
  again: FSRSRating.Again,
  hard: FSRSRating.Hard,
  good: FSRSRating.Good,
  easy: FSRSRating.Easy,
};

export function createScheduler(profile: LearningProfile) {
  return fsrs({
    request_retention: profile.reviewSettings.desiredRetention,
    maximum_interval: profile.reviewSettings.maximumIntervalDays,
    learning_steps: profile.reviewSettings.learningSteps as StepValue[],
    relearning_steps: profile.reviewSettings.relearningSteps as StepValue[],
    enable_short_term: true,
    enable_fuzz: false,
  });
}

export function newFSRSCard(now: Date = new Date()): Card {
  return createEmptyCard(now);
}

export function reviewCard(
  scheduler: ReturnType<typeof createScheduler>,
  card: Card,
  rating: Rating,
  now: Date = new Date(),
): { card: Card; log: ReviewLog } {
  return scheduler.next(card, now, GRADES[rating]);
}

export function isDue(card: Card, now: Date = new Date()): boolean {
  return card.due.getTime() <= now.getTime();
}

export function isNewCard(card: Card): boolean {
  return card.state === State.New;
}

export function formatDue(card: Card, now: Date = new Date()): string {
  const minutes = Math.max(0, Math.round((card.due.getTime() - now.getTime()) / 60000));
  if (minutes < 1) return 'due now';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}
