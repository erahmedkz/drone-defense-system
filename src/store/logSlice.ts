// src/store/logSlice.ts

import { createSlice } from '@reduxjs/toolkit';

export type LogLevel = 'INFO' | 'WARNING' | 'ERROR' | 'ALERT';

export interface SystemLogEntry {
  id: number;
  timestamp: string;
  type: LogLevel;
  message: string;
}

export type AlertSeverity = 'critical' | 'warning' | 'info' | 'system';

export interface AlertEntry {
  id: number;
  timestamp: string;
  severity: AlertSeverity;
  title: string;
  details: string;
  stationId?: string;
  detectionId?: string;
}

export interface LogState {
  logs: SystemLogEntry[];
  alerts: AlertEntry[];
}

const initialState: LogState = {
  logs: [],
  alerts: [],
};

const logSlice = createSlice({
  name: 'logs',
  initialState,
  reducers: {
    addLog(state, action: { payload: SystemLogEntry }) {
      state.logs.push(action.payload);
      if (state.logs.length > 500) state.logs.shift();
    },
    addAlert(state, action: { payload: AlertEntry }) {
      state.alerts.unshift(action.payload);
      if (state.alerts.length > 100) state.alerts.pop();
    },
    updateAlert(state, action: { payload: AlertEntry }) {
      const index = state.alerts.findIndex((a) => a.id === action.payload.id);
      if (index !== -1) {
        state.alerts[index] = action.payload;
      } else {
        // If not found, add it
        state.alerts.unshift(action.payload);
        if (state.alerts.length > 100) state.alerts.pop();
      }
    },
    clearLogs(state) {
      state.logs = [];
    },
    dismissAlert(state, action: { payload: number }) {
      state.alerts = state.alerts.filter((a) => a.id !== action.payload);
    },
  },
});

export const { addLog, addAlert, updateAlert, clearLogs, dismissAlert } = logSlice.actions;
export default logSlice.reducer;
