// src/services/websocket.ts

import { io, Socket } from 'socket.io-client';
import type { Store } from '@reduxjs/toolkit';
import type { Detection } from '../types/detection';
import { addDetection, setDetections, updateDetection, setFocusedDetection } from '../store/detectionSlice';
import { addLog, addAlert, updateAlert, dismissAlert } from '../store/logSlice';
import toast from 'react-hot-toast';
import { addIncident } from '../store/incidentSlice';
import { setStations, updateStation } from '../store/stationSlice';
import { getToken, getAuthHeaders } from './authService';

let socket: Socket | null = null;

export function initWebSocket(store: Store) {
  if (socket) return socket;

  const wsUrl = import.meta.env.VITE_WS_URL || 'http://localhost:4000';
  const token = getToken();

  socket = io(wsUrl, {
    transports: ['websocket'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    // Pass JWT token for authentication
    auth: {
      token: token,
    },
  });

  socket.on('connect', () => {
    const log = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      type: 'INFO' as const,
      message: 'WebSocket connected (authenticated)',
    };
    store.dispatch(addLog(log));

    const apiBase = (import.meta as any).env.VITE_API_URL || wsUrl;
    fetch(`${apiBase}/api/stations`, {
      headers: getAuthHeaders(),
    })
      .then((res) => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then((data) => {
        store.dispatch(setStations(data));
      })
      .catch(() => {
        // ignore fetch errors; UI will show empty stations until next update
      });
  });

  socket.on('connect_error', (error) => {
    console.error('WebSocket connection error:', error.message);
    // Authentication errors are handled in App.tsx
  });

  socket.on('disconnect', () => {
    const log = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      type: 'WARNING' as const,
      message: 'WebSocket disconnected',
    };
    store.dispatch(addLog(log));
  });

  socket.on('detection.bootstrap', (detections: Detection[]) => {
    store.dispatch(setDetections(detections));
  });

  socket.on('stations.bootstrap', (stations) => {
    store.dispatch(setStations(stations));
  });

  socket.on('detection.new', (detection: Detection) => {
    store.dispatch(addDetection(detection));

    // Also push an alert for new detection (non-critical for now)
    store.dispatch(
      addAlert({
        id: Date.now(),
        timestamp: new Date().toISOString(),
        severity: 'info',
        title: `New detection ${detection.id}`,
        details: `${detection.classification.model} at ${detection.location.lat.toFixed(4)}°N, ${detection.location.lon.toFixed(4)}°E`,
        stationId: detection.station,
      }),
    );
  });

  socket.on('detection.update', (detection: Detection) => {
    store.dispatch(updateDetection(detection));
  });

  socket.on('incident.created', (incident) => {
    // Check for duplicates before adding
    const state = store.getState();
    const existingIncident = state.incidents.incidents.find(
      (i: { detectionId?: string }) => i.detectionId === incident.detectionId
    );
    if (!existingIncident) {
      store.dispatch(addIncident(incident));
    }
  });

  socket.on('station.update', (station) => {
    store.dispatch(updateStation(station));
  });

  socket.on('alert.new', (alert) => {
    const mapped = {
      id: alert.id,
      timestamp: alert.timestamp,
      severity: alert.severity,
      title: alert.title,
      details: alert.details,
      stationId: alert.station_id,
      detectionId: alert.detection_id,
    };
    store.dispatch(addAlert(mapped));
    toast.success(mapped.title);
  });

  socket.on('alert.update', (alert) => {
    const mapped = {
      id: alert.id,
      timestamp: alert.timestamp,
      severity: alert.severity,
      title: alert.title,
      details: alert.details,
      stationId: alert.station_id,
      detectionId: alert.detection_id,
    };
    if (alert.status === 'active') {
      store.dispatch(updateAlert(mapped));
    } else {
      store.dispatch(dismissAlert(alert.id));
    }
  });

  socket.on('map.focus', (data) => {
    // Handle map focus event - could be used to navigate to command center
    console.log('Map focus requested for detection:', data.detectionId);
  });

  socket.on('map.focus_detection', (data: { detectionId: string }) => {
    store.dispatch(setFocusedDetection(data.detectionId));
  });

  socket.on('system.log', (logMessage: { id: number; timestamp: string; type: string; message: string }) => {
    const type = logMessage.type.toUpperCase() as 'INFO' | 'WARNING' | 'ERROR' | 'ALERT';
    store.dispatch(
      addLog({
        id: logMessage.id,
        timestamp: logMessage.timestamp,
        type,
        message: logMessage.message,
      }),
    );
  });

  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnectWebSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
