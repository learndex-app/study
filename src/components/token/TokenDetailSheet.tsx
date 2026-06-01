import { Sheet } from '../ui/Sheet';
import { useApp } from '../../app/providers';
import { TokenDetailBody, type TokenDetailBodyProps } from './TokenPopover';

interface TokenDetailSheetProps extends TokenDetailBodyProps {
  open: boolean;
  onClose: () => void;
}

/** Mobile presentation: a bottom sheet. Hidden on desktop by the popover. */
export function TokenDetailSheet({
  open,
  onClose,
  ...bodyProps
}: TokenDetailSheetProps) {
  const { t } = useApp();
  return (
    <div className="md:hidden">
      <Sheet open={open} onClose={onClose} title={t('token.detail')}>
        <TokenDetailBody {...bodyProps} />
      </Sheet>
    </div>
  );
}
