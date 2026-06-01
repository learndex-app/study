import { useEffect } from 'react';
import type { Rating } from '../types';
import { ratingFromKey } from '../services/fsrs/rating';

interface Options {
  onReveal: () => void;
  onRate: (rating: Rating) => void;
  onEscape: () => void;
  canReveal: boolean;
  canRate: boolean;
  enabled?: boolean;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return true;
  return Boolean(target.closest('[data-ignore-shortcuts]'));
}

export function useKeyboardShortcuts({
  onReveal,
  onRate,
  onEscape,
  canReveal,
  canRate,
  enabled = true,
}: Options): void {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditableTarget(event.target)) return;

      if (event.key === 'Escape') {
        onEscape();
        return;
      }
      if (event.code === 'Space' || event.key === ' ') {
        if (!canReveal) return;
        event.preventDefault();
        onReveal();
        return;
      }
      const rating = ratingFromKey(event.key);
      if (rating && canRate) {
        event.preventDefault();
        onRate(rating);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, canReveal, canRate, onReveal, onRate, onEscape]);
}
