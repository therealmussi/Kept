import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '../../components/Button';
import { TextField } from '../../components/TextField';
import { GoogleIcon } from '../../components/icons';
import { useAuth } from '../../hooks/useAuth';
import { mapAuthError } from '../../lib/authErrors';

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { signInWithPassword, signInWithGoogle } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signInWithPassword(email, password);
      navigate('/', { replace: true });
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

  return (
    <AuthLayout>
      <div className="rounded-card border border-surface-border bg-surface p-6 shadow-soft">
        <h1 className="font-heading text-2xl font-semibold">{t('auth.signInTitle')}</h1>
        <p className="mt-1 text-sm text-text-secondary">{t('auth.signInSubtitle')}</p>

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
            autoComplete="current-password"
            required
          />
          <Button type="submit" loading={submitting} loadingLabel={t('auth.signingIn')}>
            {t('auth.signIn')}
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

        <div className="mt-6 flex flex-col gap-2 text-center text-sm">
          <Link to="/forgot-password" className="text-primary hover:text-primary-hover">
            {t('auth.forgotPassword')}
          </Link>
          <p className="text-text-secondary">
            {t('auth.noAccount')}{' '}
            <Link to="/signup" className="font-medium text-primary hover:text-primary-hover">
              {t('auth.signUpLink')}
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}
