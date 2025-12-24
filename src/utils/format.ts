// src/utils/format.ts
// Formatting utilities for consistent data display

/**
 * Format coordinates for display
 */
export function formatCoordinates(lat: number, lon: number): string {
    const latDir = lat >= 0 ? 'N' : 'S';
    const lonDir = lon >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lon).toFixed(4)}°${lonDir}`;
}

/**
 * Format a single coordinate value
 */
export function formatLatitude(lat: number): string {
    const dir = lat >= 0 ? 'N' : 'S';
    return `${Math.abs(lat).toFixed(4)}°${dir}`;
}

export function formatLongitude(lon: number): string {
    const dir = lon >= 0 ? 'E' : 'W';
    return `${Math.abs(lon).toFixed(4)}°${dir}`;
}

/**
 * Format altitude in meters
 */
export function formatAltitude(meters: number): string {
    return `${Math.round(meters)} m AGL`;
}

/**
 * Format speed (meters per second)
 */
export function formatSpeed(mps: number): string {
    return `${mps.toFixed(1)} m/s`;
}

/**
 * Format speed in km/h
 */
export function formatSpeedKmh(mps: number): string {
    const kmh = mps * 3.6;
    return `${kmh.toFixed(1)} km/h`;
}

/**
 * Format heading/bearing in degrees
 */
export function formatHeading(degrees: number): string {
    const normalized = ((degrees % 360) + 360) % 360;
    return `${Math.round(normalized)}°`;
}

/**
 * Format heading with cardinal direction
 */
export function formatHeadingWithCardinal(degrees: number): string {
    const normalized = ((degrees % 360) + 360) % 360;
    const cardinals = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(normalized / 45) % 8;
    return `${Math.round(normalized)}° (${cardinals[index]})`;
}

/**
 * Format timestamp to local time string
 */
export function formatTime(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
}

/**
 * Format timestamp to local date string
 */
export function formatDate(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

/**
 * Format timestamp to full local datetime string
 */
export function formatDateTime(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
}

/**
 * Format relative time (e.g., "2 minutes ago")
 */
export function formatRelativeTime(timestamp: string): string {
    const now = Date.now();
    const then = new Date(timestamp).getTime();
    const diffMs = now - then;

    const seconds = Math.floor(diffMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return `${seconds}s ago`;
}

/**
 * Format uptime from seconds
 */
export function formatUptime(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
}

/**
 * Format confidence percentage
 */
export function formatConfidence(confidence: number): string {
    return `${Math.round(confidence * 100)}%`;
}

/**
 * Format distance in meters or kilometers
 */
export function formatDistance(meters: number): string {
    if (meters >= 1000) {
        return `${(meters / 1000).toFixed(2)} km`;
    }
    return `${Math.round(meters)} m`;
}
