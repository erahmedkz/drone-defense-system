// src/utils/colors.ts
// Centralized color utilities for consistent styling across components

import type { ThreatLevel, DetectionStatus } from '../types/detection';

/**
 * Get color for threat level
 */
export function threatColor(level: ThreatLevel): string {
    const colors: Record<ThreatLevel, string> = {
        low: '#00ff41',
        moderate: '#ffcc00',
        high: '#ff4757',
        critical: '#ff00ff',
    };
    return colors[level] || '#ffffff';
}

/**
 * Get Tailwind-compatible class for threat level
 */
export function threatColorClass(level: ThreatLevel): string {
    const classes: Record<ThreatLevel, string> = {
        low: 'text-green bg-green/20 border-green/50',
        moderate: 'text-yellow bg-yellow/20 border-yellow/50',
        high: 'text-red bg-red/20 border-red/50',
        critical: 'text-magenta bg-magenta/20 border-magenta/50',
    };
    return classes[level] || 'text-text-secondary';
}

/**
 * Get background color for threat level badge
 */
export function threatBgColor(level: ThreatLevel): string {
    const colors: Record<ThreatLevel, string> = {
        low: 'rgba(0, 255, 65, 0.15)',
        moderate: 'rgba(255, 204, 0, 0.15)',
        high: 'rgba(255, 71, 87, 0.15)',
        critical: 'rgba(255, 0, 255, 0.15)',
    };
    return colors[level] || 'rgba(255, 255, 255, 0.1)';
}

/**
 * Get color for detection status
 */
export function statusColor(status: DetectionStatus): string {
    const colors: Record<DetectionStatus, string> = {
        active: '#00ff41',
        resolved: '#6c8a9f',
        false_positive: '#ffcc00',
    };
    return colors[status] || '#ffffff';
}

/**
 * Get Tailwind-compatible class for detection status
 */
export function statusColorClass(status: DetectionStatus): string {
    const classes: Record<DetectionStatus, string> = {
        active: 'text-green bg-green/20',
        resolved: 'text-text-secondary bg-bg-tertiary',
        false_positive: 'text-yellow bg-yellow/20',
    };
    return classes[status] || 'text-text-secondary';
}

/**
 * Station status type
 */
export type StationStatus = 'online' | 'offline' | 'warning' | 'error';

/**
 * Get color for station status
 */
export function stationStatusColor(status: StationStatus): string {
    const colors: Record<StationStatus, string> = {
        online: '#00ff41',
        offline: '#ff4757',
        warning: '#ffcc00',
        error: '#ff4757',
    };
    return colors[status] || '#ffffff';
}

/**
 * Get Tailwind-compatible class for station status
 */
export function stationStatusColorClass(status: StationStatus): string {
    const classes: Record<StationStatus, string> = {
        online: 'text-green',
        offline: 'text-red',
        warning: 'text-yellow',
        error: 'text-red',
    };
    return classes[status] || 'text-text-secondary';
}

/**
 * Severity levels for alerts
 */
export type AlertSeverity = 'info' | 'warning' | 'critical';

/**
 * Get color for alert severity
 */
export function severityColor(severity: AlertSeverity): string {
    const colors: Record<AlertSeverity, string> = {
        info: '#00ffff',
        warning: '#ffcc00',
        critical: '#ff4757',
    };
    return colors[severity] || '#ffffff';
}

/**
 * Get Tailwind-compatible class for alert severity
 */
export function severityColorClass(severity: AlertSeverity): string {
    const classes: Record<AlertSeverity, string> = {
        info: 'text-cyan bg-cyan/20 border-cyan/50',
        warning: 'text-yellow bg-yellow/20 border-yellow/50',
        critical: 'text-red bg-red/20 border-red/50',
    };
    return classes[severity] || 'text-text-secondary';
}
