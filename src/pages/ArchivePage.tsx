import { useTranslation } from 'react-i18next';

import { EmptyState } from '../components/EmptyState';
import { ArchiveIcon } from '../components/icons';
import { useComingSoonToast } from '../hooks/useToast';

export function ArchivePage() {
  const { t } = useTranslation();
  const showComingSoon = useComingSoonToast();

  return (
    <section aria-labelledby="archive-title">
      <h1 id="archive-title" className="mb-4 font-heading text-2xl font-semibold">
        {t('archive.title')}
      </h1>
      <EmptyState
        illustration={<ArchiveIcon className="h-24 w-24 text-text-secondary" />}
        title={t('archive.emptyTitle')}
        description={t('archive.emptyBody')}
        actionLabel={t('archive.emptyAction')}
        onAction={showComingSoon}
      />
    </section>
  );
}
