import { translate, type MessageKey } from '../i18n/translate';
import {
  learnPath,
  parseSitePath,
  sitePath,
  SITE_LANGUAGES,
  type SitePage,
} from '../app/site/routing';
import { languages } from '../../data';
import { localizedLanguageName } from './language';
import posts from '../../data/blog-posts.json';

const SITE_URL = (
  (import.meta.env.VITE_SITE_URL as string | undefined) ||
  (typeof process !== 'undefined' ? process.env.SITE_URL : undefined) ||
  'https://learndex.app'
).replace(/\/$/, '');
const SITE_NAME = 'LearnDex';

interface FaqItem {
  question: string;
  answer: string;
}

export interface Alternate {
  hreflang: string;
  href: string;
}

export interface SeoData {
  title: string;
  description: string;
  canonical: string;
  alternates: Alternate[];
  xDefault?: string;
  faq: FaqItem[];
  jsonLd: object[];
}

function faqFor(lang: string): FaqItem[] {
  return [1, 2, 3, 4, 5].map((number) => ({
    question: translate(lang, `site.faq.${number}.q` as MessageKey),
    answer: translate(lang, `site.faq.${number}.a` as MessageKey),
  }));
}

function canonicalFor(pathname: string, lang: string): string {
  const path = pathname === '/' ? `/${lang}` : pathname;
  return `${SITE_URL}${encodeURI(path).replace(/\/$/, '')}/`;
}

function absolute(path: string): string {
  return `${SITE_URL}${encodeURI(path).replace(/\/$/, '')}/`;
}

type PostGroup = {
  translations: Record<
    string,
    { lang: string; slug: string; title: string; description: string; date: string }
  >;
};

function alternatesFor(
  route: ReturnType<typeof parseSitePath>,
  page: string,
  postGroup?: PostGroup,
): { alternates: Alternate[]; xDefault?: string } {
  if (page === 'study') return { alternates: [] };

  if (route.page === 'learn' && route.slug) {
    const target = route.slug;
    const alternates = SITE_LANGUAGES.filter((code) => code !== target).map((code) => ({
      hreflang: code,
      href: absolute(learnPath(code, target)),
    }));
    const fallback = SITE_LANGUAGES.includes('en') && target !== 'en' ? 'en' : null;
    return {
      alternates,
      xDefault: fallback ? absolute(learnPath(fallback, target)) : alternates[0]?.href,
    };
  }

  if (route.page === 'blog' && route.slug && postGroup) {
    const translations = Object.values(postGroup.translations);
    const alternates = translations.map((item) => ({
      hreflang: item.lang,
      href: absolute(sitePath(item.lang, 'blog', item.slug)),
    }));
    const fallback = translations.find((item) => item.lang === 'en') ?? translations[0];
    return {
      alternates,
      xDefault: fallback ? absolute(sitePath(fallback.lang, 'blog', fallback.slug)) : undefined,
    };
  }

  const staticPage = (route.page === 'learn' ? 'home' : route.page) as Exclude<
    SitePage,
    'learn'
  >;
  return {
    alternates: SITE_LANGUAGES.map((code) => ({
      hreflang: code,
      href: absolute(sitePath(code, staticPage)),
    })),
    xDefault: absolute(sitePath('en', staticPage)),
  };
}

export function getSeo(pathname: string, lang: string): SeoData {
  const route = parseSitePath(pathname);
  const page = pathname.startsWith('/study') ? 'study' : route.page;
  const titleKey = `site.seo.${page}.title` as MessageKey;
  const descriptionKey = `site.seo.${page}.description` as MessageKey;
  let title = translate(lang, titleKey);
  let description = translate(lang, descriptionKey);
  const postGroup = (
    route.page === 'blog' && route.slug
      ? posts.find((item) =>
          Object.values(item.translations).some((translation) => translation.slug === route.slug),
        )
      : undefined
  ) as PostGroup | undefined;
  const post = postGroup
    ? Object.values(postGroup.translations).find((item) => item.lang === lang) ??
      Object.values(postGroup.translations)[0]
    : undefined;
  if (post) {
    title = post.title;
    description = post.description;
  }
  if (page === 'learn' && route.slug) {
    const targetName = localizedLanguageName(route.slug, lang, languages);
    title = `${translate(lang, 'site.learn.title', { language: targetName })} — ${SITE_NAME}`;
  }
  const canonical = canonicalFor(pathname, lang);
  const isBlogIndex = page === 'blog' && !route.slug;
  const faq = isBlogIndex ? [] : faqFor(lang);

  const webSite = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: lang,
  };
  const organization = {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
  };
  const webPage = {
    '@type': 'WebPage',
    '@id': `${canonical}#webpage`,
    url: canonical,
    name: title,
    description,
    inLanguage: lang,
    isPartOf: { '@id': `${SITE_URL}/#website` },
  };
  const faqPage = {
    '@type': 'FAQPage',
    '@id': `${canonical}#faq`,
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
  const graph: object[] = [organization, webSite, webPage];
  if (faq.length) graph.push(faqPage);
  const jsonLd: object[] = [{ '@context': 'https://schema.org', '@graph': graph }];

  if (post) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      inLanguage: post.lang,
      mainEntityOfPage: canonical,
    });
  }

  const { alternates, xDefault } = alternatesFor(route, page, postGroup);
  return { title, description, canonical, alternates, xDefault, faq, jsonLd };
}

function setMeta(name: string, content: string, attribute: 'name' | 'property' = 'name') {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }
  element.content = content;
}

export function applySeo(seo: SeoData): void {
  document.title = seo.title;
  setMeta('description', seo.description);
  setMeta('og:title', seo.title, 'property');
  setMeta('og:description', seo.description, 'property');
  setMeta('og:type', 'website', 'property');
  setMeta('og:url', seo.canonical, 'property');
  setMeta('twitter:card', 'summary');

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = seo.canonical;

  document.head
    .querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]')
    .forEach((element) => element.remove());
  for (const alternate of seo.alternates) {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = alternate.hreflang;
    link.href = alternate.href;
    document.head.appendChild(link);
  }
  if (seo.xDefault) {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = 'x-default';
    link.href = seo.xDefault;
    document.head.appendChild(link);
  }

  let script = document.head.querySelector<HTMLScriptElement>('script[data-seo="true"]');
  if (!script) {
    script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.seo = 'true';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(seo.jsonLd);
}
