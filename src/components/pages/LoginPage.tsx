// src/components/pages/LoginPage.tsx

import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginSuccess } from '../../store/authSlice';
import { useI18n } from '../../hooks/useI18n';
import { login as apiLogin, register as apiRegister } from '../../services/authService';
import toast from 'react-hot-toast';

export function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useI18n();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (isRegisterMode) {
        // Registration flow
        const result = await apiRegister({ email, password, name: name || undefined });
        dispatch(loginSuccess({ user: result.user, token: result.token }));
        toast.success('Registration successful! Welcome to DDS.');
      } else {
        // Login flow
        const result = await apiLogin({ email, password });
        dispatch(loginSuccess({ user: result.user, token: result.token }));
        toast.success('Login successful!');
      }
      navigate('/', { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Authentication failed';
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-primary text-text-primary">
      <div className="w-full max-w-md rounded-md border border-border-default bg-bg-secondary p-6 shadow-[0_0_30px_rgba(0,255,65,0.25)]">
        <div className="mb-4 text-center">
          <div className="mb-1 font-orbitron text-lg font-bold tracking-[0.2em] text-cyan-300">
            {isRegisterMode ? t('register.title') || 'REGISTER' : t('login.title')}
          </div>
          <div className="text-[11px] font-rajdhani uppercase tracking-[0.2em] text-text-secondary">
            {isRegisterMode
              ? t('register.subtitle') || 'Create new operator account'
              : t('login.subtitle')}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-rajdhani">
          {isRegisterMode && (
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-[0.18em] text-text-secondary">
                {t('register.name_label') || 'OPERATOR NAME'}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Optional"
                className="w-full rounded border border-border-default bg-bg-primary px-3 py-2 text-xs text-text-primary outline-none focus:border-border-active"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-[0.18em] text-text-secondary">
              {t('login.email_label')}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full rounded border border-border-default bg-bg-primary px-3 py-2 text-xs text-text-primary outline-none focus:border-border-active"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-[0.18em] text-text-secondary">
              {t('login.password_label')}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete={isRegisterMode ? 'new-password' : 'current-password'}
              minLength={isRegisterMode ? 8 : undefined}
              className="w-full rounded border border-border-default bg-bg-primary px-3 py-2 text-xs text-text-primary outline-none focus:border-border-active"
            />
            {isRegisterMode && (
              <p className="mt-1 text-[10px] text-text-secondary">
                Minimum 8 characters required
              </p>
            )}
          </div>

          {error && (
            <div className="rounded border border-border-danger bg-border-danger/10 px-3 py-2 text-[11px] text-text-danger">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 w-full rounded bg-green px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-bg-primary shadow-[0_0_20px_rgba(0,255,65,0.5)] hover:bg-[#00d436] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin">⟳</span>
                {isRegisterMode ? 'REGISTERING...' : 'AUTHENTICATING...'}
              </span>
            ) : isRegisterMode ? (
              t('register.button') || 'CREATE ACCOUNT'
            ) : (
              t('login.button')
            )}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => {
              setIsRegisterMode(!isRegisterMode);
              setError(null);
            }}
            className="text-[11px] text-cyan-300 hover:text-cyan-200 hover:underline"
          >
            {isRegisterMode
              ? 'Already have an account? Login'
              : "Don't have an account? Register"}
          </button>
        </div>
      </div>
    </div>
  );
}
