// src/components/layout/Header.tsx
// Responsive header with mobile menu

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wifi, UserCircle2, Menu } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { useI18n } from '../../hooks/useI18n';
import { MobileNav } from './MobileNav';

interface HeaderProps {
  connectionStatus: 'online' | 'offline';
}

function formatTime(date: Date) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yy = String(date.getFullYear()).slice(-2);
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${dd}/${mm}/${yy} ${hh}:${min}:${ss}`;
}

export function Header({ connectionStatus }: HeaderProps) {
  const [now, setNow] = useState(new Date());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const auth = useSelector((state: RootState) => state.auth);
  const { t } = useI18n();
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const isOnline = connectionStatus === 'online';

  return (
    <>
      <header className="flex h-[60px] items-center justify-between border-b-2 px-4 shadow-md md:h-[70px] md:px-6" style={{ background: 'var(--header-bg)', borderColor: 'var(--header-border)' }}>
        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-text-secondary hover:bg-bg-secondary hover:text-text-primary md:hidden"
        >
          <Menu className="h-6 w-6" />
        </button>

        {/* Logo */}
        <div className="flex items-center gap-2 md:gap-3">
          <div className="hidden h-9 w-9 items-center justify-center rounded-full border border-cyan-400 bg-bg-secondary shadow-[0_0_15px_rgba(0,255,255,0.5)] sm:flex">
            <div className="h-5 w-5 rounded-full border border-cyan-300 border-dashed" />
          </div>
          <div>
            <div className="font-orbitron text-xs font-bold tracking-[0.15em] text-cyan-300 sm:text-sm sm:tracking-[0.2em]">
              {t('header.product_name')}
            </div>
            <div className="hidden font-rajdhani text-[10px] uppercase tracking-[0.2em] text-text-secondary sm:block sm:text-[11px] sm:tracking-[0.25em]">
              {t('header.tagline')}
            </div>
          </div>
        </div>

        {/* Status + time + user */}
        <div className="flex items-center gap-2 text-[13px] font-rajdhani sm:gap-4 md:gap-5">
          {/* Connection status */}
          <div className="flex items-center gap-1 rounded-full border border-border-default bg-bg-secondary/70 px-2 py-1 sm:gap-2 sm:px-3">
            <Wifi
              className={
                'h-4 w-4 ' + (isOnline ? 'text-green animate-pulse' : 'text-border-danger')
              }
            />
            <span className="hidden text-xs font-semibold uppercase tracking-wide text-text-secondary lg:inline">
              {t('header.system_label')}
            </span>
            <span
              className={
                'rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase sm:px-2 sm:text-xs ' +
                (isOnline
                  ? 'bg-green text-bg-primary shadow-[0_0_10px_rgba(0,255,65,0.8)]'
                  : 'bg-red text-white shadow-[0_0_10px_rgba(255,71,87,0.8)]')
              }
            >
              {isOnline ? t('header.online') : t('header.offline')}
            </span>
          </div>

          {/* Time - hidden on mobile */}
          <div className="hidden rounded-md border border-border-default bg-bg-secondary/70 px-3 py-1 font-mono text-xs text-text-secondary sm:block">
            {formatTime(now)}
          </div>

          {/* User profile */}
          <button
            type="button"
            onClick={() => navigate('/profile')}
            aria-label="Open profile"
            className="flex items-center gap-1 rounded-full border border-border-default bg-bg-secondary/70 p-1.5 transition-transform duration-200 ease-out hover:-translate-y-[1px] hover:shadow-[0_0_12px_rgba(0,255,255,0.35)] sm:gap-2 sm:px-3 sm:py-1"
          >
            <UserCircle2 className="h-5 w-5 text-cyan-300" />
            <div className="hidden flex-col leading-tight sm:flex">
              <span className="text-xs font-semibold text-text-primary">
                {auth.user?.name || auth.user?.email || t('header.operator_role')}
              </span>
              <span className="text-[10px] uppercase tracking-wide text-text-secondary">
                {t('header.console_name')}
              </span>
            </div>
          </button>
        </div>
      </header>

      {/* Mobile Navigation */}
      <MobileNav isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </>
  );
}

export default Header;
