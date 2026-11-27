import { useState } from 'react';
import { useApp } from '../../app/providers';
import { Accordion } from '../ui/Accordion';
import type { MessageKey } from '../../i18n/translate';

const ITEMS = [1, 2, 3, 4, 5] as const;

export function Faq() {
  const { t } = useApp();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h2 className="font-serif text-3xl text-slate-900 dark:text-slate-50">
        {t('site.faq.title')}
      </h2>
      <div className="mt-8 space-y-3">
        {ITEMS.map((number) => (
          <Accordion
            key={number}
            title={t(`site.faq.${number}.q` as MessageKey)}
            open={open === number}
            onToggle={() => setOpen((value) => (value === number ? null : number))}
          >
            {t(`site.faq.${number}.a` as MessageKey)}
          </Accordion>
        ))}
      </div>
    </section>
  );
}
