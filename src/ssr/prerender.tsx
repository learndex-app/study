import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderToStaticMarkup } from 'react-dom/server';
import { SiteShell } from '../app/site/SiteShell';
import { HomePage } from '../app/site/pages/HomePage';
import { FeaturesPage } from '../app/site/pages/FeaturesPage';
import { BlogPage } from '../app/site/pages/BlogPage';
import { PricingPage } from '../app/site/pages/PricingPage';
import { LegalPage } from '../app/site/pages/LegalPage';
import { LearnPage } from '../app/site/pages/LearnPage';
import { loadLanguageContent, languages } from '../../data';
import posts from '../../data/blog-posts.json';
import { translate, type MessageKey } from '../i18n/translate';
import { localizedLanguageName } from '../lib/language';
import { StaticAppProvider } from './StaticAppProvider';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const base = (
  process.env.SITE_URL ||
  process.env.VITE_SITE_URL ||
  'https://learndex.app'
).replace(/\/$/, '');
const SITE_NAME = 'LearnDex';
const RTL = new Set(['ar']);

const PAGES: Record<string, string[]> = {
  en: ['', 'features', 'blog', 'pricing', 'terms', 'privacy'],
  ro: ['', 'caracteristici', 'blog', 'preturi', 'termeni', 'confidentialitate'],
  tr: ['', 'ozellikler', 'blog', 'fiyatlandirma', 'kosullar', 'gizlilik'],
  fr: ['', 'fonctionnalites', 'blog', 'tarifs', 'conditions', 'confidentialite'],
  it: ['', 'funzionalita', 'blog', 'prezzi', 'termini', 'privacy'],
  es: ['', 'caracteristicas', 'blog', 'precios', 'terminos', 'privacidad'],
  de: ['', 'funktionen', 'blog', 'preise', 'nutzungsbedingungen', 'datenschutz'],
  pl: ['', 'funkcje', 'blog', 'cennik', 'warunki', 'prywatnost'],
  ar: ['', 'الميزات', 'المدونة', 'الاسعار', 'الشروط', 'الخصوصية'],
  nl: ['', 'functies', 'blog', 'prijzen', 'voorwaarden', 'privacy'],
  fi: ['', 'ominaisuudet', 'blogi', 'hinnoittelu', 'ehdot', 'tietosuoja'],
  sv: ['', 'funktioner', 'blogg', 'priser', 'villkor', 'integritet'],
};
const PAGE_KEYS = ['home', 'features', 'blog', 'pricing', 'terms', 'privacy'] as const;
const TARGETS = ['de', 'en', 'es', 'fi', 'fr', 'it', 'nl', 'pl', 'ro', 'sv'];
type PageKey = (typeof PAGE_KEYS)[number] | 'learn' | 'study';

interface Route {
  path: string;
  lang: string;
  page: PageKey;
  slug?: string;
  target?: string;
}

function slugify(value: string, lang: string): string {
  return value
    .toLocaleLowerCase(lang)
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

function learnSlug(main: string, target: string): string {
  const name = localizedLanguageName(target, main, languages);
  return slugify(translate(main, 'site.learn.title', { language: name }), main);
}

function absolutePath(value: string): string {
  return `${base}${encodeURI(value).replace(/\/$/, '')}/`;
}

function pagePath(lang: string, page: PageKey): string {
  const index = PAGE_KEYS.indexOf(page as (typeof PAGE_KEYS)[number]);
  const slug = PAGES[lang]?.[index < 0 ? 0 : index] ?? '';
  return `/${lang}${slug ? `/${slug}` : ''}/`;
}

function alternateLinks(route: Route): string[] {
  if (route.page === 'study') return [];

  if (route.page === 'learn' && route.target) {
    const target = route.target;
    const links = Object.keys(PAGES)
      .filter((code) => code !== target)
      .map(
        (code) =>
          `<link rel="alternate" hreflang="${code}" href="${escapeHtml(
            absolutePath(`/${code}/${learnSlug(code, target)}`),
          )}" />`,
      );
    const fallback = Object.keys(PAGES).includes('en') && target !== 'en' ? 'en' : null;
    if (fallback) {
      links.push(
        `<link rel="alternate" hreflang="x-default" href="${escapeHtml(
          absolutePath(`/${fallback}/${learnSlug(fallback, target)}`),
        )}" />`,
      );
    }
    return links;
  }

  if (route.page === 'blog' && route.slug) {
    const group = posts.find((item) =>
      Object.values(item.translations).some((translation) => translation.slug === route.slug),
    );
    const translations = group ? Object.values(group.translations) : [];
    const links = translations.map(
      (item) =>
        `<link rel="alternate" hreflang="${item.lang}" href="${escapeHtml(
          absolutePath(`/${item.lang}/${PAGES[item.lang]?.[2] ?? 'blog'}/${item.slug}`),
        )}" />`,
    );
    const fallback = translations.find((item) => item.lang === 'en') ?? translations[0];
    if (fallback) {
      links.push(
        `<link rel="alternate" hreflang="x-default" href="${escapeHtml(
          absolutePath(`/${fallback.lang}/${PAGES[fallback.lang]?.[2] ?? 'blog'}/${fallback.slug}`),
        )}" />`,
      );
    }
    return links;
  }

  const page = route.page === 'home' ? 'home' : route.page;
  const links = Object.keys(PAGES).map(
    (code) =>
      `<link rel="alternate" hreflang="${code}" href="${escapeHtml(
        absolutePath(pagePath(code, page)),
      )}" />`,
  );
  links.push(
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(
      absolutePath(pagePath('en', page)),
    )}" />`,
  );
  return links;
}

