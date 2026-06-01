import 'fake-indexeddb/auto';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { db } from '../db/database';

window.scrollTo = () => undefined;

if (!window.matchMedia) {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  });
}

afterEach(async () => {
  cleanup();
  localStorage.clear();
  document.documentElement.classList.remove('dark');
  window.history.pushState({}, '', '/');
  await db.delete();
  await db.open();
});
