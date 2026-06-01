import type { Rating } from '../../types';

export interface RatingOption {
  rating: Rating;
  label: string;
  shortcut: string;
}

export const RATING_OPTIONS: RatingOption[] = [
  { rating: 'again', label: 'Again', shortcut: '1' },
  { rating: 'hard', label: 'Hard', shortcut: '2' },
  { rating: 'good', label: 'Good', shortcut: '3' },
  { rating: 'easy', label: 'Easy', shortcut: '4' },
];

export function ratingFromKey(key: string): Rating | null {
  return RATING_OPTIONS.find((option) => option.shortcut === key)?.rating ?? null;
}
