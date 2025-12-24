// src/services/settingsService.ts
// Settings service for saving/loading settings

import { getAuthHeaders } from './authService';
import type { SettingsState } from '../store/settingsSlice';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const STORAGE_KEY = 'dds_settings_v1';

/**
 * Save settings to localStorage (immediate persistence)
 */
export function saveSettingsToStorage(settings: SettingsState): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
        console.error('Failed to save settings to localStorage:', error);
    }
}

/**
 * Load settings from localStorage
 */
export function loadSettingsFromStorage(): SettingsState | null {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        return JSON.parse(raw) as SettingsState;
    } catch (error) {
        console.error('Failed to load settings from localStorage:', error);
        return null;
    }
}

/**
 * Save settings to backend (for persistence across devices)
 */
export async function saveSettingsToServer(settings: SettingsState): Promise<boolean> {
    try {
        const response = await fetch(`${API_URL}/api/settings`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
            },
            body: JSON.stringify(settings),
        });

        if (!response.ok) {
            console.error('Failed to save settings to server:', response.statusText);
            return false;
        }

        // Also save to localStorage for immediate access
        saveSettingsToStorage(settings);
        return true;
    } catch (error) {
        console.error('Failed to save settings to server:', error);
        // Fall back to localStorage only
        saveSettingsToStorage(settings);
        return false;
    }
}

/**
 * Load settings from backend
 */
export async function loadSettingsFromServer(): Promise<SettingsState | null> {
    try {
        const response = await fetch(`${API_URL}/api/settings`, {
            headers: getAuthHeaders(),
        });

        if (!response.ok) {
            return null;
        }

        const settings = await response.json();
        // Also update localStorage
        saveSettingsToStorage(settings);
        return settings;
    } catch (error) {
        console.error('Failed to load settings from server:', error);
        return null;
    }
}
