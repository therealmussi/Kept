import { useTranslation } from 'react-i18next';

import { KeptLogo } from '../KeptLogo';
import { PlusIcon } from '../icons';
import { useComingSoonToast } from '../../hooks/useToast';

export function TopBar() {
  const { t } = useTranslation();
  const showComingSoon = useComingSoonToast();

  return (
    <header className="sticky top-0 z-20 border-b border-surface-border bg-background/80 pt-safe-top backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between px-4">
        <KeptLogo variant="full" size={36} />
        <button
          type="button"
          onClick={showComingSoon}
          className="flex min-h-[44px] items-center gap-2 rounded-button bg-primary px-4 py-2.5 text-sm font-semibold text-background shadow-button transition-colors hover:bg-primary-hover"
        >
          <PlusIcon className="h-5 w-5" />
          <span>{t('common.addDocument')}</span>
        </button>
      </div>
    </header>
  );
}
