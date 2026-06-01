import { describe, expect, it } from 'vitest';
import { State } from 'ts-fsrs';
import { makeProfile } from '../../test/factories';
import {
  createScheduler,
  formatDue,
  isDue,
  isNewCard,
  newFSRSCard,
  reviewCard,
} from './scheduler';

const NOW = new Date('2026-11-25T19:00:00.000Z');
const scheduler = createScheduler(makeProfile());

describe('FSRS scheduler', () => {
  it('creates a new card that is due immediately', () => {
    const card = newFSRSCard(NOW);
    expect(card.state).toBe(State.New);
    expect(isNewCard(card)).toBe(true);
    expect(isDue(card, NOW)).toBe(true);
  });

  it('advances state and schedules a future review after Good', () => {
    const card = newFSRSCard(NOW);
    const { card: next, log } = reviewCard(scheduler, card, 'good', NOW);
    expect(next.state).toBe(State.Learning);
    expect(next.reps).toBe(1);
    expect(next.due.getTime()).toBeGreaterThan(NOW.getTime());
    expect(log.rating).toBe(3);
    expect(isDue(next, NOW)).toBe(false);
  });

  it('uses a short learning step for Again', () => {
    const card = newFSRSCard(NOW);
    const { card: next } = reviewCard(scheduler, card, 'again', NOW);
    expect(next.state).toBe(State.Learning);
    expect(next.due.getTime()).toBeGreaterThan(NOW.getTime());
    expect(next.due.getTime() - NOW.getTime()).toBeLessThan(60 * 60 * 1000);
  });

  it('honours configured retention and interval cap', () => {
    const profile = makeProfile({
      reviewSettings: {
        desiredRetention: 0.8,
        maximumIntervalDays: 30,
        learningSteps: ['1m'],
        relearningSteps: ['5m'],
      },
    });
    const custom = createScheduler(profile);
    let card = newFSRSCard(NOW);
    for (let i = 0; i < 6; i += 1) {
      card = reviewCard(custom, card, 'easy', NOW).card;
    }
    expect(custom.parameters.maximum_interval).toBe(30);
    expect(custom.parameters.request_retention).toBe(0.8);
    expect(card.due.getTime() - NOW.getTime()).toBeLessThanOrEqual(40 * 86400000);
  });

  it('formats due intervals for display', () => {
    const card = newFSRSCard(NOW);
    expect(formatDue(card, NOW)).toBe('due now');
    expect(
      formatDue({ ...card, due: new Date(NOW.getTime() + 10 * 60 * 1000) }, NOW),
    ).toBe('10m');
  });
});