const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ENTITIES[char] ?? char);
}

const routes: Route[] = [];
for (const lang of Object.keys(PAGES)) {
  routes.push({ path: `/${lang}`, lang, page: 'home' });
  PAGES[lang].filter(Boolean).forEach((slug, index) => {
    routes.push({ path: `/${lang}/${slug}`, lang, page: PAGE_KEYS[index + 1] });
  });
  for (const target of TARGETS) {
    if (target === lang) continue;
    routes.push({ path: `/${lang}/${learnSlug(lang, target)}`, lang, page: 'learn', target });
  }
}
for (const post of posts) {
  for (const item of Object.values(post.translations)) {
    routes.push({
      path: `/${item.lang}/${PAGES[item.lang]?.[2] ?? 'blog'}/${item.slug}`,
      lang: item.lang,
      page: 'blog',
      slug: item.slug,
    });
  }
}
routes.push({ path: '/study', lang: 'en', page: 'study' });

const cardCache = new Map<string, Promise<unknown>>();
function loadCard(target: string) {
  if (!cardCache.has(target)) {
    cardCache.set(
      target,
      loadLanguageContent(target as Parameters<typeof loadLanguageContent>[0])
        .then((content) => {
          const id = `${target}_grammar_b1_0001`;
          return content.cardsById[id] ?? content.cards[0] ?? null;
        })
        .catch(() => null),
    );
  }
  return cardCache.get(target)!;
}

function seoFor(route: Route) {
  const canonical = `${base}${encodeURI(route.path).replace(/\/$/, '')}/`;
  let title = translate(route.lang, `site.seo.${route.page}.title` as MessageKey);
  let description = translate(route.lang, `site.seo.${route.page}.description` as MessageKey);

  const post =
    route.page === 'blog' && route.slug
      ? posts
          .flatMap((item) => Object.values(item.translations))
          .find((item) => item.slug === route.slug && item.lang === route.lang) ??
        posts
          .flatMap((item) => Object.values(item.translations))
          .find((item) => item.slug === route.slug)
      : undefined;
  if (post) {
    title = post.title;
    description = post.description;
  }
  if (route.page === 'learn' && route.target) {
    const name = localizedLanguageName(route.target, route.lang, languages);
    title = `${translate(route.lang, 'site.learn.title', { language: name })} — ${SITE_NAME}`;
  }

  const faq =
    route.page === 'blog' && !route.slug
      ? []
      : [1, 2, 3, 4, 5].map((number) => ({
          question: translate(route.lang, `site.faq.${number}.q` as MessageKey),
          answer: translate(route.lang, `site.faq.${number}.a` as MessageKey),
        }));
  const graph: object[] = [
    { '@type': 'Organization', '@id': `${base}/#organization`, name: SITE_NAME, url: base },
    {
      '@type': 'WebSite',
      '@id': `${base}/#website`,
      name: SITE_NAME,
      url: base,
      inLanguage: route.lang,
    },
    {
      '@type': 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: title,
      description,
      inLanguage: route.lang,
      isPartOf: { '@id': `${base}/#website` },
    },
  ];
  if (faq.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  }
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

  const head = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    ...alternateLinks(route),
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
  return head;
}

