declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** GA4 measurement ID from env. Empty means analytics is fully disabled. */
export function getGa4Property(): string {
  const raw =
    (import.meta.env.GA4_PROPERTY as string | undefined) ??
    (import.meta.env.VITE_GA4_PROPERTY as string | undefined) ??
    '';
  return raw.trim();
}

export function analyticsEnabled(): boolean {
  return getGa4Property().length > 0;
}

export function trackPageView(path: string): void {
  if (!analyticsEnabled()) return;
  window.gtag?.('event', 'page_view', { page_path: path });
}
