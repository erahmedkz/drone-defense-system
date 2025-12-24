// src/services/systemDiagnostics.ts

import type { Store } from '@reduxjs/toolkit';
import { addLog, addAlert } from '../store/logSlice';

let initialized = false;

export function initSystemDiagnostics(store: Store) {
  if (initialized) return;
  initialized = true;

  if (typeof window === 'undefined') return;

  // Frontend error monitoring
  window.addEventListener('error', (event) => {
    const message = event.message ?? 'Unknown runtime error';
    const log = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      type: 'ERROR' as const,
      message: `UI error: ${message}`,
    };
    store.dispatch(addLog(log));
    store.dispatch(
      addAlert({
        id: log.id,
        timestamp: log.timestamp,
        severity: 'system',
        title: 'Frontend error captured',
        details: message,
      }),
    );
  });

  window.addEventListener('unhandledrejection', (event) => {
    const message = String(event.reason ?? 'Unhandled promise rejection');
    const log = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      type: 'ERROR' as const,
      message: `Unhandled rejection: ${message}`,
    };
    store.dispatch(addLog(log));
  });

  // Backend health check
  const base =
    (import.meta as any).env.VITE_API_URL ||
    (import.meta as any).env.VITE_WS_URL ||
    'http://localhost:4000';

  const checkHealth = async () => {
    try {
      const res = await fetch(`${base}/health`);
      if (!res.ok) {
        throw new Error(`Health check failed with status ${res.status}`);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const log = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        type: 'WARNING' as const,
        message: `Backend health check issue: ${message}`,
      };
      store.dispatch(addLog(log));
      store.dispatch(
        addAlert({
          id: log.id,
          timestamp: log.timestamp,
          severity: 'system',
          title: 'Backend health degraded',
          details: message,
        }),
      );
    }
  };

  // Run periodically
  void checkHealth();
  setInterval(checkHealth, 30000);
}
