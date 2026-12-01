import type { ReactNode } from 'react';
import { useApp } from '../../providers';
import type { MessageKey } from '../../../i18n/translate';

type LegalKind = 'terms' | 'privacy';

const SECTIONS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

const URL_PATTERN = /(https?:\/\/[^\s)”"']+)/g;

function LinkedText({ text }: { text: string }): ReactNode {
  return text.split(URL_PATTERN).map((part, index) => {
    if (!/^https?:\/\//.test(part)) return part;
    const clean = part.replace(/[.,;:]+$/, '');
    return (
      <a
        key={index}
        href={clean}
        target="_blank"
        rel="noreferrer"
        className="text-amber-700 underline underline-offset-2 hover:text-amber-500 dark:text-amber-400"
      >
        {clean}
      </a>
    );
  });
}

export function LegalPage({ kind }: { kind: LegalKind }) {
  const { t } = useApp();
  const prefix = `site.${kind}`;

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-serif text-4xl text-slate-900 dark:text-slate-50 sm:text-5xl">
        {t(`${prefix}.title` as MessageKey)}
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
        {t(`${prefix}.intro` as MessageKey)}
      </p>

      <div className="mt-10 space-y-9">
        {SECTIONS.map((number) => (
          <section key={number} className="border-t border-slate-200 pt-7 dark:border-slate-800">
            <h2 className="font-serif text-2xl text-slate-900 dark:text-slate-100">
              {t(`${prefix}.s${number}.h` as MessageKey)}
            </h2>
            <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-300">
              <LinkedText text={t(`${prefix}.s${number}.p` as MessageKey)} />
            </p>
            {kind === 'terms' && number === 5 && (
              <>
                <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  <LinkedText text={t('site.terms.s5.notice')} />
                </p>
                <p className="mt-2 text-sm">
                  <a
                    href="https://creativecommons.org/licenses/by-nc/4.0/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-700 underline underline-offset-2 hover:text-amber-500 dark:text-amber-400"
                  >
                    CC BY-NC 4.0 — creativecommons.org/licenses/by-nc/4.0/
                  </a>
                </p>
                <p className="mt-2 text-sm">
                  <a
                    href="https://www.gnu.org/licenses/agpl-3.0.html"
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-700 underline underline-offset-2 hover:text-amber-500 dark:text-amber-400"
                  >
                    AGPL-3.0 — gnu.org/licenses/agpl-3.0.html
                  </a>
                </p>
              </>
            )}
          </section>
        ))}
      </div>
    </article>
  );
}
