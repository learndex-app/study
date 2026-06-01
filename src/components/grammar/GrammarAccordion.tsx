import { useMemo, useState } from 'react';
import type { Flashcard, LanguageCode } from '../../types';
import { pickTranslation } from '../../lib/language';
import { Accordion } from '../ui/Accordion';
import { GrammarNote } from './GrammarNote';
import { useApp } from '../../app/providers';

interface GrammarAccordionProps {
  card: Flashcard;
  explanationLanguage: LanguageCode;
  fallbackLanguage: LanguageCode;
  highlightedTokenIds: string[];
  onHighlight: (tokenIds: string[]) => void;
  onTokenClick: (tokenId: string) => void;
}

export function GrammarAccordion({
  card,
  explanationLanguage,
  fallbackLanguage,
  highlightedTokenIds,
  onHighlight,
  onTokenClick,
}: GrammarAccordionProps) {
  const { t } = useApp();
  const [openIds, setOpenIds] = useState<string[]>([]);
  const tokensById = useMemo(
    () => Object.fromEntries(card.tokens.map((token) => [token.id, token])),
    [card.tokens],
  );

  const toggle = (id: string) =>
    setOpenIds((previous) =>
      previous.includes(id) ? previous.filter((value) => value !== id) : [...previous, id],
    );

  return (
    <div className="space-y-2">
      {card.grammar.map((note) => (
        <div
          key={note.id}
          onMouseEnter={() => onHighlight(note.highlightTokenIds)}
          onMouseLeave={() => onHighlight([])}
        >
          <Accordion
            title={pickTranslation(note.title, explanationLanguage, fallbackLanguage)}
            meta={note.highlightTokenIds.length > 0 ? t('card.grammar') : undefined}
            open={openIds.includes(note.id)}
            onToggle={() => toggle(note.id)}
          >
            <GrammarNote
              note={note}
              explanationLanguage={explanationLanguage}
              fallbackLanguage={fallbackLanguage}
              tokensById={tokensById}
              highlightedTokenIds={highlightedTokenIds}
              onTokenClick={onTokenClick}
            />
          </Accordion>
        </div>
      ))}
    </div>
  );
}
