import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '../../components/Button';
import { TextField } from '../../components/TextField';
import { useAuth } from '../../hooks/useAuth';
import { mapAuthError } from '../../lib/authErrors';

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err) {
      setError(t(mapAuthError(err instanceof Error ? err.message : null)));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="rounded-card border border-surface-border bg-surface p-6 shadow-soft">
        {sent ? (
          <>
            <h1 className="font-heading text-2xl font-semibold">{t('auth.resetSentTitle')}</h1>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">{t('auth.resetSentBody')}</p>
          </>
        ) : (
          <>
            <h1 className="font-heading text-2xl font-semibold">{t('auth.resetTitle')}</h1>
            <p className="mt-1 text-sm text-text-secondary">{t('auth.resetSubtitle')}</p>

            {error && (
              <p role="alert" className="mt-4 rounded-button border border-danger/40 bg-danger/10 px-3 py-2.5 text-sm text-danger">
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
              <TextField
                label={t('common.email')}
                type="email"
                value={email}
                onChange={setEmail}
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
              <Button type="submit" loading={submitting} loadingLabel={t('auth.sending')}>
                {t('auth.sendResetLink')}
              </Button>
            </form>
          </>
        )}

        <p className="mt-6 text-center text-sm">
          <Link to="/login" className="font-medium text-primary hover:text-primary-hover">
            {t('auth.backToSignIn')}
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
