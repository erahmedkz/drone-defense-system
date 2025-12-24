// src/components/dashboard/SystemLogTerminal.tsx

import { useEffect, useRef, useState } from 'react';
import type { SystemLogEntry } from '../../store/logSlice';
import { useDispatch } from 'react-redux';
import { clearLogs } from '../../store/logSlice';
import { getSocket } from '../../services/websocket';
import toast from 'react-hot-toast';
import { useI18n } from '../../hooks/useI18n';

interface SystemLogTerminalProps {
  logs: SystemLogEntry[];
}

export function SystemLogTerminal({ logs }: SystemLogTerminalProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dispatch = useDispatch();
  const { t } = useI18n();
  const [manualLog, setManualLog] = useState('');
  const [logType, setLogType] = useState<'INFO' | 'WARNING' | 'ERROR' | 'ALERT'>('INFO');

  const handleSubmitLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualLog.trim()) return;

    const socket = getSocket();
    if (socket && socket.connected) {
      socket.emit('system.log.manual', { message: manualLog.trim(), type: logType });
      setManualLog('');
      toast.success('Log entry added');
    } else {
      toast.error('WebSocket not connected');
    }
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [logs]);

  const colorForType = (type: SystemLogEntry['type']) => {
    switch (type) {
      case 'INFO':
        return 'text-green';
      case 'WARNING':
        return 'text-yellow';
      case 'ERROR':
        return 'text-red';
      case 'ALERT':
        return 'text-magenta';
      default:
        return 'text-text-secondary';
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="mb-2 flex items-center justify-between text-xs text-text-secondary">
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm text-text-accent">&gt;_</span>
          <span className="font-rajdhani text-[11px] uppercase tracking-[0.18em]">
            {t('center.system_log')}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => dispatch(clearLogs())}
            className="rounded border border-border-default px-2 py-0.5 text-[10px] uppercase tracking-wide text-text-secondary hover:border-border-active hover:text-text-accent"
          >
            {t('center.clear_log')}
          </button>
        </div>
      </div>
      <div
        ref={containerRef}
        className="terminal-container flex-1 overflow-y-auto rounded px-3 py-2 font-mono text-[11px]"
        style={{ backgroundColor: 'var(--terminal-bg)', color: 'var(--terminal-text)' }}
      >
        <div className="text-text-secondary">&gt; Waiting for detection data...</div>
        {logs.map((log) => (
          <div key={log.id}>
            <span className="text-text-secondary">
              &gt; [{new Date(log.timestamp).toLocaleTimeString()}]
            </span>{' '}
            <span className={colorForType(log.type)}>[{log.type}]</span>{' '}
            <span className="text-text-primary">{log.message}</span>
          </div>
        ))}
      </div>

      {/* Manual log entry */}
      <form onSubmit={handleSubmitLog} className="mt-2 flex gap-2">
        <select
          value={logType}
          onChange={(e) => setLogType(e.target.value as typeof logType)}
          className="rounded border border-border-default bg-bg-secondary px-2 py-1 text-[10px] text-text-primary"
        >
          <option value="INFO">INFO</option>
          <option value="WARNING">WARNING</option>
          <option value="ERROR">ERROR</option>
          <option value="ALERT">ALERT</option>
        </select>
        <input
          type="text"
          value={manualLog}
          onChange={(e) => setManualLog(e.target.value)}
          placeholder="Enter log message..."
          className="flex-1 rounded border border-border-default bg-bg-primary px-2 py-1 text-[11px] text-text-primary outline-none focus:border-border-active"
          maxLength={200}
        />
        <button
          type="submit"
          className="rounded border border-green px-2 py-1 text-[10px] uppercase tracking-wide text-green hover:bg-green/10"
        >
          Log
        </button>
      </form>
    </div>
  );
}
