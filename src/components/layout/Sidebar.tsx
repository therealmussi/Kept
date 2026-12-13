import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { KeptLogo } from '../KeptLogo';
import { ArchiveIcon, AskIcon, HomeIcon, InboxIcon, SettingsIcon } from '../icons';

const NAV_ITEMS = [
  { to: '/', labelKey: 'nav.home', Icon: HomeIcon, end: true },
  { to: '/inbox', labelKey: 'nav.inbox', Icon: InboxIcon, end: false },
  { to: '/archive', labelKey: 'nav.archive', Icon: ArchiveIcon, end: false },
  { to: '/ask', labelKey: 'nav.ask', Icon: AskIcon, end: false },
  { to: '/settings', labelKey: 'nav.settings', Icon: SettingsIcon, end: false },
] as const;

export function Sidebar() {
  const { t } = useTranslation();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-surface-border bg-surface/60 px-4 py-6 md:flex">
      <div className="px-2 pb-8">
        <KeptLogo variant="full" size={44} />
      </div>
      <nav className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map(({ to, labelKey, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-h-[44px] items-center gap-3 rounded-button px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-elevated text-text-primary'
                  : 'text-text-secondary hover:bg-elevated/60 hover:text-text-primary'
              }`
            }
          >
            <Icon className="h-5 w-5" />
            {t(labelKey)}
          </NavLink>
        ))}
      </nav>
      <p className="px-3 text-xs text-text-secondary">{t('app.tagline')}</p>
    </aside>
  );
}

export { NAV_ITEMS };
