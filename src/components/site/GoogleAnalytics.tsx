import { useEffect, useRef } from 'react';
import { getGa4Property, trackPageView } from '../../lib/analytics';

/** Loads gtag.js only when GA4_PROPERTY is set. Consent defaults are denied. */
export function GoogleAnalytics({ path }: { path: string }) {
  const id = getGa4Property();
  const initial = useRef(true);

  useEffect(() => {
    if (!id) return;
    if (initial.current) {
      initial.current = false;
      return;
    }
    trackPageView(path);
  }, [id, path]);

  if (!id) return null;

  const src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  // Consent Mode v2 defaults must be set before gtag.js loads.
  const defaults = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{'ad_storage':'denied','ad_user_data':'denied','ad_personalization':'denied','analytics_storage':'denied','functionality_storage':'denied','personalization_storage':'denied','security_storage':'denied'});`;
  const init = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(id)});`;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: defaults }} />
      <script async src={src} />
      <script dangerouslySetInnerHTML={{ __html: init }} />
    </>
  );
}
