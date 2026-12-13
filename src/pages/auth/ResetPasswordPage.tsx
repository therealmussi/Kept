import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '../../components/Button';
import { TextField } from '../../components/TextField';
import { SpinnerIcon } from '../../components/icons';
import { useAuth } from '../../hooks/useAuth';
import { mapAuthError } from '../../lib/authErrors';

export function ResetPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { session, loading, updatePassword } = useAuth();

  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [updated, setUpdated] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await updatePassword(password);
      setUpdated(true);
    } catch (err) {
      setError(t(mapAuthError(err instanceof Error ? err.message : null)));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <AuthLayout>
        <div className="flex justify-center py-10">
          <SpinnerIcon className="h-8 w-8 text-primary" />
        </div>
      </AuthLayout>
    );
  }

  if (!session) {
    return (
      <AuthLayout>
        <div className="rounded-card border border-surface-border bg-surface p-6 text-center shadow-soft">
          <h1 className="font-heading text-2xl font-semibold">{t('auth.linkInvalidTitle')}</h1>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">{t('auth.linkInvalidBody')}</p>
          <Link
            to="/forgot-password"
            className="mt-6 inline-flex min-h-[44px] items-center text-sm font-medium text-primary hover:text-primary-hover"
          >
            {t('auth.requestNewLink')}
          </Link>
        </div>
      </AuthLayout>
    );
  }

  if (updated) {
    return (
      <AuthLayout>
        <div className="rounded-card border border-surface-border bg-surface p-6 text-center shadow-soft">
          <h1 className="font-heading text-2xl font-semibold">{t('auth.passwordUpdatedTitle')}</h1>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">{t('auth.passwordUpdatedBody')}</p>
          <Button type="button" className="mt-6 w-full" onClick={() => navigate('/', { replace: true })}>
            {t('nav.home')}
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="rounded-card border border-surface-border bg-surface p-6 shadow-soft">
        <h1 className="font-heading text-2xl font-semibold">{t('auth.newPasswordTitle')}</h1>

        {error && (
          <p role="alert" className="mt-4 rounded-button border border-danger/40 bg-danger/10 px-3 py-2.5 text-sm text-danger">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <TextField
            label={t('auth.newPasswordLabel')}
            type="password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            minLength={6}
            required
          />
          <Button type="submit" loading={submitting} loadingLabel={t('auth.updating')}>
            {t('auth.updatePassword')}
          </Button>
        </form>
      </div>
    </AuthLayout>
  );
}
