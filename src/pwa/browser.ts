export type BrowserKind =
  | 'safari'
  | 'chrome'
  | 'chromeIOS'
  | 'firefox'
  | 'firefoxIOS'
  | 'opera'
  | 'operaIOS'
  | 'edge'
  | 'samsung'
  | 'other';

/** Mobile phones/tablets only — desktop Chrome also fires beforeinstallprompt. */
export function isMobileBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return (
    /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  );
}

/** Best-effort browser detection for install instructions. */
export function detectBrowser(): BrowserKind {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent;
  if (/OPiOS/i.test(ua)) return 'operaIOS';
  if (/OPR\/|Opera Mini|Opera\//i.test(ua)) return 'opera';
  if (/SamsungBrowser/.test(ua)) return 'samsung';
  if (/Edg\//.test(ua)) return 'edge';
  if (/FxiOS/i.test(ua)) return 'firefoxIOS';
  if (/Firefox/i.test(ua)) return 'firefox';
  if (/CriOS/.test(ua)) return 'chromeIOS';
  if (/Chrome|Chromium/.test(ua)) return 'chrome';
  if (/Safari/.test(ua)) return 'safari';
  return 'other';
}
