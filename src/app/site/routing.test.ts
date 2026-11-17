import { describe, expect, it } from 'vitest';
import { learnPath, parseSitePath, pathForLanguage, sitePath } from './routing';

describe('localized site routes', () => {
  it('builds translated paths', () => {
    expect(sitePath('tr', 'features')).toBe('/tr/ozellikler');
    expect(sitePath('fr', 'pricing')).toBe('/fr/tarifs');
    expect(sitePath('en', 'blog', 'why-sentences-first')).toBe('/en/blog/why-sentences-first');
    expect(sitePath('tr', 'home')).toBe('/tr');
  });

  it('parses localized paths back to a page and language', () => {
    expect(parseSitePath('/tr/ozellikler')).toEqual({ lang: 'tr', page: 'features', slug: undefined });
    expect(parseSitePath('/fr/blog/grammaire-par-les-phrases')).toEqual({
      lang: 'fr',
      page: 'blog',
      slug: 'grammaire-par-les-phrases',
    });
    expect(parseSitePath('/')).toEqual({ lang: 'en', page: 'home' });
  });

  it('points to the same page in another language', () => {
    expect(
      pathForLanguage('tr', { lang: 'en', page: 'features', slug: undefined }),
    ).toBe('/tr/ozellikler');
    expect(
      pathForLanguage('fi', parseSitePath(learnPath('tr', 'de'))),
    ).toBe('/fi/opi-saksa-ilmaiseksi');
    expect(
      pathForLanguage('tr', { lang: 'en', page: 'blog', slug: 'why-sentences-first' }),
    ).toBe('/tr/blog/neden-once-cumle');
  });

  it('builds and parses legal pages', () => {
    expect(sitePath('en', 'terms')).toBe('/en/terms');
    expect(sitePath('tr', 'privacy')).toBe('/tr/gizlilik');
    expect(parseSitePath('/tr/kosullar')).toEqual({ lang: 'tr', page: 'terms' });
    expect(parseSitePath('/fr/confidentialite')).toEqual({
      lang: 'fr',
      page: 'privacy',
    });
  });

  it('builds and parses Main x Target language pages', () => {
    expect(learnPath('en', 'it')).toBe('/en/learn-italian-for-free');
    const turkishPath = learnPath('tr', 'es');
    expect(turkishPath).toContain('ücretsiz');
    expect(parseSitePath(turkishPath)).toEqual({
      lang: 'tr',
      page: 'learn',
      slug: 'es',
    });
    expect(parseSitePath(learnPath('fr', 'es')).slug).toBe('es');
  });
});
