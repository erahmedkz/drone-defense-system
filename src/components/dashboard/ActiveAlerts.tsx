// src/components/dashboard/ActiveAlerts.tsx

import type { AlertEntry } from '../../store/logSlice';
import { useDispatch } from 'react-redux';
import { dismissAlert } from '../../store/logSlice';
import { useNavigate } from 'react-router-dom';
import { getSocket } from '../../services/websocket';
import toast from 'react-hot-toast';
import { useI18n } from '../../hooks/useI18n';

interface ActiveAlertsProps {
  alerts: AlertEntry[];
}

export function ActiveAlerts({ alerts }: ActiveAlertsProps) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { t } = useI18n();

  const handleInvestigate = (alert: AlertEntry) => {
    const socket = getSocket();
    if (socket && socket.connected) {
      socket.emit('alert.update_status', { id: alert.id, status: 'investigated' });
      toast.success('Alert marked as investigated');
      if (alert.detectionId) {
        navigate('/missions', { state: { focusDetectionId: alert.detectionId } });
      } else {
        navigate('/missions');
      }
    } else {
      toast.error('WebSocket not connected');
    }
  };

  const handleDismiss = (alert: AlertEntry) => {
    const socket = getSocket();
    if (socket && socket.connected) {
      socket.emit('alert.update_status', { id: alert.id, status: 'dismissed' });
      toast.success('Alert dismissed');
      dispatch(dismissAlert(alert.id));
    } else {
      toast.error('WebSocket not connected');
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border-default px-4 py-2">
        <h2 className="font-orbitron text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">
          {t('center.active_alerts')}
        </h2>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto px-3 py-2 text-xs">
        {alerts.length === 0 && (
          <div className="mt-4 text-center font-rajdhani text-text-secondary">
            {t('center.no_alerts')}
          </div>
        )}
        {alerts.slice(0, 10).map((alert) => (
          <div
            key={alert.id}
            className={
              'rounded-md border px-3 py-2 font-rajdhani shadow-sm transition-transform hover:-translate-y-[1px] ' +
              severityClasses(alert.severity)
            }
          >
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2">
                <span>{severityIcon(alert.severity)}</span>
                <span className="font-semibold text-text-primary">{alert.title}</span>
              </div>
              <span className="text-[10px] text-text-secondary">
                {new Date(alert.timestamp).toLocaleTimeString()}
              </span>
            </div>
            <div className="text-[11px] text-text-secondary">{alert.details}</div>
            <div className="mt-2 flex justify-end gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => handleInvestigate(alert)}
                className="rounded border border-cyan-400 px-2 py-0.5 text-[10px] uppercase tracking-wide text-cyan-300 hover:bg-cyan-500/10"
              >
                Investigate
              </button>
              <button
                type="button"
                onClick={() => handleDismiss(alert)}
                className="rounded border border-border-danger px-2 py-0.5 text-[10px] uppercase tracking-wide text-border-danger hover:bg-red/10"
              >
                Dismiss
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function severityClasses(severity: AlertEntry['severity']) {
  switch (severity) {
    case 'critical':
      return 'border-l-4 border-red bg-red/10';
    case 'warning':
      return 'border-l-4 border-yellow bg-yellow/5';
    case 'info':
      return 'border-l-4 border-blue bg-blue/5';
    case 'system':
    default:
      return 'border-l-4 border-border-default bg-bg-tertiary/60';
  }
}

function severityIcon(severity: AlertEntry['severity']) {
  switch (severity) {
    case 'critical':
      return '🔴';
    case 'warning':
      return '⚠️';
    case 'info':
      return '🔵';
    case 'system':
    default:
      return '🛠️';
  }
}
