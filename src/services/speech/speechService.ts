import type { SpeechSpeed, StoredSettings } from '../../types';
import { voiceFor, voicePath, type VoiceOption } from '../../tts/models';

export type SpeakResult = 'piper' | 'no-model' | 'no-voice' | 'failed';

export interface DownloadProgress {
  loaded: number;
  total: number;
  percent: number;
}

function languageFromLocale(locale?: string): string {
  return (locale ?? '').split('-')[0].toLowerCase();
}

const SPEED_RATE: Record<SpeechSpeed, number> = {
  slow: 0.75,
  normal: 1,
  fast: 1.3,
};

// Vite turns these into hashed assets with the correct MIME type.
const ortMjsUrl = new URL(
  '../../../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs',
  import.meta.url,
).href;
const ortWasmUrl = new URL(
  '../../../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm',
  import.meta.url,
).href;

interface PiperWasmPaths {
  onnxWasm: string | { mjs: string; wasm: string };
  piperData: string;
  piperWasm: string;
}

const WASM_PATHS: PiperWasmPaths = {
  // Vite emits these as hashed assets, so the browser gets the right MIME type.
  onnxWasm: { mjs: ortMjsUrl, wasm: ortWasmUrl },
  piperData: '/tts/piper/piper_phonemize.data',
  piperWasm: '/tts/piper/piper_phonemize.wasm',
};

let activeAudio: HTMLAudioElement | null = null;
let audioUnlocked = false;
let playbackToken = 0;

// Tiny silent WAV played inside the first click gesture. iOS Safari only allows
// later programmatic media playback after an in-gesture play() call.
const SILENT_WAV =
  'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YZABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

/** Unlock media playback inside the click gesture (required on iOS Safari). */
export function primeAudio(): void {
  if (audioUnlocked || typeof window === 'undefined') return;
  const unlock = new Audio(SILENT_WAV);
  void unlock
    .play()
    .then(() => {
      audioUnlocked = true;
      unlock.pause();
    })
    .catch(() => undefined);
}

function stopActiveAudio(): void {
  if (!activeAudio) return;
  activeAudio.onended = null;
  activeAudio.onerror = null;
  activeAudio.pause();
  activeAudio.currentTime = 0;
  activeAudio = null;
}

/** Cancel any in-flight or playing Piper audio. */
export function stopSpeech(): void {
  playbackToken += 1;
  stopActiveAudio();
}

async function playAudio(
  blob: Blob,
  speed: SpeechSpeed,
  token: number,
): Promise<void> {
  if (token !== playbackToken) return;
  stopActiveAudio();

  // HTMLAudioElement works reliably on mobile Safari/Chrome/Firefox after an
  // in-gesture unlock. Web Audio's decodeAudioData/context gets stuck there.
  const url = URL.createObjectURL(blob);
  const audio = new Audio();
  activeAudio = audio;
  audio.src = url;
  // playbackRate shifts pitch at slow/fast; acceptable trade-off for mobile.
  audio.playbackRate = SPEED_RATE[speed];

  await new Promise<void>((resolve) => {
    let done = false;
    let timer: number | undefined;
    const finish = () => {
      if (done) return;
      done = true;
      if (timer !== undefined) window.clearTimeout(timer);
      audio.onended = null;
      audio.onerror = null;
      if (activeAudio === audio) activeAudio = null;
      URL.revokeObjectURL(url);
      resolve();
    };
    timer = window.setTimeout(finish, 30000);
    audio.onended = finish;
    audio.onerror = finish;
    audio.play().catch(finish);
  });
}

type PiperModule = typeof import('@mintplex-labs/piper-tts-web');

type PiperSession = Awaited<ReturnType<PiperModule['TtsSession']['create']>>;

let piperModule: PiperModule | null = null;
let cachedSession: { voiceId: string; session: PiperSession } | null = null;

async function configurePiper() {
  if (!piperModule) {
    piperModule = await import('@mintplex-labs/piper-tts-web');
    const ortModule = await import('onnxruntime-web/wasm');
    const ort = ortModule.default ?? ortModule;
    // Multi-threading needs crossOriginIsolated; keep the WASM backend simple.
    if (ort.env?.wasm) ort.env.wasm.numThreads = 1;
  }
  piperModule.TtsSession.WASM_LOCATIONS =
    WASM_PATHS as unknown as typeof piperModule.TtsSession.WASM_LOCATIONS;
  return piperModule;
}

async function getPiperSession(model: VoiceOption): Promise<PiperSession> {
  if (cachedSession?.voiceId === model.voiceId) return cachedSession.session;

  voicePath(model.voiceId, model.modelPath);
  const piper = await configurePiper();

  // The library reuses a private singleton session; clear it so switching
  // voices actually reloads the right model.
  (piper.TtsSession as unknown as { _instance: unknown })._instance = null;
  const session = await piper.TtsSession.create({
    voiceId: model.voiceId,
    wasmPaths:
      WASM_PATHS as unknown as Parameters<typeof piper.TtsSession.create>[0]['wasmPaths'],
  });
  cachedSession = { voiceId: model.voiceId, session };
  return session;
}

