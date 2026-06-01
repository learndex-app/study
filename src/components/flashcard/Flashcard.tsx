import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type {
  Flashcard as FlashcardType,
  LanguageCode,
  LanguageInfo,
  LearningProfile,
  Rating,
  VisualGroup,
} from '../../types';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { FlashcardFlip } from './FlashcardFlip';
import { FlashcardFront } from './FlashcardFront';
import { FlashcardBack } from './FlashcardBack';
import { TokenDetailSheet } from '../token/TokenDetailSheet';
import { TokenPopover } from '../token/TokenPopover';
import { Card } from '../ui/Card';

interface FlashcardProps {
  card: FlashcardType;
  languages: LanguageInfo[];
  profile: LearningProfile;
  explanationLanguage: LanguageCode;
  fallbackLanguage: LanguageCode;
  revealed: boolean;
  onReveal: () => void;
  onRate: (rating: Rating) => void;
  onOpenSpeechSettings: () => void;
}

export function Flashcard({
  card,
  languages,
  profile,
  explanationLanguage,
  fallbackLanguage,
  revealed,
  onReveal,
  onRate,
  onOpenSpeechSettings,
}: FlashcardProps) {
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(1);
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
  const [activeLegendGroup, setActiveLegendGroup] = useState<VisualGroup | null>(null);
  const [grammarHighlight, setGrammarHighlight] = useState<string[]>([]);

  useEffect(() => {
    if (!activeLegendGroup) return;
    const timer = window.setTimeout(() => setActiveLegendGroup(null), 1600);
    return () => window.clearTimeout(timer);
  }, [activeLegendGroup]);

  useEffect(() => {
    if (!selectedTokenId) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedTokenId(null);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [selectedTokenId]);

  // A card flip starts a fresh reveal; local detail state should follow it.
  useEffect(() => {
    if (!revealed) {
      setStage(1);
      setSelectedTokenId(null);
      setActiveLegendGroup(null);
      setGrammarHighlight([]);
    }
  }, [revealed]);

  const highlightedTokenIds = useMemo(() => {
    const ids = new Set<string>(grammarHighlight);
    if (activeLegendGroup) {
      card.tokens
        .filter((token) => token.visualGroup === activeLegendGroup)
        .forEach((token) => ids.add(token.id));
    }
    return [...ids];
  }, [card.tokens, grammarHighlight, activeLegendGroup]);

  const selectedToken = card.tokens.find((token) => token.id === selectedTokenId);
  const detailOpen = Boolean(selectedToken);
  const detailProps = selectedToken
    ? {
        token: selectedToken,
        explanationLanguage,
        fallbackLanguage,
      }
    : null;

  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, x: -18 }}
      transition={{ duration: reduced ? 0 : 0.28, ease: 'easeOut' }}
    >
      <Card className="overflow-hidden">
        <FlashcardFlip
          revealed={revealed}
          front={
            <FlashcardFront
              card={card}
              languages={languages}
              onReveal={onReveal}
              onTokenClick={setSelectedTokenId}
              highlightedTokenIds={highlightedTokenIds}
              selectedTokenId={selectedTokenId}
              showPronunciation={profile.showPronunciation}
              onOpenSpeechSettings={onOpenSpeechSettings}
            />
          }
          back={
            <FlashcardBack
              card={card}
              languages={languages}
              profile={profile}
              explanationLanguage={explanationLanguage}
              fallbackLanguage={fallbackLanguage}
              stage={stage}
              onAdvanceStage={() => setStage((value) => Math.min(6, value + 1))}
              highlightedTokenIds={highlightedTokenIds}
              activeLegendGroup={activeLegendGroup}
              onLegendSelect={setActiveLegendGroup}
              selectedTokenId={selectedTokenId}
              onTokenClick={setSelectedTokenId}
              onGrammarHighlight={setGrammarHighlight}
              onRate={onRate}
            />
          }
        />
      </Card>

      {detailProps && (
        <>
          <TokenDetailSheet
            {...detailProps}
            open={detailOpen}
            onClose={() => setSelectedTokenId(null)}
          />
          <TokenPopover
            {...detailProps}
            open={detailOpen}
            onClose={() => setSelectedTokenId(null)}
          />
        </>
      )}
    </motion.div>
  );
}
