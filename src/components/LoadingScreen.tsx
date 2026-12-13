import { useTranslation } from 'react-i18next';

import { SpinnerIcon } from './icons';

export function LoadingScreen() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-background text-text-secondary">
      <SpinnerIcon className="h-8 w-8 text-primary" />
      <p className="text-sm">{t('common.loading')}</p>
    </div>
  );
}
