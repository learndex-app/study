import { PATH_MAP } from "@mintplex-labs/piper-tts-web";

const HF = "https://huggingface.co/rhasspy/piper-voices/resolve/main";
const LIANA =
    "https://huggingface.co/eduardem/piper-liana-romanian/resolve/main/voices/liana-medium/ro_RO-liana-medium.onnx";

/** Static voice catalog: language -> display name -> model URL. */
export const VOICE_MODELS: Record<string, Record<string, string>> = {
    ro: {
        Mihai: `${HF}/ro/ro_RO/mihai/medium/ro_RO-mihai-medium.onnx`,
        Liana: LIANA,
    },
    en: {
        Alan: `${HF}/en/en_GB/alan/medium/en_GB-alan-medium.onnx`,
        Lessac: `${HF}/en/en_US/lessac/medium/en_US-lessac-medium.onnx`,
    },
    tr: {
        DFKI: `${HF}/tr/tr_TR/dfki/medium/tr_TR-dfki-medium.onnx`,
    },
    fr: {
        Siwis: `${HF}/fr/fr_FR/siwis/medium/fr_FR-siwis-medium.onnx`,
        Tom: `${HF}/fr/fr_FR/tom/medium/fr_FR-tom-medium.onnx`,
    },
    it: {
        Riccardo: `${HF}/it/it_IT/riccardo/x_low/it_IT-riccardo-x_low.onnx`,
        Paola: `${HF}/it/it_IT/paola/medium/it_IT-paola-medium.onnx`,
    },
    es: {
        Sharvard: `${HF}/es/es_ES/sharvard/medium/es_ES-sharvard-medium.onnx`,
        Claude: `${HF}/es/es_MX/claude/high/es_MX-claude-high.onnx`,
    },
    de: {
        Thorsten: `${HF}/de/de_DE/thorsten/medium/de_DE-thorsten-medium.onnx`,
        Kerstin: `${HF}/de/de_DE/kerstin/low/de_DE-kerstin-low.onnx`,
    },
    pl: {
        Gosia: `${HF}/pl/pl_PL/gosia/medium/pl_PL-gosia-medium.onnx`,
        Darkman: `${HF}/pl/pl_PL/darkman/medium/pl_PL-darkman-medium.onnx`,
    },
    nl: {
        Nathalie: `${HF}/nl/nl_BE/nathalie/medium/nl_BE-nathalie-medium.onnx`,
    },
    fi: {
        Harri: `https://huggingface.co/JenuelDev/piper-voices/resolve/main/fi/fi_FI/harri/medium/fi_FI-harri-medium.onnx`,
    },
    sv: {
        Alma: `${HF}/sv/sv_SE/alma/medium/sv_SE-alma-medium.onnx`,
    },
};

export interface VoiceOption {
    id: string;
    label: string;
    voiceId: string;
    repoUrl: string;
    modelPath: string;
}

function toOption(name: string, url: string): VoiceOption {
    const modelPath = url.split("/").pop() ?? `${name}.onnx`;
    return {
        id: name,
        label: name,
        voiceId: modelPath.replace(/\.onnx$/, ""),
        repoUrl: url.slice(0, url.length - modelPath.length - 1),
        modelPath,
    };
}

export function voicesFor(language: string): VoiceOption[] {
    return Object.entries(VOICE_MODELS[language] ?? {}).map(([name, url]) =>
        toOption(name, url),
    );
}

export function voiceFor(
    language: string,
    selectedVoices: Record<string, string> = {},
): VoiceOption | null {
    const options = voicesFor(language);
    return (
        options.find((option) => option.id === selectedVoices[language]) ??
        options[0] ??
        null
    );
}

/** Register the model path with the runtime so OPFS caching finds the file. */
export function voicePath(voiceId: string, modelPath: string): string {
    if (!(voiceId in PATH_MAP)) {
        (PATH_MAP as Record<string, string>)[voiceId] = modelPath;
    }
    return PATH_MAP[voiceId as keyof typeof PATH_MAP] ?? modelPath;
}
