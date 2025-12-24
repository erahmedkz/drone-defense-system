// src/components/layout/SidebarNav.tsx

import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ListChecks, BarChart3, RadioTower, AlertTriangle, SlidersHorizontal, User } from 'lucide-react';
import { useI18n } from '../../hooks/useI18n';

const navItems = [
  { to: '/', icon: LayoutDashboard, key: 'nav.command_center' as const },
  { to: '/missions', icon: ListChecks, key: 'nav.missions' as const },
  { to: '/analytics', icon: BarChart3, key: 'nav.analytics' as const },
  { to: '/sensor-network', icon: RadioTower, key: 'nav.sensor_network' as const },
  { to: '/incidents', icon: AlertTriangle, key: 'nav.incidents' as const },
  { to: '/system-calibration', icon: SlidersHorizontal, key: 'nav.system_calibration' as const },
  { to: '/profile', icon: User, key: 'nav.profile' as const },
];

export function SidebarNav() {
  const { t } = useI18n();

  return (
    <aside className="sidebar-nav hidden w-40 border-r border-border-default pt-3 text-xs font-rajdhani md:flex md:flex-col" style={{ background: 'var(--sidebar-bg, var(--bg-secondary))', color: 'var(--sidebar-text, inherit)' }}>
      <nav className="flex-1 space-y-1 px-2">
        {navItems.map(({ to, icon: Icon, key }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              [
                'flex items-center gap-2 rounded px-2 py-1.5 transition-colors',
                isActive ? 'bg-bg-tertiary text-cyan-300' : 'text-text-secondary hover:bg-bg-tertiary/60 hover:text-text-primary',
              ].join(' ')
            }
          >
            <Icon className="h-4 w-4" />
            <span className="truncate uppercase tracking-[0.15em]">{t(key)}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
