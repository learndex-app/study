import { describe, expect, it } from 'vitest';
import en from './messages/en.json';
import { translate, type MessageKey } from './translate';
import { localizedLanguageName } from '../lib/language';

const locales = ['ro', 'tr', 'fr', 'it', 'es', 'de', 'pl', 'ar', 'nl', 'fi', 'sv'] as const;
const messages = Object.fromEntries(
  await Promise.all(
    locales.map(async (locale) => [
      locale,
      (await import(`./messages/${locale}.json`)).default as Record<string, string>,
    ]),
  ),
);

describe('localized language names', () => {
  it('uses the site language, not the target language native name', () => {
    expect(localizedLanguageName('es', 'tr')).toBe('İspanyolca');
    expect(localizedLanguageName('ro', 'tr')).toBe('Rumence');
    expect(localizedLanguageName('es', 'en')).toBe('Spanish');
  });
});

describe('i18n messages', () => {
  it('keeps the same key set in every locale', () => {
    for (const locale of locales) {
      expect(Object.keys(messages[locale]).sort()).toEqual(Object.keys(en).sort());
    }
  });

  it('keeps placeholders intact in every locale', () => {
    const placeholderPattern = /\{\w+\}/g;
    for (const [key, english] of Object.entries(en)) {
      const expected = english.match(placeholderPattern)?.sort() ?? [];
      for (const locale of locales) {
        const actual = messages[locale][key].match(placeholderPattern)?.sort() ?? [];
        expect(actual, `${locale}:${key}`).toEqual(expected);
      }
    }
  });

  it('interpolates variables and falls back to English', () => {
    expect(translate('tr', 'dashboard.dailyProgress', {
      language: 'Română',
      done: 3,
      total: 110,
    })).toContain('3');
    expect(translate('xx', 'nav.home')).toBe(en['nav.home']);
    expect(translate('en', 'study.cardOf' as MessageKey, {
      current: 1,
      total: 10,
    })).toBe('Card 1 of 10');
  });
});
