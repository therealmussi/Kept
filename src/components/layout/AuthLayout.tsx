import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { KeptLogo } from '../KeptLogo';

export function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3">
          <KeptLogo size={72} />
          <p className="text-sm text-text-secondary">{t('app.tagline')}</p>
        </div>
        {children}
        <p className="mt-8 text-center text-xs text-text-secondary">
          <Link to="/login" className="font-medium text-primary hover:text-primary-hover">
            Kept
          </Link>{' '}
          · {t('app.taglineAlt')}
        </p>
      </div>
    </div>
  );
}
