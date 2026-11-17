import { useApp } from '../../../app/providers';
import { followHref } from '../../../lib/navigate';
import postsData from '../../../../data/blog-posts.json';
import { languages } from '../../../../data';
import { sitePath } from '../routing';

interface BlogPostTranslation {
  lang: string;
  title: string;
  description: string;
  slug: string;
  date: string;
  minutes: number;
  html: string;
  toc: Array<{ id: string; title: string }>;
  image: string;
}

interface BlogPost {
  key: string;
  categories: string[];
  tags: string[];
  translations: Record<string, BlogPostTranslation>;
}

const posts = postsData as BlogPost[];

interface BlogPageProps {
  slug?: string;
  onNavigate: (path: string) => void;
}

function translationFor(post: BlogPost, lang: string): BlogPostTranslation | undefined {
  return post.translations[lang] ?? post.translations.en ?? Object.values(post.translations)[0];
}

export function BlogPage({ slug, onNavigate }: BlogPageProps) {
  const { t, uiLanguage } = useApp();
  const locale = languages.find((item) => item.code === uiLanguage)?.locale ?? 'en-US';

  if (slug) {
    const found = posts
      .map((post) => ({ post, translation: Object.values(post.translations).find((item) => item.slug === slug) }))
      .find((item) => item.translation);

    if (!found?.translation) {
      return (
        <div className="mx-auto max-w-4xl px-4 py-16 text-slate-500 dark:text-slate-400 sm:px-6">
          <a
            href={sitePath(uiLanguage, 'blog')}
            hrefLang={uiLanguage}
            onClick={(event) => followHref(event, sitePath(uiLanguage, 'blog'), onNavigate)}
          >
            {t('site.common.backHome')}
          </a>
        </div>
      );
    }

    const { post, translation } = found;
    return (
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <p className="text-xs uppercase tracking-wide text-amber-400">
          {new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(new Date(translation.date))}
          {' · '}
          {t('site.blog.minutes', { count: translation.minutes })}
        </p>
        <h1 className="mt-4 font-serif text-4xl text-slate-900 dark:text-slate-50 sm:text-5xl">{translation.title}</h1>
        <p className="mt-4 text-lg text-slate-500 dark:text-slate-400">{translation.description}</p>

        {translation.image && (
          <img
            src={translation.image}
            alt=""
            className="mt-10 w-full rounded-xl border border-slate-200 dark:border-slate-800"
          />
        )}

        <div
          className="blog-prose mt-10 leading-relaxed text-slate-700 dark:text-slate-300"
          dangerouslySetInnerHTML={{ __html: translation.html }}
        />

        <div className="mt-12 border-t border-slate-200 dark:border-slate-800 pt-6">
          <p className="text-xs uppercase tracking-wide text-slate-900 dark:text-slate-500">{t('site.blog.versions')}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {Object.values(post.translations).map((item) => {
              const href = sitePath(item.lang, 'blog', item.slug);
              return (
                <a
                  key={item.lang}
                  href={href}
                  hrefLang={item.lang}
                  aria-current={item.lang === uiLanguage ? 'true' : undefined}
                  onClick={(event) => followHref(event, href, onNavigate)}
                  className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-700 hover:border-amber-500/40 dark:border-slate-800 dark:text-slate-300"
                >
                  {item.lang.toUpperCase()} · {item.title}
                </a>
              );
            })}
          </div>
        </div>
      </article>
    );
  }

  const pageSize = 9;
  const allItems = posts.flatMap((post) => {
    const item = translationFor(post, uiLanguage);
    return item ? [{ post, item }] : [];
  });
  const pageCount = Math.max(1, Math.ceil(allItems.length / pageSize));
  const search = typeof window === 'undefined' ? '' : window.location.search;
  const requested = Number(new URLSearchParams(search).get('page') ?? '1');
  const currentPage = Number.isFinite(requested)
    ? Math.min(Math.max(1, Math.floor(requested)), pageCount)
    : 1;
  const items = allItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const blogPath = sitePath(uiLanguage, 'blog');
  const pageHref = (number: number) => `${blogPath}?page=${number}`;
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h1 className="font-serif text-4xl text-slate-900 dark:text-slate-50 sm:text-5xl">{t('site.blog.title')}</h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-500 dark:text-slate-400">{t('site.blog.subtitle')}</p>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ post, item }) => {
          const href = sitePath(uiLanguage, 'blog', item.slug);
          return (
            <a
              key={post.key}
              href={href}
              hrefLang={uiLanguage}
              onClick={(event) => followHref(event, href, onNavigate)}
              className="block rounded-xl border border-slate-200 bg-white p-5 text-start transition-colors hover:border-amber-500/40 dark:border-slate-800 dark:bg-slate-900"
            >
              {item.image && (
                <img
                  src={item.image}
                  alt=""
                  className="mb-4 aspect-video w-full rounded-lg border border-slate-200 dark:border-slate-800 object-cover"
                />
              )}
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('site.blog.minutes', { count: item.minutes })}
              </p>
              <h2 className="mt-2 font-serif text-2xl text-slate-900 dark:text-slate-50">{item.title}</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{item.description}</p>
              <span className="mt-4 inline-block text-sm text-amber-600 dark:text-amber-400">
                {t('site.blog.read')} →
              </span>
            </a>
          );
        })}
      </div>

      {pageCount > 1 && (
        <nav className="mt-12 flex flex-wrap items-center justify-center gap-2" aria-label={t('site.blog.pagination')}>
          <a
            href={pageHref(Math.max(1, currentPage - 1))}
            aria-disabled={currentPage === 1}
            onClick={(event) =>
              followHref(event, pageHref(Math.max(1, currentPage - 1)), onNavigate, currentPage === 1)
            }
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            {t('common.previous')}
          </a>
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
            <a
              key={number}
              href={pageHref(number)}
              aria-current={number === currentPage ? 'page' : undefined}
              onClick={(event) => followHref(event, pageHref(number), onNavigate)}
              className={`rounded-lg border px-3 py-1.5 text-sm ${
                number === currentPage
                  ? 'border-amber-500 bg-amber-500 text-stone-950'
                  : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              {number}
            </a>
          ))}
          <a
            href={pageHref(Math.min(pageCount, currentPage + 1))}
            aria-disabled={currentPage === pageCount}
            onClick={(event) =>
              followHref(
                event,
                pageHref(Math.min(pageCount, currentPage + 1)),
                onNavigate,
                currentPage === pageCount,
              )
            }
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            {t('common.next')}
          </a>
          <span className="ms-2 text-xs text-slate-500 dark:text-slate-400">
            {t('site.blog.page', { current: currentPage, total: pageCount })}
          </span>
        </nav>
      )}
    </div>
  );
}
