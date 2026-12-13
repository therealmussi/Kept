import { useTranslation } from 'react-i18next';

import { EmptyState } from '../components/EmptyState';
import { DocumentIllustration } from '../components/icons';
import { useComingSoonToast } from '../hooks/useToast';

export function HomePage() {
  const { t } = useTranslation();
  const showComingSoon = useComingSoonToast();

  return (
    <section aria-labelledby="home-title">
      <h1 id="home-title" className="sr-only">
        {t('home.title')}
      </h1>
      <EmptyState
        illustration={<DocumentIllustration className="h-full w-full" />}
        title={t('home.emptyTitle')}
        description={t('home.emptyBody')}
        actionLabel={t('home.emptyAction')}
        onAction={showComingSoon}
      />
    </section>
  );
}
