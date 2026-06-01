import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Play, RotateCcw } from "lucide-react";
import { useApp } from "../../app/providers";
import type { AppView } from "../../app/routes";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { ProgressBar } from "../../components/layout/ProgressBar";
import { Flashcard } from "../../components/flashcard/Flashcard";
import { useKeyboardShortcuts } from "../../hooks/useKeyboardShortcuts";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { useStudySession } from "./useStudySession";
import type { StudyMode } from "./studyQueue";

interface StudySessionProps {
    mode: StudyMode;
    onNavigate: (view: AppView) => void;
}

export function StudySession({ mode, onNavigate }: StudySessionProps) {
    const app = useApp();
    const { t } = app;
    const reduced = useReducedMotion();
    const { state, currentCard, counts, start, reveal, rate, reset } =
        useStudySession({
            ...app,
            mode,
            selectedDeckIds: app.settings.selectedDeckIds,
        });

    useKeyboardShortcuts({
        onReveal: reveal,
        onRate: rate,
        onEscape: () => undefined,
        canReveal: state.status === "active" && !state.revealed,
        canRate: state.status === "active" && state.revealed,
    });

    if (state.status === "idle") {
        const available =
            mode === "reviews"
                ? counts.dueReviews
                : mode === "new"
                  ? counts.newCards
                  : counts.dueReviews + counts.newCards;
        const nothingToStudy = available === 0;
        const startLabel =
            mode === "reviews"
                ? t("dashboard.startReviews")
                : mode === "new"
                  ? t("dashboard.startNewCards")
                  : t("dashboard.startSession");
        const queueDescription =
            mode === "reviews"
                ? t("dashboard.reviewsDue", { count: counts.dueReviews })
                : mode === "new"
                  ? t("dashboard.newAvailable", { count: counts.newCards })
                  : t("dashboard.queueSummary", {
                        reviews: counts.dueReviews,
                        cards: counts.newCards,
                    });
        return (
            <div className="mx-auto max-w-2xl">
                <Card className="p-8 text-center">
                    <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50">
                        {nothingToStudy
                            ? t("dashboard.allCaughtUp")
                            : t("dashboard.ready")}
                    </h1>
                    <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
                        {nothingToStudy
                            ? t("dashboard.nothingToStudy")
                            : queueDescription}
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                        {!nothingToStudy && (
                            <Button variant="primary" size="lg" onClick={start}>
                                <Play size={18} />
                                {startLabel}
                            </Button>
                        )}
                        <Button
                            variant="secondary"
                            size="lg"
                            onClick={() => onNavigate("dashboard")}
                        >
                            {t("dashboard.backToDashboard")}
                        </Button>
                    </div>
                </Card>
            </div>
        );
    }

    if (state.status === "complete") {
        return (
            <motion.div
                className="mx-auto max-w-2xl"
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                    duration: reduced ? 0 : 0.6,
                    ease: [0.2, 0.75, 0.25, 1],
                }}
            >
                <Card className="p-8 text-center">
                    <CheckCircle2
                        size={44}
                        className="mx-auto mb-4 text-emerald-600 dark:text-emerald-400"
                    />
                    <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50">
                        {t("study.complete")}
                    </h1>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        {t("study.completeSummary", {
                            newCards: state.newDone,
                            reviews: state.reviewsDone,
                        })}
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                        <Button variant="primary" onClick={start}>
                            <Play size={16} />
                            {t("study.studyAgain")}
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={() => onNavigate("dashboard")}
                        >
                            {t("dashboard.backToDashboard")}
                        </Button>
                        <Button variant="ghost" onClick={reset}>
                            <RotateCcw size={16} />
                            {t("study.clearSession")}
                        </Button>
                    </div>
                </Card>
            </motion.div>
        );
    }

    const total = state.cardIds.length;
    const done = state.completedIds.length;

    return (
        <div className="mx-auto max-w-3xl space-y-4">
            <div className="space-y-2">
                <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                        {t("study.cardOf", { current: done + 1, total })}
                    </span>
                    <span>
                        {state.newDone} {t("study.new")} · {state.reviewsDone}{" "}
                        {t("study.reviews")}
                    </span>
                </div>
                <ProgressBar
                    value={total > 0 ? done / total : 0}
                    label={t("study.sessionProgress")}
                />
            </div>

            <AnimatePresence mode="wait" initial={false}>
                {currentCard && (
                    <Flashcard
                        key={currentCard.id}
                        card={currentCard}
                        languages={app.languages}
                        profile={app.profile}
                        explanationLanguage={app.profile.explanationLanguage}
                        fallbackLanguage={currentCard.languages.explanation}
                        revealed={state.revealed}
                        onReveal={reveal}
                        onRate={rate}
                        onOpenSpeechSettings={() => onNavigate("settings")}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
