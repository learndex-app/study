import { availableTargetLanguages, languages } from '../../../data';
import { translate } from '../../i18n/translate';
import { localizedLanguageName } from '../../lib/language';
import posts from '../../../data/blog-posts.json';

export type SitePage =
  | 'home'
  | 'features'
  | 'blog'
  | 'pricing'
  | 'learn'
  | 'terms'
  | 'privacy';

type Slugs = Record<string, string>;

const SLUGS: Record<string, Slugs> = {
  en: { home: '', features: 'features', blog: 'blog', pricing: 'pricing', terms: 'terms', privacy: 'privacy' },
  ro: { home: '', features: 'caracteristici', blog: 'blog', pricing: 'preturi', terms: 'termeni', privacy: 'confidentialitate' },
  tr: { home: '', features: 'ozellikler', blog: 'blog', pricing: 'fiyatlandirma', terms: 'kosullar', privacy: 'gizlilik' },
  fr: { home: '', features: 'fonctionnalites', blog: 'blog', pricing: 'tarifs', terms: 'conditions', privacy: 'confidentialite' },
  it: { home: '', features: 'funzionalita', blog: 'blog', pricing: 'prezzi', terms: 'termini', privacy: 'privacy' },
  es: { home: '', features: 'caracteristicas', blog: 'blog', pricing: 'precios', terms: 'terminos', privacy: 'privacidad' },
  de: { home: '', features: 'funktionen', blog: 'blog', pricing: 'preise', terms: 'nutzungsbedingungen', privacy: 'datenschutz' },
  pl: { home: '', features: 'funkcje', blog: 'blog', pricing: 'cennik', terms: 'warunki', privacy: 'prywatnost' },
  ar: { home: '', features: 'الميزات', blog: 'المدونة', pricing: 'الاسعار', terms: 'الشروط', privacy: 'الخصوصية' },
  nl: { home: '', features: 'functies', blog: 'blog', pricing: 'prijzen', terms: 'voorwaarden', privacy: 'privacy' },
  fi: { home: '', features: 'ominaisuudet', blog: 'blogi', pricing: 'hinnoittelu', terms: 'ehdot', privacy: 'tietosuoja' },
  sv: { home: '', features: 'funktioner', blog: 'blogg', pricing: 'priser', terms: 'villkor', privacy: 'integritet' },
};

export const SITE_LANGUAGES = Object.keys(SLUGS);

export function siteSlug(lang: string, page: Exclude<SitePage, 'learn'>): string {
  return SLUGS[lang]?.[page] ?? SLUGS.en[page];
}

export function sitePath(
  lang: string,
  page: Exclude<SitePage, 'learn'>,
  suffix?: string,
): string {
  const slug = siteSlug(lang, page);
  const parts = [`/${lang}`];
  if (slug) parts.push(slug);
  if (suffix) parts.push(suffix);
  return parts.join('/');
}

function slugify(value: string, lang: string): string {
  return value
    .toLocaleLowerCase(lang)
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

/** Full localized slug, e.g. en + it -> "learn-italian-for-free". */
export function learnSlug(mainLang: string, targetLang: string): string {
  const name = localizedLanguageName(targetLang, mainLang, languages);
  const title = translate(mainLang, 'site.learn.title', { language: name });
  return slugify(title, mainLang);
}

export function learnPath(mainLang: string, targetLang: string): string {
  return `/${mainLang}/${learnSlug(mainLang, targetLang)}`;
}

/** Same page in another site language (learn/blog slugs are localized). */
export function pathForLanguage(code: string, route: ReturnType<typeof parseSitePath>): string {
  if (route.page === 'learn' && route.slug) return learnPath(code, route.slug);
  if (route.page === 'blog' && route.slug) {
    const post = posts.find((item) =>
      Object.values(item.translations).some((item) => item.slug === route.slug),
    );
    const translation = (post?.translations as Record<string, { slug: string }> | undefined)?.[
      code
    ];
    if (translation) return sitePath(code, 'blog', translation.slug);
    return sitePath(code, 'blog');
  }
  return sitePath(code, route.page === 'learn' ? 'home' : route.page);
}

export function parseSitePath(pathname: string): {
  lang: string;
  page: SitePage;
  slug?: string;
} {
  const parts = pathname.split('/').filter(Boolean).map(decodeURIComponent);
  const lang = SITE_LANGUAGES.includes(parts[0]) ? parts[0] : 'en';
  const rest = SITE_LANGUAGES.includes(parts[0]) ? parts.slice(1) : parts;

  if (!rest.length) return { lang, page: 'home' };
  const [first] = rest;

  for (const page of ['features', 'blog', 'pricing', 'terms', 'privacy'] as const) {
    if (SITE_LANGUAGES.some((code) => siteSlug(code, page) === first)) {
      return { lang, page, slug: rest[1] };
    }
  }

  for (const target of availableTargetLanguages) {
    if (learnSlug(lang, target) === first) {
      return { lang, page: 'learn', slug: target };
    }
  }

  return { lang, page: 'home', slug: first };
}
