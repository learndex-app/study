import { describe, expect, it } from 'vitest';
import posts from '../../data/blog-posts.json';
import { learnPath } from '../app/site/routing';
import { applySeo, getSeo } from './seo';

function graphOf(jsonLd: object[]): Array<Record<string, unknown>> {
  return (jsonLd[0] as { '@graph': Array<Record<string, unknown>> })['@graph'];
}

describe('SEO', () => {
  it('builds a localized title, canonical and FAQPage JSON-LD', () => {
    const seo = getSeo('/', 'en');
    expect(seo.title).toBe('LearnDex — Learn languages sentence by sentence');
    expect(seo.description).toContain('sentence');
    expect(seo.canonical).toBe('https://learndex.app/en/');
    expect(seo.alternates).toHaveLength(12);
    expect(seo.alternates[0]).toEqual({
      hreflang: 'en',
      href: 'https://learndex.app/en/',
    });
    expect(seo.xDefault).toBe('https://learndex.app/en/');
    expect(seo.faq).toHaveLength(5);

    const graph = graphOf(seo.jsonLd);
    expect(graph.map((node) => node['@type'])).toEqual([
      'Organization',
      'WebSite',
      'WebPage',
      'FAQPage',
    ]);
    const faq = graph.find((node) => node['@type'] === 'FAQPage');
    expect(faq?.mainEntity).toHaveLength(5);
  });

  it('gives legal pages their own title and canonical', () => {
    const terms = getSeo('/tr/kosullar', 'tr');
    expect(terms.title).toBe('Kullanım Koşulları — LearnDex');
    expect(terms.canonical).toBe('https://learndex.app/tr/kosullar/');
    const privacy = getSeo('/en/privacy', 'en');
    expect(privacy.title).toBe('Privacy Policy — LearnDex');
    expect(privacy.canonical).toBe('https://learndex.app/en/privacy/');
  });

  it('uses the route language on Main × Target pages', () => {
    const path = learnPath('tr', 'de');
    const seo = getSeo(path, 'tr');
    expect(seo.title).toBe('Ücretsiz Almanca öğrenin — LearnDex');
    expect(seo.canonical).toBe(`https://learndex.app${encodeURI(path)}/`);
    expect(seo.alternates).toHaveLength(11);
    expect(seo.alternates.some((item) => item.hreflang === 'de')).toBe(false);
    expect(seo.xDefault).toContain('/en/learn-german-for-free/');
    const faq = graphOf(seo.jsonLd).find((node) => node['@type'] === 'FAQPage');
    expect(faq?.['@id']).toBe(`${seo.canonical}#faq`);
    expect(getSeo(learnPath('tr', 'ro'), 'tr').title).toBe(
      'Ücretsiz Rumence öğrenin — LearnDex',
    );
  });

  it('adds Article JSON-LD to localized blog posts', () => {
    const post = posts[0].translations.en;
    const seo = getSeo(`/en/blog/${post.slug}`, 'en');
    const article = seo.jsonLd.find(
      (node) => (node as { '@type'?: string })['@type'] === 'Article',
    ) as Record<string, unknown> | undefined;
    expect(seo.title).toBe(post.title);
    expect(seo.description).toBe(post.description);
    expect(article?.headline).toBe(post.title);
    expect(article?.datePublished).toBe(post.date);
    expect(seo.alternates.map((item) => item.hreflang)).toContain('tr');
    expect(seo.xDefault).toBe(`https://learndex.app/en/blog/${post.slug}/`);
  });

  it('applies title, meta, canonical and JSON-LD to the document', () => {
    applySeo(getSeo('/en/features', 'en'));
    expect(document.title).toBe('Features — LearnDex');
    expect(
      document.head.querySelector('meta[name="description"]')?.getAttribute('content'),
    ).toContain('Sentence-first');
    expect(
      document.head.querySelector('link[rel="canonical"]')?.getAttribute('href'),
    ).toBe('https://learndex.app/en/features/');
    expect(document.head.querySelector('script[data-seo="true"]')?.textContent).toContain(
      'FAQPage',
    );
    expect(
      document.head.querySelectorAll('link[rel="alternate"][hreflang]').length,
    ).toBe(13);
  });
});
