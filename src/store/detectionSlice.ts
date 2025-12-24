// src/store/detectionSlice.ts

import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Detection, ThreatLevel, DetectionStatus } from '../types/detection';

export interface DetectionState {
  detections: Detection[];
  activeCount: number;
  threatLevel: ThreatLevel | 'all_clear';
  focusedId: string | null;
}

const initialState: DetectionState = {
  detections: [],
  activeCount: 0,
  threatLevel: 'all_clear',
  focusedId: null,
};

const detectionSlice = createSlice({
  name: 'detections',
  initialState,
  reducers: {
    setDetections(state, action: PayloadAction<Detection[]>) {
      state.detections = action.payload;
      state.activeCount = action.payload.filter((d) => d.status === 'active').length;
      updateThreatLevel(state);
    },
    addDetection(state, action: PayloadAction<Detection>) {
      state.detections.unshift(action.payload);
      if (action.payload.status === 'active') state.activeCount += 1;
      updateThreatLevel(state);
    },
    updateDetection(state, action: PayloadAction<Detection>) {
      const index = state.detections.findIndex((d) => d.id === action.payload.id);
      if (index !== -1) {
        const prev = state.detections[index];
        state.detections[index] = action.payload;
        if (prev.status === 'active' && action.payload.status !== 'active') {
          state.activeCount -= 1;
        } else if (prev.status !== 'active' && action.payload.status === 'active') {
          state.activeCount += 1;
        }
      }
      updateThreatLevel(state);
    },
    setDetectionStatus(state, action: PayloadAction<{ id: string; status: DetectionStatus }>) {
      const detection = state.detections.find((d) => d.id === action.payload.id);
      if (!detection) return;
      const prevStatus = detection.status;
      const nextStatus = action.payload.status;
      if (prevStatus === nextStatus) return;
      detection.status = nextStatus;
      if (prevStatus === 'active' && nextStatus !== 'active') {
        state.activeCount -= 1;
      } else if (prevStatus !== 'active' && nextStatus === 'active') {
        state.activeCount += 1;
      }
      updateThreatLevel(state);
    },
    removeDetection(state, action: PayloadAction<string>) {
      const detection = state.detections.find((d) => d.id === action.payload);
      if (detection && detection.status === 'active') {
        state.activeCount -= 1;
      }
      state.detections = state.detections.filter((d) => d.id !== action.payload);
      updateThreatLevel(state);
    },
    setFocusedDetection(state, action: PayloadAction<string | null>) {
      state.focusedId = action.payload;
    },
  },
});

function updateThreatLevel(state: DetectionState) {
  const criticalCount = state.detections.filter(
    (d) => d.threat_level === 'critical' && d.status === 'active',
  ).length;
  const highCount = state.detections.filter(
    (d) => d.threat_level === 'high' && d.status === 'active',
  ).length;

  if (criticalCount > 0) {
    state.threatLevel = 'critical';
  } else if (highCount > 0) {
    state.threatLevel = 'high';
  } else if (state.activeCount > 5) {
    state.threatLevel = 'moderate';
  } else if (state.activeCount > 0) {
    state.threatLevel = 'low';
  } else {
    state.threatLevel = 'all_clear';
  }
}

export const {
  setDetections,
  addDetection,
  updateDetection,
  setDetectionStatus,
  removeDetection,
  setFocusedDetection,
} = detectionSlice.actions;

export default detectionSlice.reducer;
