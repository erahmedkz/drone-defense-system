// src/store/index.ts

import { configureStore } from '@reduxjs/toolkit';
import detectionReducer from './detectionSlice';
import stationReducer from './stationSlice';
import logReducer from './logSlice';
import incidentReducer from './incidentSlice';
import settingsReducer from './settingsSlice';
import authReducer from './authSlice';

export const store = configureStore({
  reducer: {
    detections: detectionReducer,
    stations: stationReducer,
    logs: logReducer,
    incidents: incidentReducer,
    settings: settingsReducer,
    auth: authReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
