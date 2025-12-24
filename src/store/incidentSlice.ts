// src/store/incidentSlice.ts

import { createSlice } from '@reduxjs/toolkit';
import type { Incident, IncidentNote, IncidentUpdate } from '../types/incident';
import type { Detection } from '../types/detection';

export interface IncidentState {
  incidents: Incident[];
}

const STORAGE_KEY = 'dds_incidents_v1';

function loadIncidentsFromStorage(): Incident[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Incident[];
  } catch (e) {
    return [];
  }
}

function saveIncidentsToStorage(incidents: Incident[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(incidents));
  } catch (e) {
    console.error('Failed to save incidents to localStorage:', e);
  }
}

const initialState: IncidentState = {
  incidents: loadIncidentsFromStorage(),
};

const incidentSlice = createSlice({
  name: 'incidents',
  initialState,
  reducers: {
    addIncident(state, action: { payload: Incident }) {
      // Check for duplicates
      const exists = state.incidents.some(
        (i) => i.id === action.payload.id || i.detectionId === action.payload.detectionId
      );
      if (!exists) {
        state.incidents.unshift(action.payload);
        saveIncidentsToStorage(state.incidents);
      }
    },
    updateIncident(state, action: { payload: Incident }) {
      const idx = state.incidents.findIndex((i) => i.id === action.payload.id);
      if (idx !== -1) {
        state.incidents[idx] = action.payload;
        saveIncidentsToStorage(state.incidents);
      }
    },
    addNoteToIncident(
      state,
      action: { payload: { incidentId: string; note: IncidentNote } },
    ) {
      const incident = state.incidents.find((i) => i.id === action.payload.incidentId);
      if (incident) {
        if (!incident.notes) incident.notes = [];
        incident.notes.unshift(action.payload.note);
        incident.updatedAt = new Date().toISOString();
        saveIncidentsToStorage(state.incidents);
      }
    },
    addUpdateToIncident(
      state,
      action: { payload: { incidentId: string; update: IncidentUpdate } },
    ) {
      const incident = state.incidents.find((i) => i.id === action.payload.incidentId);
      if (incident) {
        if (!incident.updates) incident.updates = [];
        incident.updates.unshift(action.payload.update);
        incident.updatedAt = new Date().toISOString();
        saveIncidentsToStorage(state.incidents);
      }
    },
    createIncidentFromDetection(
      state,
      action: { payload: { detection: Detection; severity?: Incident['severity'] } },
    ) {
      const { detection, severity = 'high' } = action.payload;

      // Check if incident already exists for this detection
      const existingIncident = state.incidents.find(
        (inc) => inc.detectionId === detection.id
      );

      if (existingIncident) {
        // Update existing incident instead of creating new one
        existingIncident.updatedAt = new Date().toISOString();
        existingIncident.severity = severity;
        saveIncidentsToStorage(state.incidents);
        return;
      }

      const now = new Date().toISOString();
      const id = `INC-${new Date().getFullYear()}-${String(state.incidents.length + 1).padStart(4, '0')}`;
      const incident: Incident = {
        id,
        type: 'unauthorized_uav',
        severity,
        status: 'open',
        createdAt: now,
        updatedAt: now,
        location: detection.location
          ? { lat: detection.location.lat, lon: detection.location.lon }
          : null,
        detectionId: detection.id,
        description: `Incident created from detection ${detection.id} (${detection.classification.model})`,
        assignedTo: 'Unassigned',
        notes: [],
        updates: [],
      };
      state.incidents.unshift(incident);
      saveIncidentsToStorage(state.incidents);
    },
    clearIncidents(state) {
      state.incidents = [];
      saveIncidentsToStorage(state.incidents);
    },
  },
});

export const { addIncident, updateIncident, createIncidentFromDetection, addNoteToIncident, addUpdateToIncident, clearIncidents } = incidentSlice.actions;
export default incidentSlice.reducer;

