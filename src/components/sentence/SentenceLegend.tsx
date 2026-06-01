import type { VisualGroup } from '../../types';
import { cx } from '../../lib/cx';
import { useApp } from '../../app/providers';
import type { MessageKey } from '../../i18n/translate';

const GROUPS: VisualGroup[] = [
  'subject',
  'verb',
  'object',
  'indirect-object',
  'modifier',
  'negation',
  'grammar',
  'connector',
];

const LABELS: Record<VisualGroup, MessageKey> = {
  subject: 'legend.subject',
  verb: 'legend.verb',
  object: 'legend.object',
  'indirect-object': 'legend.indirectObject',
  modifier: 'legend.modifier',
  negation: 'legend.negation',
  grammar: 'legend.grammar',
  connector: 'legend.connector',
  other: 'legend.other',
};

interface SentenceLegendProps {
  activeGroup: VisualGroup | null;
  onSelect: (group: VisualGroup | null) => void;
}

export function SentenceLegend({ activeGroup, onSelect }: SentenceLegendProps) {
  const { t } = useApp();

  return (
    <div className="flex flex-wrap items-center gap-1.5" aria-label={t('card.sentence')}>
      {GROUPS.map((group) => {
        const active = activeGroup === group;
        return (
          <button
            key={group}
            type="button"
            onClick={() => onSelect(active ? null : group)}
            aria-pressed={active}
            className={cx(
              'vg',
              `vg-${group}`,
              'legend-swatch inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500',
              active ? 'ring-2 ring-slate-700 dark:ring-slate-300' : 'opacity-80 hover:opacity-100',
            )}
          >
            <span className="h-2.5 w-2.5 rounded-full border border-black/10 dark:border-white/20" />
            {t(LABELS[group])}
          </button>
        );
      })}
    </div>
  );
}
