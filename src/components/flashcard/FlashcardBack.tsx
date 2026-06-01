import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type {
    Flashcard,
    LanguageCode,
    LanguageInfo,
    LearningProfile,
    Rating,
    VisualGroup,
} from "../../types";
import { getLanguageInfo, pickTranslation } from "../../lib/language";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { Button } from "../ui/Button";
import { Accordion } from "../ui/Accordion";
import { SentenceDisplay } from "../sentence/SentenceDisplay";
import { SentenceLegend } from "../sentence/SentenceLegend";
import { SentenceDiagram } from "../sentence/SentenceDiagram";
import { LiteralTranslation } from "../sentence/LiteralTranslation";
import { GrammarAccordion } from "../grammar/GrammarAccordion";
import { TokenHighlight } from "../token/TokenHighlight";
import { RatingButtons } from "./RatingButtons";
import { useApp } from "../../app/providers";

const MAX_STAGE = 6;

interface FlashcardBackProps {
    card: Flashcard;
    languages: LanguageInfo[];
    profile: LearningProfile;
    explanationLanguage: LanguageCode;
    fallbackLanguage: LanguageCode;
    stage: number;
    onAdvanceStage: () => void;
    highlightedTokenIds: string[];
    activeLegendGroup: VisualGroup | null;
    onLegendSelect: (group: VisualGroup | null) => void;
    selectedTokenId: string | null;
    onTokenClick: (tokenId: string) => void;
    onGrammarHighlight: (tokenIds: string[]) => void;
    onRate: (rating: Rating) => void;
}

export function FlashcardBack({
    card,
    languages,
    profile,
    explanationLanguage,
    fallbackLanguage,
    stage,
    onAdvanceStage,
    highlightedTokenIds,
    activeLegendGroup,
    onLegendSelect,
    selectedTokenId,
    onTokenClick,
    onGrammarHighlight,
    onRate,
}: FlashcardBackProps) {
    const reduced = useReducedMotion();
    const { t } = useApp();
    const source = getLanguageInfo(languages, card.languages.source);
    const translation = pickTranslation(
        card.sentence.translation,
        explanationLanguage,
        fallbackLanguage,
    );

    const fadeIn = {
        initial: reduced ? { opacity: 0 } : { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        transition: {
            duration: reduced ? 0 : 0.28,
            ease: [0.2, 0.75, 0.25, 1] as const,
        },
    };

    return (
        <div className="space-y-5 p-6 sm:p-8">
            <motion.div {...fadeIn}>
                <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {t("card.translation")}
                </div>
                <p
                    lang={explanationLanguage}
                    className="text-xl font-medium leading-snug text-slate-900 sm:text-2xl dark:text-slate-50"
                >
                    {translation}
                </p>
            </motion.div>

            {stage >= 2 && (
                <motion.div
                    {...fadeIn}
                    transition={{
                        ...fadeIn.transition,
                        delay: reduced ? 0 : 0.08,
                    }}
                >
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        {t("card.sentence")}
                    </div>
                    <SentenceDisplay
                        card={card}
                        colored
                        highlightedTokenIds={highlightedTokenIds}
                        selectedTokenId={selectedTokenId}
                        onTokenClick={onTokenClick}
                        direction={source?.direction}
                    />
                    <div className="mt-3">
                        <SentenceLegend
                            activeGroup={activeLegendGroup}
                            onSelect={onLegendSelect}
                        />
                    </div>
                </motion.div>
            )}

            {stage >= 3 && profile.showLiteralTranslation && (
                <motion.div {...fadeIn}>
                    <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        {t("card.literal")}
                    </div>
                    <LiteralTranslation
                        card={card}
                        explanationLanguage={explanationLanguage}
                        fallbackLanguage={fallbackLanguage}
                    />
                </motion.div>
            )}

            {stage >= 4 && (
                <Accordion
                    title={t("card.wordBreakdown")}
                    meta={t("card.tokens", { count: card.tokens.length })}
                >
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                        {card.tokens.map((token) => (
                            <li
                                key={token.id}
                                className="flex flex-wrap items-baseline gap-x-2 gap-y-1 py-1.5"
                            >
                                <TokenHighlight
                                    token={token}
                                    highlighted={highlightedTokenIds.includes(
                                        token.id,
                                    )}
                                    onClick={onTokenClick}
                                />
                                <span className="text-sm text-slate-800 dark:text-slate-200">
                                    {pickTranslation(
                                        token.translations,
                                        explanationLanguage,
                                        fallbackLanguage,
                                    )}
                                </span>
                                <span className="text-xs text-slate-400">
                                    {token.partOfSpeech} ·{" "}
                                    {token.grammaticalRole}
                                </span>
                            </li>
                        ))}
                    </ul>
                </Accordion>
            )}

            {stage >= 5 && profile.showSentenceDiagram && (
                <Accordion
                    title={t("card.structure")}
                    meta={t("card.structureMeta")}
                >
                    <SentenceDiagram
                        card={card}
                        explanationLanguage={explanationLanguage}
                        fallbackLanguage={fallbackLanguage}
                        highlightedTokenIds={highlightedTokenIds}
                        onTokenClick={onTokenClick}
                    />
                </Accordion>
            )}

            {stage >= 6 && profile.showGrammarAnalysis && (
                <div>
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        {t("card.grammar")}
                    </div>
                    <GrammarAccordion
                        card={card}
                        explanationLanguage={explanationLanguage}
                        fallbackLanguage={fallbackLanguage}
                        highlightedTokenIds={highlightedTokenIds}
                        onHighlight={onGrammarHighlight}
                        onTokenClick={onTokenClick}
                    />
                </div>
            )}

            <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                {stage < MAX_STAGE && (
                    <Button
                        variant="ghost"
                        size="lg"
                        onClick={onAdvanceStage}
                        className="w-full"
                    >
                        {t("card.showMore")}
                        <ChevronDown size={16} />
                    </Button>
                )}
                <RatingButtons onRate={onRate} />
            </div>
        </div>
    );
}
