import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { NAV_ITEMS } from './Sidebar';

export function BottomNav() {
  const { t } = useTranslation();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-surface-border bg-surface/95 backdrop-blur md:hidden"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-2 pb-safe-nav pt-1.5">
        {NAV_ITEMS.map(({ to, labelKey, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-h-[52px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-button px-2 text-[11px] font-medium transition-colors ${
                isActive ? 'text-primary' : 'text-text-secondary'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`h-6 w-6 ${isActive ? 'text-primary' : ''}`} />
                <span className={isActive ? 'text-primary' : 'text-text-secondary'}>{t(labelKey)}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
