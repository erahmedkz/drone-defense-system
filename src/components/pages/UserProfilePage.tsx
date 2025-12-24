// src/components/pages/UserProfilePage.tsx
// Premium user profile page with modern design

import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  User, Shield, Settings, LogOut, Key, Globe, Palette,
  Bell, Clock, Activity, CheckCircle, AlertCircle, Camera
} from 'lucide-react';
import type { RootState } from '../../store';
import { logout } from '../../store/authSlice';
import { updateSystemSettings } from '../../store/settingsSlice';
import { useI18n } from '../../hooks/useI18n';
import { changePassword } from '../../services/authService';
import toast from 'react-hot-toast';

export function UserProfilePage() {
  const dispatch = useDispatch();
  const auth = useSelector((state: RootState) => state.auth);
  const system = useSelector((state: RootState) => state.settings.system);
  const { t } = useI18n();

  // Profile photo state - load from localStorage
  const [profilePhoto, setProfilePhoto] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('dds_profile_photo');
    }
    return null;
  });

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('File size must be less than 2MB');
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setProfilePhoto(base64);
      localStorage.setItem('dds_profile_photo', base64);
      toast.success('Profile photo updated!');
    };
    reader.onerror = () => {
      toast.error('Failed to read file');
    };
    reader.readAsDataURL(file);
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    dispatch(updateSystemSettings({ language: e.target.value as typeof system.language }));
  };

  const handleThemeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    dispatch(updateSystemSettings({ theme: e.target.value as typeof system.theme }));
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setIsChangingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      toast.success('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to change password';
      toast.error(message);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'from-purple-500 to-pink-500';
      case 'operator': return 'from-cyan-500 to-blue-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  return (
    <div className="min-h-full bg-bg-primary px-4 py-6 text-text-primary md:px-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1
          className="font-orbitron text-2xl font-bold tracking-wider md:text-3xl"
          style={{
            background: 'linear-gradient(to right, #22d3ee, #4ade80)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          {t('profile.title')}
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          {t('profile.subtitle')}
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Card - Left Column */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-1"
        >
          <div className="overflow-hidden rounded-2xl border border-border-default bg-gradient-to-br from-bg-secondary to-bg-tertiary shadow-xl">
            {/* Profile Header with Gradient */}
            <div className={`relative h-24 bg-gradient-to-r ${getRoleColor(auth.user?.role || 'operator')}`}>
              <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
                <div className="relative">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-bg-secondary bg-gradient-to-br from-bg-tertiary to-bg-primary shadow-lg overflow-hidden">
                    {profilePhoto ? (
                      <img
                        src={profilePhoto}
                        alt="Profile"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User className="h-10 w-10 text-text-accent" />
                    )}
                  </div>
                  <label className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-bg-secondary border border-border-active text-text-secondary hover:text-text-accent transition-colors">
                    <Camera className="h-4 w-4" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoUpload}
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Profile Info */}
            <div className="px-6 pb-6 pt-16 text-center">
              <h2 className="text-xl font-bold text-text-primary">
                {auth.user?.name || 'Operator'}
              </h2>
              <p className="text-sm text-text-secondary">{auth.user?.email}</p>

              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500/20 to-green-500/20 px-4 py-1.5 border border-cyan-500/30">
                <Shield className="h-4 w-4 text-cyan-400" />
                <span className="text-sm font-medium capitalize text-cyan-400">
                  {auth.user?.role || 'operator'}
                </span>
              </div>

              {/* Stats */}
              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-border-default pt-6">
                <div className="text-center">
                  <Activity className="mx-auto h-5 w-5 text-green mb-1" />
                  <div className="text-lg font-bold text-text-primary">24/7</div>
                  <div className="text-xs text-text-secondary">{t('common.active')}</div>
                </div>
                <div className="text-center">
                  <Clock className="mx-auto h-5 w-5 text-cyan mb-1" />
                  <div className="text-lg font-bold text-text-primary">48h</div>
                  <div className="text-xs text-text-secondary">Session</div>
                </div>
                <div className="text-center">
                  <CheckCircle className="mx-auto h-5 w-5 text-purple-400 mb-1" />
                  <div className="text-lg font-bold text-text-primary">Pro</div>
                  <div className="text-xs text-text-secondary">Access</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-4 rounded-xl border border-border-default bg-bg-secondary p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-text-primary">
              <Settings className="h-4 w-4 text-text-accent" />
              {t('common.actions')}
            </h3>
            <div className="space-y-2">
              <button className="flex w-full items-center gap-3 rounded-lg bg-bg-tertiary px-4 py-3 text-left text-sm text-text-secondary hover:bg-bg-primary hover:text-text-primary transition-colors">
                <Bell className="h-4 w-4" />
                Notification Preferences
              </button>
              <button className="flex w-full items-center gap-3 rounded-lg bg-bg-tertiary px-4 py-3 text-left text-sm text-text-secondary hover:bg-bg-primary hover:text-text-primary transition-colors">
                <Shield className="h-4 w-4" />
                Two-Factor Authentication
              </button>
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg bg-red-500/10 px-4 py-3 text-left text-sm text-red-400 hover:bg-red-500/20 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                {t('profile.logout')}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Settings Cards - Right Column */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6 lg:col-span-2"
        >
          {/* Preferences */}
          <div className="rounded-xl border border-border-default bg-bg-secondary p-6">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
                <Globe className="h-5 w-5 text-cyan" />
              </div>
              <div>
                <h3 className="font-bold text-text-primary">{t('profile.preferences')}</h3>
                <p className="text-xs text-text-secondary">Customize your interface</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-secondary">
                  {t('settings.language')}
                </label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
                  <select
                    className="w-full appearance-none rounded-lg border border-border-default bg-bg-tertiary py-3 pl-10 pr-4 text-sm text-text-primary focus:border-cyan focus:outline-none focus:ring-1 focus:ring-cyan"
                    value={system.language}
                    onChange={handleLanguageChange}
                  >
                    <option value="en">English</option>
                    <option value="ru">Русский</option>
                    <option value="kk">Қазақша</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-secondary">
                  {t('settings.theme')}
                </label>
                <div className="relative">
                  <Palette className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
                  <select
                    className="w-full appearance-none rounded-lg border border-border-default bg-bg-tertiary py-3 pl-10 pr-4 text-sm text-text-primary focus:border-cyan focus:outline-none focus:ring-1 focus:ring-cyan"
                    value={system.theme}
                    onChange={handleThemeChange}
                  >
                    <option value="dark">Dark Mode</option>
                    <option value="light">Light Mode</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="rounded-xl border border-border-default bg-bg-secondary p-6">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20">
                <Key className="h-5 w-5 text-purple-400" />
              </div>
              <div>
                <h3 className="font-bold text-text-primary">Security</h3>
                <p className="text-xs text-text-secondary">Manage your password and security settings</p>
              </div>
            </div>

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-secondary">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full rounded-lg border border-border-default bg-bg-tertiary px-4 py-3 text-sm text-text-primary placeholder-text-secondary/50 focus:border-purple-400 focus:outline-none focus:ring-1 focus:ring-purple-400"
                    placeholder="••••••••"
                    required
                  />
                </div>
                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-secondary">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={8}
                    className="w-full rounded-lg border border-border-default bg-bg-tertiary px-4 py-3 text-sm text-text-primary placeholder-text-secondary/50 focus:border-purple-400 focus:outline-none focus:ring-1 focus:ring-purple-400"
                    placeholder="••••••••"
                    required
                  />
                </div>
                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-secondary">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    minLength={8}
                    className="w-full rounded-lg border border-border-default bg-bg-tertiary px-4 py-3 text-sm text-text-primary placeholder-text-secondary/50 focus:border-purple-400 focus:outline-none focus:ring-1 focus:ring-purple-400"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2 text-xs text-text-secondary">
                  <AlertCircle className="h-4 w-4" />
                  Password must be at least 8 characters
                </div>
                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg hover:shadow-purple-500/25 disabled:opacity-50 transition-all"
                >
                  {isChangingPassword ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Key className="h-4 w-4" />
                      Update Password
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Session Info */}
          <div className="rounded-xl border border-green/20 bg-gradient-to-r from-green/5 to-cyan/5 p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green/20">
                  <CheckCircle className="h-6 w-6 text-green" />
                </div>
                <div>
                  <h3 className="font-bold text-text-primary">Session Active</h3>
                  <p className="text-sm text-text-secondary">
                    Logged in as <span className="text-text-accent">{auth.user?.email}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 rounded-lg border border-red-500/50 bg-red-500/10 px-6 py-2.5 text-sm font-bold text-red-400 hover:bg-red-500/20 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