/** Warm up the model so the first Speak click is not doing all the loading. */
export async function preloadVoice(model: VoiceOption): Promise<void> {
  await getPiperSession(model);
}

async function speakWithPiper(
  text: string,
  model: VoiceOption,
  speed: SpeechSpeed,
  token: number,
): Promise<void> {
  const session = await getPiperSession(model);
  if (token !== playbackToken) return;
  const blob = await session.predict(text);
  if (token !== playbackToken) return;
  await playAudio(blob, speed, token);
}

/** Piper is the only speech engine. Returns a status for UI feedback. */
export async function speak(
  text: string,
  locale?: string,
  settings?: StoredSettings,
): Promise<SpeakResult> {
  stopSpeech();
  const token = playbackToken;
  const model = voiceFor(languageFromLocale(locale), settings?.selectedVoices);
  if (!model) return 'no-voice';

  // Unlock media playback synchronously inside the click gesture.
  primeAudio();
  let timedOut = false;
  const timer = window.setTimeout(() => {
    timedOut = true;
    stopSpeech();
  }, 30000);
  try {
    if (!(await isVoiceCached(model))) return 'no-model';
    await speakWithPiper(text, model, settings?.speechSpeed ?? 'normal', token);
    if (timedOut || token !== playbackToken) return 'failed';
    return 'piper';
  } catch (error) {
    console.warn('[speech] Piper failed:', error);
    return 'failed';
  } finally {
    window.clearTimeout(timer);
  }
}

/** OPFS always stores the bare filename, not PATH_MAP's relative path. */
function voiceFileName(model: VoiceOption): string {
  return model.modelPath.split('/').pop() ?? `${model.voiceId}.onnx`;
}

export async function isVoiceCached(model: VoiceOption): Promise<boolean> {
  // Register the path so the Piper runtime can find the file later, but do
  // NOT import the heavy Piper/ONNX modules just to answer this question.
  voicePath(model.voiceId, model.modelPath);
  if (typeof navigator === 'undefined' || !navigator.storage?.getDirectory) return false;
  try {
    const root = await navigator.storage.getDirectory();
    const dir = await root.getDirectoryHandle('piper');
    await dir.getFileHandle(voiceFileName(model));
    return true;
  } catch {
    return false;
  }
}

async function fetchBlobWithProgress(
  url: string,
  onProgress: (progress: DownloadProgress) => void,
  offset: number,
  totalSize: number,
): Promise<Blob> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Download failed: ${response.status}`);
  const reader = response.body?.getReader();
  const report = (received: number) =>
    onProgress({
      loaded: offset + received,
      total: totalSize,
      percent: totalSize > 0 ? Math.round(((offset + received) / totalSize) * 100) : 0,
    });

  if (!reader) {
    const blob = await response.blob();
    report(blob.size);
    return blob;
  }

  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    report(received);
  }
  return new Blob(chunks as BlobPart[]);
}

async function writeVoiceFile(fileName: string, blob: Blob): Promise<void> {
  const root = await navigator.storage.getDirectory();
  const dir = await root.getDirectoryHandle('piper', { create: true });
  const file = await dir.getFileHandle(fileName, { create: true });
  const writable = await file.createWritable();
  await writable.write(blob);
  await writable.close();
}

/** Download a voice pack into OPFS. No network is needed after this. */
export async function downloadVoice(
  model: VoiceOption,
  onProgress: (progress: DownloadProgress) => void,
): Promise<void> {
  // voicePath() returns PATH_MAP's relative path for built-in voices (e.g.
  // "fr/fr_FR/siwis/medium/..."), which must NOT be appended to repoUrl —
  // repoUrl already ends at that directory. Use the bare filename instead.
  voicePath(model.voiceId, model.modelPath);
  const fileName = voiceFileName(model);
  const modelUrl = `${model.repoUrl}/${fileName}`;
  const configUrl = `${modelUrl}.json`;

  const modelResponse = await fetch(modelUrl, { method: 'HEAD' });
  const configResponse = await fetch(configUrl, { method: 'HEAD' });
  const size =
    Number(modelResponse.headers.get('Content-Length') ?? 0) +
    Number(configResponse.headers.get('Content-Length') ?? 0);

  const modelBlob = await fetchBlobWithProgress(modelUrl, onProgress, 0, size);
  const configBlob = await fetchBlobWithProgress(
    configUrl,
    onProgress,
    modelBlob.size,
    size,
  );

  await writeVoiceFile(fileName, modelBlob);
  await writeVoiceFile(`${fileName}.json`, configBlob);
  onProgress({ loaded: size, total: size, percent: 100 });
}

export async function removeVoice(model: VoiceOption): Promise<void> {
  voicePath(model.voiceId, model.modelPath);
  const piper = await configurePiper();
  await piper.remove(model.voiceId);
}
