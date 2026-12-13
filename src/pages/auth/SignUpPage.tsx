import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '../../components/Button';
import { TextField } from '../../components/TextField';
import { GoogleIcon } from '../../components/icons';
import { useAuth } from '../../hooks/useAuth';
import { mapAuthError } from '../../lib/authErrors';

export function SignUpPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { signUp, signInWithGoogle } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { needsEmailConfirmation } = await signUp(email, password);
      if (needsEmailConfirmation) {
        setConfirmationSent(true);
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(t(mapAuthError(err instanceof Error ? err.message : null)));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(t(mapAuthError(err instanceof Error ? err.message : null)));
    }
  }

  if (confirmationSent) {
    return (
      <AuthLayout>
        <div className="rounded-card border border-surface-border bg-surface p-6 text-center shadow-soft">
          <h1 className="font-heading text-2xl font-semibold">{t('auth.checkEmailTitle')}</h1>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">{t('auth.checkEmailBody')}</p>
          <Link
            to="/login"
            className="mt-6 inline-flex min-h-[44px] items-center text-sm font-medium text-primary hover:text-primary-hover"
          >
            {t('auth.backToSignIn')}
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="rounded-card border border-surface-border bg-surface p-6 shadow-soft">
        <h1 className="font-heading text-2xl font-semibold">{t('auth.signUpTitle')}</h1>
        <p className="mt-1 text-sm text-text-secondary">{t('auth.signUpSubtitle')}</p>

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
          <TextField
            label={t('common.password')}
            type="password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            minLength={6}
            required
          />
          <Button type="submit" loading={submitting} loadingLabel={t('auth.signingUp')}>
            {t('auth.signUp')}
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-text-secondary">
          <span className="h-px flex-1 bg-surface-border" />
          or
          <span className="h-px flex-1 bg-surface-border" />
        </div>

        <Button type="button" variant="secondary" className="w-full" onClick={handleGoogle}>
          <GoogleIcon />
          {t('auth.continueWithGoogle')}
        </Button>

        <p className="mt-6 text-center text-sm text-text-secondary">
          {t('auth.haveAccount')}{' '}
          <Link to="/login" className="font-medium text-primary hover:text-primary-hover">
            {t('auth.signInLink')}
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
