import { useTranslation } from 'react-i18next';

import { AskIcon } from '../components/icons';

export function AskKeptPage() {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="ask-title">
      <div className="mb-4 flex items-center gap-3">
        <h1 id="ask-title" className="font-heading text-2xl font-semibold">
          {t('ask.title')}
        </h1>
        <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
          {t('ask.comingSoonBadge')}
        </span>
      </div>
      <div className="flex flex-col items-center gap-4 rounded-card border border-surface-border bg-surface px-6 py-12 text-center">
        <AskIcon className="h-16 w-16 text-primary" />
        <h2 className="font-heading text-lg font-semibold text-text-primary">{t('ask.emptyTitle')}</h2>
        <p className="max-w-sm text-sm leading-relaxed text-text-secondary">{t('ask.emptyBody')}</p>
      </div>
    </section>
  );
}
