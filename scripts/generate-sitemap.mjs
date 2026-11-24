import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = (process.env.SITE_URL || 'https://learndex.app').replace(/\/$/, '');
const today = new Date().toISOString().slice(0, 10);

// Keep in sync with src/app/site/routing.ts (plain JS copy for the build).
const PAGES = {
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
const PAGE_KEYS = ['home', 'features', 'blog', 'pricing', 'terms', 'privacy'];
const LANGUAGES = Object.keys(PAGES);
const TARGETS = ['de', 'en', 'es', 'fi', 'fr', 'it', 'nl', 'pl', 'ro', 'sv'];
const MESSAGES = Object.fromEntries(
  LANGUAGES.map((lang) => [
    lang,
    JSON.parse(readFileSync(`${root}/src/i18n/messages/${lang}.json`, 'utf8')),
  ]),
);

const SEO = {
  home: { changefreq: 'weekly', priority: '1.0' },
  features: { changefreq: 'monthly', priority: '0.9' },
  pricing: { changefreq: 'monthly', priority: '0.9' },
  blog: { changefreq: 'weekly', priority: '0.8' },
  learn: { changefreq: 'monthly', priority: '0.8' },
  post: { changefreq: 'monthly', priority: '0.7' },
  study: { changefreq: 'monthly', priority: '0.6' },
  legal: { changefreq: 'yearly', priority: '0.3' },
};

function slugify(value, lang) {
  return value
    .toLocaleLowerCase(lang)
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}
function learnSlug(main, target) {
  const name = new Intl.DisplayNames([main], { type: 'language' }).of(target) ?? target;
  const title = MESSAGES[main]['site.learn.title'].replace('{language}', name);
  return slugify(title, main);
}
function pagePath(lang, index) {
  const slug = PAGES[lang][index];
  return `${base}/${lang}${slug ? `/${slug}` : ''}/`;
}
function escapeXml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const entries = [];
function addEntry(loc, seo, lastmod, alternates = [], xDefault) {
  entries.push({ loc, ...seo, lastmod, alternates, xDefault });
}

// Static pages, with a hreflang ring across all 12 languages.
for (let index = 0; index < PAGE_KEYS.length; index++) {
  const key = PAGE_KEYS[index];
  const seo = key === 'terms' || key === 'privacy' ? SEO.legal : SEO[key];
  for (const lang of LANGUAGES) {
    const alternates = LANGUAGES.map((other) => ({
      hreflang: other,
      href: pagePath(other, index),
    }));
    addEntry(pagePath(lang, index), seo, today, alternates, pagePath('en', index));
  }
}

// Main × Target pages: same target, explained in each main language.
for (const main of LANGUAGES) {
  for (const target of TARGETS) {
    if (target === main) continue;
    const alternates = LANGUAGES.filter((other) => other !== target).map((other) => ({
      hreflang: other,
      href: `${base}/${other}/${learnSlug(other, target)}/`,
    }));
    const xDefaultMain = LANGUAGES.includes('en') && target !== 'en' ? 'en' : null;
    const xDefault = xDefaultMain
      ? `${base}/en/${learnSlug('en', target)}/`
      : alternates[0]?.href;
    addEntry(`${base}/${main}/${learnSlug(main, target)}/`, SEO.learn, today, alternates, xDefault);
  }
}

addEntry(`${base}/study/`, SEO.study, today);

const manifestPath = `${root}/data/blog-posts.json`;
if (existsSync(manifestPath)) {
  const posts = JSON.parse(readFileSync(manifestPath, 'utf8'));
  for (const post of posts) {
    const translations = Object.values(post.translations);
    const blogIndex = 2;
    const toHref = (item) =>
      `${base}/${item.lang}/${PAGES[item.lang]?.[blogIndex] ?? 'blog'}/${item.slug}/`;
    const alternates = translations.map((item) => ({ hreflang: item.lang, href: toHref(item) }));
    const english = translations.find((item) => item.lang === 'en');
    const xDefault = toHref(english ?? translations[0]);
    for (const item of translations) {
      addEntry(
        toHref(item),
        SEO.post,
        String(item.date).slice(0, 10),
        alternates,
        xDefault,
      );
    }
  }
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>${entry.alternates
      .map(
        (alt) => `
    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${escapeXml(alt.href)}" />`,
      )
      .join('')}${entry.xDefault ? `
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(entry.xDefault)}" />` : ''}
  </url>`,
  )
  .join('\n')}
</urlset>
`;
writeFileSync(`${root}/dist/sitemap.xml`, xml);
console.log(
  `sitemap: ${entries.length} urls, ${entries.reduce((sum, e) => sum + e.alternates.length, 0)} hreflang links -> dist/sitemap.xml`,
);
