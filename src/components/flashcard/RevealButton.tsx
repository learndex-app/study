import { Eye } from 'lucide-react';
import { useApp } from '../../app/providers';
import { Button } from '../ui/Button';

interface RevealButtonProps {
  onClick: () => void;
}

export function RevealButton({ onClick }: RevealButtonProps) {
  const { t } = useApp();

  return (
    <div className="flex flex-col items-center gap-2">
      <Button variant="primary" size="lg" onClick={onClick} className="w-full sm:w-auto">
        <Eye size={18} />
        {t('study.reveal')}
      </Button>
      <span className="text-xs text-slate-400 dark:text-slate-500">
        {t('study.spaceHint')}
      </span>
    </div>
  );
}
