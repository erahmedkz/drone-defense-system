// src/components/layout/MobileNav.tsx
// Mobile slide-out navigation menu

import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard, ListChecks, BarChart3, RadioTower,
    AlertTriangle, SlidersHorizontal, User, X, Shield
} from 'lucide-react';
import { useI18n } from '../../hooks/useI18n';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';

interface MobileNavProps {
    isOpen: boolean;
    onClose: () => void;
}

const navItems = [
    { to: '/', icon: LayoutDashboard, key: 'nav.command_center' as const },
    { to: '/missions', icon: ListChecks, key: 'nav.missions' as const },
    { to: '/analytics', icon: BarChart3, key: 'nav.analytics' as const },
    { to: '/sensor-network', icon: RadioTower, key: 'nav.sensor_network' as const },
    { to: '/incidents', icon: AlertTriangle, key: 'nav.incidents' as const },
    { to: '/system-calibration', icon: SlidersHorizontal, key: 'nav.system_calibration' as const },
    { to: '/profile', icon: User, key: 'nav.profile' as const },
];

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
    const { t } = useI18n();
    const auth = useSelector((state: RootState) => state.auth);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm md:hidden"
                        onClick={onClose}
                    />

                    {/* Slide-out panel */}
                    <motion.div
                        initial={{ x: '-100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '-100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed left-0 top-0 z-[200] h-full w-72 shadow-2xl md:hidden"
                        style={{ backgroundColor: 'var(--sidebar-bg)', color: 'var(--sidebar-text)' }}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-border-default px-4 py-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan-400 bg-bg-tertiary shadow-[0_0_15px_rgba(0,255,255,0.5)]">
                                    <Shield className="h-5 w-5 text-cyan" />
                                </div>
                                <div>
                                    <div className="font-orbitron text-sm font-bold tracking-wider text-cyan-300">
                                        DDS
                                    </div>
                                    <div className="text-[10px] uppercase tracking-wider text-text-secondary">
                                        Menu
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="flex h-10 w-10 items-center justify-center rounded-lg text-text-secondary hover:bg-bg-tertiary hover:text-text-primary"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        {/* User info */}
                        <div className="border-b border-border-default p-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-green-500">
                                    <User className="h-6 w-6 text-white" />
                                </div>
                                <div>
                                    <div className="font-medium text-text-primary">
                                        {auth.user?.name || 'Operator'}
                                    </div>
                                    <div className="text-xs text-text-secondary">
                                        {auth.user?.email}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Navigation */}
                        <nav className="flex-1 space-y-1 p-4">
                            {navItems.map(({ to, icon: Icon, key }, index) => (
                                <motion.div
                                    key={to}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                >
                                    <NavLink
                                        to={to}
                                        onClick={onClose}
                                        className={({ isActive }) =>
                                            [
                                                'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all',
                                                isActive
                                                    ? 'bg-gradient-to-r from-cyan/20 to-green/20 border border-cyan/30 text-cyan shadow-[0_0_10px_rgba(0,255,65,0.2)]'
                                                    : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary',
                                            ].join(' ')
                                        }
                                    >
                                        <Icon className="h-5 w-5" />
                                        <span className="uppercase tracking-wider">{t(key)}</span>
                                    </NavLink>
                                </motion.div>
                            ))}
                        </nav>

                        {/* Footer */}
                        <div className="border-t border-border-default p-4">
                            <div className="text-center text-[10px] text-text-secondary">
                                Drone Defense System v2.1
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
