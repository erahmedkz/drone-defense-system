// src/services/notificationService.ts
// Frontend notification service for browser push notifications

import { getAuthHeaders } from './authService';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

/**
 * Notification types from server
 */
export interface ServerNotification {
    id: string;
    type: 'alert' | 'detection' | 'incident' | 'system' | 'test';
    title: string;
    message: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
    timestamp: string;
    data?: Record<string, unknown>;
}

/**
 * Check if browser supports notifications
 */
export function isNotificationSupported(): boolean {
    return 'Notification' in window;
}

/**
 * Check if notifications are permitted
 */
export function isNotificationPermitted(): boolean {
    return isNotificationSupported() && Notification.permission === 'granted';
}

/**
 * Request notification permission
 */
export async function requestNotificationPermission(): Promise<boolean> {
    if (!isNotificationSupported()) {
        console.warn('Notifications not supported in this browser');
        return false;
    }

    if (Notification.permission === 'granted') {
        return true;
    }

    if (Notification.permission === 'denied') {
        console.warn('Notification permission was denied');
        return false;
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
}

/**
 * Show a browser notification
 */
export function showNotification(
    title: string,
    options?: NotificationOptions & { onClick?: () => void }
): Notification | null {
    if (!isNotificationPermitted()) {
        console.warn('Notifications not permitted');
        return null;
    }

    const notification = new Notification(title, {
        icon: '/icons/notification-icon.png',
        badge: '/icons/badge.png',
        ...options,
    });

    if (options?.onClick) {
        notification.onclick = () => {
            window.focus();
            notification.close();
            options.onClick?.();
        };
    }

    // Auto-close after 10 seconds
    setTimeout(() => notification.close(), 10000);

    return notification;
}

/**
 * Show notification from server event
 */
export function showServerNotification(notification: ServerNotification): void {
    const priorityIcons: Record<string, string> = {
        critical: '🚨',
        high: '⚠️',
        medium: 'ℹ️',
        low: '📢',
    };

    const icon = priorityIcons[notification.priority] || 'ℹ️';

    showNotification(`${icon} ${notification.title}`, {
        body: notification.message,
        tag: notification.id,
        requireInteraction: notification.priority === 'critical',
        data: notification.data,
        onClick: () => {
            // Handle notification click based on type
            if (notification.type === 'detection' && notification.data?.detectionId) {
                window.location.href = `/missions?id=${notification.data.detectionId}`;
            } else if (notification.type === 'incident' && notification.data?.incidentId) {
                window.location.href = `/incidents?id=${notification.data.incidentId}`;
            }
        },
    });
}

/**
 * Subscribe to push notifications on server
 */
export async function subscribeToPush(): Promise<boolean> {
    try {
        // For now, we just register with the server
        // In production, would use Service Worker and Web Push API
        const response = await fetch(`${API_URL}/api/notifications/subscribe`, {
            method: 'POST',
            headers: {
                ...getAuthHeaders(),
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                subscription: {
                    type: 'browser',
                    userAgent: navigator.userAgent,
                    timestamp: new Date().toISOString(),
                },
            }),
        });

        return response.ok;
    } catch (error) {
        console.error('Failed to subscribe to push:', error);
        return false;
    }
}

/**
 * Unsubscribe from push notifications
 */
export async function unsubscribeFromPush(): Promise<boolean> {
    try {
        const response = await fetch(`${API_URL}/api/notifications/unsubscribe`, {
            method: 'POST',
            headers: getAuthHeaders(),
        });

        return response.ok;
    } catch (error) {
        console.error('Failed to unsubscribe from push:', error);
        return false;
    }
}

/**
 * Get notification history
 */
export async function getNotificationHistory(limit = 50): Promise<ServerNotification[]> {
    try {
        const response = await fetch(`${API_URL}/api/notifications/history?limit=${limit}`, {
            headers: getAuthHeaders(),
        });

        if (!response.ok) {
            throw new Error('Failed to fetch history');
        }

        const data = await response.json();
        return data.notifications || [];
    } catch (error) {
        console.error('Failed to get notification history:', error);
        return [];
    }
}

/**
 * Send test notification
 */
export async function sendTestNotification(): Promise<boolean> {
    try {
        const response = await fetch(`${API_URL}/api/notifications/test`, {
            method: 'POST',
            headers: getAuthHeaders(),
        });

        return response.ok;
    } catch (error) {
        console.error('Failed to send test notification:', error);
        return false;
    }
}

/**
 * Get notification settings
 */
export async function getNotificationSettings(): Promise<Record<string, unknown>> {
    try {
        const response = await fetch(`${API_URL}/api/notifications/settings`, {
            headers: getAuthHeaders(),
        });

        if (!response.ok) {
            throw new Error('Failed to fetch settings');
        }

        return await response.json();
    } catch (error) {
        console.error('Failed to get notification settings:', error);
        return {};
    }
}

export default {
    isNotificationSupported,
    isNotificationPermitted,
    requestNotificationPermission,
    showNotification,
    showServerNotification,
    subscribeToPush,
    unsubscribeFromPush,
    getNotificationHistory,
    sendTestNotification,
    getNotificationSettings,
};
