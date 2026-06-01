import { useEffect, useState } from "react";
import { Loader2, Volume2 } from "lucide-react";
import type { Flashcard, LanguageInfo, SpeechSpeed } from "../../types";
import { getLanguageInfo } from "../../lib/language";
import { useApp } from "../../app/providers";
import type { MessageKey } from "../../i18n/translate";
import {
    isVoiceCached,
    preloadVoice,
    speak,
} from "../../services/speech/speechService";
import { voiceFor } from "../../tts/models";
import { SentenceDisplay } from "../sentence/SentenceDisplay";
import { RevealButton } from "./RevealButton";

interface FlashcardFrontProps {
    card: Flashcard;
    languages: LanguageInfo[];
    onReveal: () => void;
    onTokenClick: (tokenId: string) => void;
    highlightedTokenIds: string[];
    selectedTokenId: string | null;
    showPronunciation: boolean;
    onOpenSpeechSettings: () => void;
}

export function FlashcardFront({
    card,
    languages,
    onReveal,
    onTokenClick,
    highlightedTokenIds,
    selectedTokenId,
    showPronunciation,
    onOpenSpeechSettings,
}: FlashcardFrontProps) {
    const { t, settings, updateSettings } = useApp();
    const source = getLanguageInfo(languages, card.languages.source);
    const locale = source?.locale ?? card.languages.source;
    const [piperReady, setPiperReady] = useState(false);
    const [speaking, setSpeaking] = useState(false);
    const [speechError, setSpeechError] = useState(false);
    const voice = voiceFor(card.languages.source, settings.selectedVoices);

    useEffect(() => {
        let active = true;
        if (!voice) {
            setPiperReady(false);
            return;
        }
        void isVoiceCached(voice).then((ready) => {
            if (!active) return;
            setPiperReady(ready);
            if (ready) void preloadVoice(voice).catch(() => undefined);
        });
        return () => {
            active = false;
        };
    }, [settings.selectedVoices, voice?.voiceId]);

    // Piper is the only engine: block when there is no model or no voice.
    const speakDisabled = !voice || !piperReady;
    const speakWarning = !voice
        ? t("study.noPiperVoice")
        : !piperReady
          ? t("settings.fallbackNotice")
          : undefined;

    const speeds: SpeechSpeed[] = ["slow", "normal", "fast"];
    const speedLabels: Record<SpeechSpeed, MessageKey> = {
        slow: "study.slow",
        normal: "study.normal",
        fast: "study.fast",
    };

    return (
        <div className="flex min-h-[24rem] flex-col justify-between gap-8 p-6 sm:p-8">
            <div>
                <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                        {card.level}
                    </span>
                    <span>{card.context.scenario}</span>
                    <span aria-hidden="true">·</span>
                    <span>{card.tags.slice(0, 2).join(" · ")}</span>
                </div>

                <SentenceDisplay
                    card={card}
                    colored={false}
                    highlightedTokenIds={highlightedTokenIds}
                    selectedTokenId={selectedTokenId}
                    onTokenClick={onTokenClick}
                    direction={source?.direction}
                />

                {showPronunciation && card.pronunciation.ttsText && (
                    <div className="mt-5 flex flex-wrap items-center gap-2">
                        <div
                            className="inline-flex h-9 items-center gap-0.5 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800"
                            role="group"
                            aria-label={t("study.speed")}
                        >
                            {speeds.map((speed) => (
                                <button
                                    key={speed}
                                    type="button"
                                    aria-pressed={
                                        settings.speechSpeed === speed
                                    }
                                    onClick={() =>
                                        void updateSettings({
                                            speechSpeed: speed,
                                        })
                                    }
                                    className={`inline-flex h-full items-center rounded-md px-2.5 text-xs font-medium transition-colors ${
                                        settings.speechSpeed === speed
                                            ? "bg-white text-slate-800 shadow-sm dark:bg-slate-700 dark:text-slate-100"
                                            : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                                    }`}
                                >
                                    {t(speedLabels[speed])}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            aria-disabled={speakDisabled || speaking}
                            aria-busy={speaking}
                            title={speakWarning}
                            onClick={() => {
                                if (speakDisabled) {
                                    onOpenSpeechSettings();
                                    return;
                                }
                                if (speaking) return;
                                setSpeaking(true);
                                setSpeechError(false);
                                void speak(
                                    card.pronunciation.ttsText,
                                    locale,
                                    settings,
                                )
                                    .then((result) => {
                                        if (result === "failed") setSpeechError(true);
                                    })
                                    .finally(() => setSpeaking(false));
                            }}
                            className={`ms-auto inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 ${
                                speakDisabled
                                    ? "cursor-pointer text-slate-300 dark:text-slate-600"
                                    : speaking
                                      ? "cursor-wait text-slate-400 dark:text-slate-500"
                                      : "text-slate-500 dark:text-slate-400"
                            }`}
                        >
                            {speaking ? (
                                <Loader2 size={16} className="animate-spin" />
                            ) : (
                                <Volume2 size={16} />
                            )}
                            {speaking ? t("study.speaking") : t("study.listen")}
                        </button>
                    </div>
                )}
                {(speakWarning || speechError) && (
                    <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">
                        {speechError ? t("study.speechFailed") : speakWarning}
                    </p>
                )}
            </div>

            <RevealButton onClick={onReveal} />
        </div>
    );
}
