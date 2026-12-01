import { useEffect } from 'react';
import 'vanilla-cookieconsent/dist/cookieconsent.css';
import './CookieConsent.theme.css';
import { translate, type MessageKey } from '../../i18n/translate';
import { SITE_LANGUAGES } from '../../app/site/routing';
import { analyticsEnabled } from '../../lib/analytics';

const NECESSARY = 'necessary';
const ANALYTICS = 'analytics';
const ANALYTICS_STORAGE = 'analytics_storage';

/** Reopen the modal so consent can be changed as easily as it was given. */
export async function openCookiePreferences(): Promise<void> {
  if (!analyticsEnabled()) return;
  const Consent = await import('vanilla-cookieconsent');
  Consent.showPreferences();
}

function consentText(lang: string, key: MessageKey): string {
  return translate(lang, key);
}

export function CookieConsent() {
  useEffect(() => {
    if (!analyticsEnabled()) return;
    let cancelled = false;

    (async () => {
      const Consent = await import('vanilla-cookieconsent');
      if (cancelled) return;

      const updateGtagConsent = () => {
        window.gtag?.('consent', 'update', {
          [ANALYTICS_STORAGE]: Consent.acceptedService(ANALYTICS_STORAGE, ANALYTICS)
            ? 'granted'
            : 'denied',
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
          functionality_storage: 'denied',
          personalization_storage: 'denied',
          security_storage: 'denied',
        });
      };

      const translations = Object.fromEntries(
        SITE_LANGUAGES.map((lang) => [
          lang,
          {
            consentModal: {
              title: consentText(lang, 'site.cookie.title'),
              description: consentText(lang, 'site.cookie.description'),
              acceptAllBtn: consentText(lang, 'site.cookie.acceptAll'),
              acceptNecessaryBtn: consentText(lang, 'site.cookie.rejectAll'),
              showPreferencesBtn: consentText(lang, 'site.cookie.preferences'),
            },
            preferencesModal: {
              title: consentText(lang, 'site.cookie.preferencesTitle'),
              acceptAllBtn: consentText(lang, 'site.cookie.acceptAll'),
              acceptNecessaryBtn: consentText(lang, 'site.cookie.rejectAll'),
              savePreferencesBtn: consentText(lang, 'site.cookie.save'),
              closeIconLabel: consentText(lang, 'site.cookie.close'),
              sections: [
                {
                  title: consentText(lang, 'site.cookie.necessaryTitle'),
                  description: consentText(lang, 'site.cookie.necessaryDesc'),
                  linkedCategory: NECESSARY,
                },
                {
                  title: consentText(lang, 'site.cookie.analyticsTitle'),
                  description: consentText(lang, 'site.cookie.analyticsDesc'),
                  linkedCategory: ANALYTICS,
                  cookieTable: {
                    headers: {
                      name: 'Name',
                      domain: 'Service',
                      description: 'Description',
                      expiration: 'Expiration',
                    },
                    body: [
                      {
                        name: '_ga',
                        domain: 'Google Analytics',
                        description: 'Performance analytics cookie.',
                        expiration: '13 months',
                      },
                      {
                        name: '_gid',
                        domain: 'Google Analytics',
                        description: 'Performance analytics cookie.',
                        expiration: '24 hours',
                      },
                    ],
                  },
                },
                {
                  title: consentText(lang, 'site.cookie.moreTitle'),
                  description: consentText(lang, 'site.cookie.moreDesc'),
                },
              ],
            },
          },
        ]),
      );

      Consent.run({
        onFirstConsent: updateGtagConsent,
        onConsent: updateGtagConsent,
        onChange: updateGtagConsent,
        guiOptions: {
          consentModal: {
            layout: 'box wide',
            position: 'bottom right',
            flipButtons: false,
            equalWeightButtons: true,
          },
          preferencesModal: {
            layout: 'bar wide',
            position: 'right',
            flipButtons: false,
            equalWeightButtons: true,
          },
        },
        categories: {
          [NECESSARY]: { enabled: true, readOnly: true },
          [ANALYTICS]: {
            enabled: true,
            autoClear: {
              cookies: [{ name: /^_ga/ }, { name: '_gid' }],
            },
            services: {
              [ANALYTICS_STORAGE]: {
                label: consentText('en', 'site.cookie.analyticsDesc'),
              },
            },
          },
        },
        language: { default: 'en', translations },
      });
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
