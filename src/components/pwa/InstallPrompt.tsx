import { useState } from 'react';
import { Check, Download, MoreVertical, Share, Share2, X } from 'lucide-react';
import { useApp } from '../../app/providers';
import type { MessageKey } from '../../i18n/translate';
import { useInstallPrompt } from '../../pwa/useInstallPrompt';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

const DISMISS_KEY = 'language-learning:install-dismissed';

// Firefox with strict tracking protection / private mode can throw on access.
function readDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

function writeDismissed(): void {
  try {
    localStorage.setItem(DISMISS_KEY, '1');
  } catch {
    // Dismissing still works for this session.
  }
}

export function InstallPrompt() {
  const { t } = useApp();
  const { canInstall, isMobile, standalone, browser, install } = useInstallPrompt();
  const [dismissed, setDismissed] = useState(readDismissed);
  const [showGuide, setShowGuide] = useState(false);

  if (!isMobile || standalone || dismissed) return null;

  const dismiss = () => {
    writeDismissed();
    setDismissed(true);
  };

  const stepOne = t(`pwa.guide.${browser}` as MessageKey);
  const iOSLike =
    browser === 'safari' ||
    browser === 'chromeIOS' ||
    browser === 'firefoxIOS' ||
    browser === 'operaIOS';
  const StepIcon = iOSLike ? Share : browser === 'other' ? Share2 : MoreVertical;

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-4">
        <Card className="mx-auto flex max-w-md items-center gap-3 p-3 shadow-lg">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900">
            <Download size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t('pwa.installTitle')}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('pwa.installBody')}
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => (canInstall ? void install() : setShowGuide(true))}
          >
            {canInstall ? t('pwa.install') : t('pwa.how')}
          </Button>
          <button
            type="button"
            onClick={dismiss}
            aria-label={t('pwa.dismiss')}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={16} />
          </button>
        </Card>
      </div>

      {showGuide && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
          <Card className="w-full max-w-sm p-6">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {t('pwa.guideTitle')}
              </h2>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={t('common.close')}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>
            <ol className="mt-4 space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <li className="flex items-start gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-900 text-xs font-bold text-white dark:bg-slate-100 dark:text-slate-900">
                  1
                </span>
                <span className="flex items-start gap-1.5">
                  {stepOne} <StepIcon size={15} className="mt-0.5 shrink-0" />
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-900 text-xs font-bold text-white dark:bg-slate-100 dark:text-slate-900">
                  2
                </span>
                <span className="flex items-start gap-1.5">
                  {t('pwa.guideConfirm')} <Check size={15} className="mt-0.5 shrink-0" />
                </span>
              </li>
            </ol>
            <Button
              variant="primary"
              className="mt-6 w-full"
              onClick={() => setShowGuide(false)}
            >
              {t('pwa.gotIt')}
            </Button>
          </Card>
        </div>
      )}
    </>
  );
}
