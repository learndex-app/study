import { motion } from "framer-motion";
import { RATING_OPTIONS } from "../../services/fsrs/rating";
import { useApp } from "../../app/providers";
import type { MessageKey } from "../../i18n/translate";
import type { Rating } from "../../types";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { cx } from "../../lib/cx";

const RATING_STYLES: Record<Rating, string> = {
    again: "bg-red-50 text-red-700 ring-red-200 hover:bg-red-100 dark:bg-red-950 dark:text-red-200 dark:ring-red-900 dark:hover:bg-red-900",
    hard: "bg-amber-50 text-amber-800 ring-amber-200 hover:bg-amber-100 dark:bg-amber-950 dark:text-amber-200 dark:ring-amber-900 dark:hover:bg-amber-900",
    good: "bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-200 dark:ring-emerald-900 dark:hover:bg-emerald-900",
    easy: "bg-sky-50 text-sky-700 ring-sky-200 hover:bg-sky-100 dark:bg-sky-950 dark:text-sky-200 dark:ring-sky-900 dark:hover:bg-sky-900",
};

const LABEL_KEYS: Record<Rating, MessageKey> = {
    again: "study.again",
    hard: "study.hard",
    good: "study.good",
    easy: "study.easy",
};

interface RatingButtonsProps {
    onRate: (rating: Rating) => void;
    disabled?: boolean;
}

export function RatingButtons({
    onRate,
    disabled = false,
}: RatingButtonsProps) {
    const reduced = useReducedMotion();
    const { t } = useApp();

    return (
        <div
            className="grid grid-cols-2 gap-2 sm:grid-cols-4"
            aria-label="Rate this card"
        >
            {RATING_OPTIONS.map((option) => (
                <motion.button
                    key={option.rating}
                    type="button"
                    disabled={disabled}
                    onClick={() => onRate(option.rating)}
                    whileTap={reduced ? undefined : { scale: 0.96 }}
                    transition={{ duration: 0.12 }}
                    className={cx(
                        "flex h-14 items-center text-center content-center rounded-xl px-3 py-2.5 text-sm font-semibold ring-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 disabled:opacity-50",
                        RATING_STYLES[option.rating],
                    )}
                >
                    <span>{t(LABEL_KEYS[option.rating])}</span>
                </motion.button>
            ))}
        </div>
    );
}