function pageFor(route: Route, card: unknown) {
  if (route.page === 'home') return <HomePage onNavigate={() => undefined} />;
  if (route.page === 'features') return <FeaturesPage onNavigate={() => undefined} />;
  if (route.page === 'blog') return <BlogPage slug={route.slug} onNavigate={() => undefined} />;
  if (route.page === 'pricing') return <PricingPage onNavigate={() => undefined} />;
  if (route.page === 'terms') return <LegalPage kind="terms" />;
  if (route.page === 'privacy') return <LegalPage kind="privacy" />;
  if (route.page === 'learn' && route.target) {
    return (
      <LearnPage
        mainLang={route.lang}
        targetLang={route.target}
        onNavigate={() => undefined}
        initialCard={card as never}
      />
    );
  }
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="font-serif text-4xl">
        {translate(route.lang, 'site.seo.study.title' as MessageKey)}
      </h1>
      <p>{translate(route.lang, 'site.seo.study.description' as MessageKey)}</p>
    </article>
  );
}

async function main() {
  let template = readFileSync(path.join(dist, 'index.html'), 'utf8')
    .replace(/<meta\s+name="description"[\s\S]*?\/>\s*/g, '')
    .replace(/<meta\s+property="og:[^"]*"[^>]*\/>\s*/g, '')
    .replace(/<meta\s+name="twitter:card"[^>]*\/>\s*/g, '')
    .replace(/<link\s+rel="canonical"[^>]*\/>\s*/g, '')
    .replace(/<link\s+rel="alternate"[^>]*\/>\s*/g, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '')
    .replace(/<div id="root">[\s\S]*?<\/div>/, '<div id="root"></div>');

  const redirectLines: string[] = [];

  for (const route of routes) {
    const card = route.page === 'learn' && route.target ? await loadCard(route.target) : null;
    const body = renderToStaticMarkup(
      <StaticAppProvider lang={route.lang}>
        <SiteShell path={route.path} onNavigate={() => undefined}>
          {pageFor(route, card)}
        </SiteShell>
      </StaticAppProvider>,
    );
    const html = template
      .replace(
        /<html lang="[^"]*"[^>]*>/,
        `<html lang="${route.lang}" dir="${RTL.has(route.lang) ? 'rtl' : 'ltr'}">`,
      )
      .replace(/<title>[\s\S]*?<\/title>/, seoFor(route))
      .replace('<div id="root"></div>', `<div id="root">${body}</div>`);

    const directory = path.join(dist, route.path.replace(/^\//, ''));
    mkdirSync(directory, { recursive: true });
    writeFileSync(path.join(directory, 'index.html'), html);

    if (route.path !== '/') {
      const target = `${route.path}/index.html`;
      redirectLines.push(`${route.path}\t${target}\t200`);
      redirectLines.push(`${route.path}/\t${target}\t200`);
      const encoded = encodeURI(route.path);
      if (encoded !== route.path) {
        redirectLines.push(`${encoded}\t${target}\t200`);
        redirectLines.push(`${encoded}/\t${target}\t200`);
      }
    }
  }

  const home = routes[0];
  const homeBody = renderToStaticMarkup(
    <StaticAppProvider lang={home.lang}>
      <SiteShell path="/" onNavigate={() => undefined}>
        <HomePage onNavigate={() => undefined} />
      </SiteShell>
    </StaticAppProvider>,
  );
  const rootHtml = template
    .replace(/<html lang="[^"]*"[^>]*>/, '<html lang="en" dir="ltr">')
    .replace(/<title>[\s\S]*?<\/title>/, seoFor({ path: '/', lang: 'en', page: 'home' }))
    .replace('<div id="root"></div>', `<div id="root">${homeBody}</div>`);
  writeFileSync(path.join(dist, 'index.html'), rootHtml);

  redirectLines.push('/*\t/index.html\t200');
  writeFileSync(path.join(dist, '_redirects'), `${redirectLines.join('\n')}\n`);
  console.log(`ssr prerender: ${routes.length + 1} full HTML pages`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
