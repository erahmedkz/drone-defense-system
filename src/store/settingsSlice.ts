// src/store/settingsSlice.ts

import { createSlice } from '@reduxjs/toolkit';

export interface DetectionSettings {
  visualEnabled: boolean;
  visualConfidenceThreshold: number;
  frameRate: 15 | 30 | 60;
  acousticEnabled: boolean;
  acousticSensitivity: number;
  rfEnabled: boolean;
}

export interface AlertSettings {
  emailEnabled: boolean;
  emailRecipients: string[];
  webPushEnabled: boolean;
  audioEnabled: boolean;
}

export interface UserSettings {
  sessionTimeoutHours: number;
  require2FA: boolean;
}

export type UiTheme = 'dark' | 'light';

export interface SystemSettings {
  systemName: string;
  location: string;
  timezone: string;
  language: 'en' | 'ru' | 'kk';
  theme: UiTheme;
}

export interface ApiSettings {
  apiEnabled: boolean;
  rateLimitPerMinute: number;
}

export interface SettingsState {
  detection: DetectionSettings;
  alerts: AlertSettings;
  users: UserSettings;
  system: SystemSettings;
  api: ApiSettings;
}

const DEFAULT_STATE: SettingsState = {
  detection: {
    visualEnabled: true,
    visualConfidenceThreshold: 75,
    frameRate: 30,
    acousticEnabled: true,
    acousticSensitivity: -40,
    rfEnabled: true,
  },
  alerts: {
    emailEnabled: false,
    emailRecipients: [],
    webPushEnabled: true,
    audioEnabled: true,
  },
  users: {
    sessionTimeoutHours: 2,
    require2FA: true,
  },
  system: {
    systemName: 'Drone Defense System',
    location: 'Astana, Kazakhstan',
    timezone: 'UTC+6',
    language: 'en',
    theme: 'dark',
  },
  api: {
    apiEnabled: true,
    rateLimitPerMinute: 60,
  },
};

const STORAGE_KEY = 'dds_settings_v1';

function loadInitialState(): SettingsState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as SettingsState;
    return { ...DEFAULT_STATE, ...parsed };
  } catch (e) {
    return DEFAULT_STATE;
  }
}

const settingsSlice = createSlice({
  name: 'settings',
  initialState: loadInitialState(),
  reducers: {
    updateDetectionSettings(state, action: { payload: Partial<DetectionSettings> }) {
      state.detection = { ...state.detection, ...action.payload };
    },
    updateAlertSettings(state, action: { payload: Partial<AlertSettings> }) {
      state.alerts = { ...state.alerts, ...action.payload };
    },
    updateUserSettings(state, action: { payload: Partial<UserSettings> }) {
      state.users = { ...state.users, ...action.payload };
    },
    updateSystemSettings(state, action: { payload: Partial<SystemSettings> }) {
      state.system = { ...state.system, ...action.payload };
    },
    updateApiSettings(state, action: { payload: Partial<ApiSettings> }) {
      state.api = { ...state.api, ...action.payload };
    },
  },
});

export const {
  updateDetectionSettings,
  updateAlertSettings,
  updateUserSettings,
  updateSystemSettings,
  updateApiSettings,
} = settingsSlice.actions;

export const SETTINGS_STORAGE_KEY = STORAGE_KEY;

export default settingsSlice.reducer;
