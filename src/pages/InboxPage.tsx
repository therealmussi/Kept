import { useTranslation } from 'react-i18next';

import { EmptyState } from '../components/EmptyState';
import { DocumentIllustration } from '../components/icons';
import { useComingSoonToast } from '../hooks/useToast';

export function InboxPage() {
  const { t } = useTranslation();
  const showComingSoon = useComingSoonToast();

  return (
    <section aria-labelledby="inbox-title">
      <h1 id="inbox-title" className="mb-4 font-heading text-2xl font-semibold">
        {t('inbox.title')}
      </h1>
      <EmptyState
        illustration={<DocumentIllustration className="h-full w-full" />}
        title={t('inbox.emptyTitle')}
        description={t('inbox.emptyBody')}
        actionLabel={t('inbox.emptyAction')}
        onAction={showComingSoon}
      />
    </section>
  );
}
