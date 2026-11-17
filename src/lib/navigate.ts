import type { MouseEvent } from 'react';

/** Keep real hrefs for crawlers, but navigate in-app on ordinary clicks. */
export function followHref(
  event: MouseEvent<HTMLAnchorElement>,
  href: string,
  onNavigate: (path: string) => void,
  disabled = false,
): void {
  event.preventDefault();
  if (
    disabled ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  ) {
    return;
  }
  onNavigate(href);
}
