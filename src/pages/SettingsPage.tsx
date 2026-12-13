import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Button } from '../components/Button';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '../i18n';

export function SettingsPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, profile, signOut, persistLocale } = useAuth();
  const { showToast } = useToast();
  const [signingOut, setSigningOut] = useState(false);

  const activeLanguage = (i18n.resolvedLanguage ?? 'en').split('-')[0] as SupportedLanguage;

  async function handleLanguageChange(language: SupportedLanguage) {
    await i18n.changeLanguage(language);
    persistLocale(language);
    showToast(t('settings.languageSaved'), 'success');
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      navigate('/login', { replace: true });
    } finally {
      setSigningOut(false);
    }
  }

  const planLabel =
    profile?.plan === 'family'
      ? t('settings.planFamily')
      : profile?.plan === 'pro'
        ? t('settings.planPro')
        : t('settings.planFree');

  return (
    <section aria-labelledby="settings-title" className="flex flex-col gap-6">
      <h1 id="settings-title" className="font-heading text-2xl font-semibold">
        {t('settings.title')}
      </h1>

      <div className="rounded-card border border-surface-border bg-surface p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-secondary">
          {t('settings.language')}
        </h2>
        <div className="flex gap-2" role="group" aria-label={t('settings.language')}>
          {SUPPORTED_LANGUAGES.map(({ code, label }) => (
            <button
              key={code}
              type="button"
              onClick={() => handleLanguageChange(code)}
              aria-pressed={activeLanguage === code}
              className={`min-h-[44px] flex-1 rounded-button border px-4 py-2.5 text-sm font-semibold transition-colors ${
                activeLanguage === code
                  ? 'border-primary bg-primary/15 text-primary'
                  : 'border-surface-border bg-elevated text-text-secondary hover:text-text-primary'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-card border border-surface-border bg-surface p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-secondary">
          {t('settings.account')}
        </h2>
        <dl className="flex flex-col gap-2 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-text-secondary">{t('common.email')}</dt>
            <dd className="truncate font-medium text-text-primary">{user?.email}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-text-secondary">{t('settings.plan')}</dt>
            <dd className="rounded-full border border-primary/40 bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary">
              {planLabel}
            </dd>
          </div>
        </dl>
        <Button
          type="button"
          variant="secondary"
          className="mt-4 w-full"
          loading={signingOut}
          onClick={handleSignOut}
        >
          {t('settings.signOut')}
        </Button>
      </div>

      <div className="rounded-card border border-danger/30 bg-surface p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-danger">
          {t('settings.dangerZone')}
        </h2>
        <p className="text-sm leading-relaxed text-text-secondary">{t('settings.deleteAccountBody')}</p>
        <Button
          type="button"
          variant="secondary"
          className="mt-4 w-full border-danger/40 text-danger hover:bg-danger/10"
          onClick={() => showToast(t('settings.deleteAccountComingSoon'))}
        >
          {t('settings.deleteAccount')}
        </Button>
      </div>
    </section>
  );
}
