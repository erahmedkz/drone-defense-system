// server/services/notificationService.js
// Centralized notification service for alerts and push notifications

import { db } from '../db/database.js';

/**
 * Notification channels
 */
export const NOTIFICATION_CHANNELS = {
    WEBSOCKET: 'websocket',   // Real-time via Socket.io
    PUSH: 'push',             // Browser push notifications
    EMAIL: 'email',           // Email (requires SMTP config)
    SMS: 'sms',               // SMS (requires Twilio/similar)
    WEBHOOK: 'webhook',       // External webhook
};

/**
 * Notification priority levels
 */
export const NOTIFICATION_PRIORITY = {
    LOW: 'low',           // Informational
    MEDIUM: 'medium',     // Attention needed
    HIGH: 'high',         // Urgent
    CRITICAL: 'critical', // Immediate action required
};

/**
 * In-memory store for push subscriptions
 * In production, these would be stored in database
 */
const pushSubscriptions = new Map();

/**
 * Notification service class
 */
class NotificationService {
    constructor() {
        this.io = null;
        this.webhookEndpoints = [];
        this.notificationHistory = [];
        this.maxHistorySize = 1000;
    }

    /**
     * Initialize with Socket.io instance
     * @param {import('socket.io').Server} io 
     */
    initialize(io) {
        this.io = io;
        console.log('✅ Notification service initialized');
    }

    /**
     * Send a notification through all appropriate channels
     * @param {Object} notification - Notification details
     */
    async send(notification) {
        const {
            type,
            title,
            message,
            priority = NOTIFICATION_PRIORITY.MEDIUM,
            data = {},
            userId = null,
            channels = [NOTIFICATION_CHANNELS.WEBSOCKET],
        } = notification;

        const notificationId = `NTF-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const timestamp = new Date().toISOString();

        const fullNotification = {
            id: notificationId,
            type,
            title,
            message,
            priority,
            data,
            timestamp,
            userId,
            channels,
            delivered: {},
        };

        // Send through each channel
        for (const channel of channels) {
            try {
                switch (channel) {
                    case NOTIFICATION_CHANNELS.WEBSOCKET:
                        await this.sendWebSocket(fullNotification);
                        fullNotification.delivered[channel] = true;
                        break;

                    case NOTIFICATION_CHANNELS.PUSH:
                        await this.sendPush(fullNotification);
                        fullNotification.delivered[channel] = true;
                        break;

                    case NOTIFICATION_CHANNELS.WEBHOOK:
                        await this.sendWebhook(fullNotification);
                        fullNotification.delivered[channel] = true;
                        break;

                    case NOTIFICATION_CHANNELS.EMAIL:
                        // Email would require SMTP configuration
                        console.log(`📧 Email notification: ${title} (not configured)`);
                        fullNotification.delivered[channel] = false;
                        break;

                    default:
                        console.warn(`Unknown notification channel: ${channel}`);
                }
            } catch (error) {
                console.error(`Error sending ${channel} notification:`, error);
                fullNotification.delivered[channel] = false;
            }
        }

        // Store in history
        this.addToHistory(fullNotification);

        // Log to database
        await this.logNotification(fullNotification);

        return fullNotification;
    }

    /**
     * Send WebSocket notification
     */
    async sendWebSocket(notification) {
        if (!this.io) {
            throw new Error('Socket.io not initialized');
        }

        const event = `notification.${notification.type}`;

        if (notification.userId) {
            // Send to specific user's room
            this.io.to(`user:${notification.userId}`).emit(event, notification);
        } else {
            // Broadcast to all
            this.io.emit(event, notification);
        }

        // Also send generic notification event
        this.io.emit('notification', notification);
    }

    /**
     * Send browser push notification
     */
    async sendPush(notification) {
        const subscriptions = notification.userId
            ? [pushSubscriptions.get(notification.userId)]
            : Array.from(pushSubscriptions.values());

        const payload = JSON.stringify({
            title: notification.title,
            body: notification.message,
            icon: '/icons/alert-icon.png',
            badge: '/icons/badge.png',
            data: {
                id: notification.id,
                type: notification.type,
                priority: notification.priority,
                timestamp: notification.timestamp,
                ...notification.data,
            },
            actions: this.getNotificationActions(notification),
        });

        // In production, would use web-push library
        // For now, emit via WebSocket for client-side handling
        if (this.io) {
            this.io.emit('push.notification', {
                ...notification,
                payload: JSON.parse(payload),
            });
        }

        return { sent: subscriptions.filter(Boolean).length };
    }

    /**
     * Send webhook notification
     */
    async sendWebhook(notification) {
        for (const endpoint of this.webhookEndpoints) {
            try {
                const response = await fetch(endpoint.url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(endpoint.headers || {}),
                    },
                    body: JSON.stringify({
                        event: `dds.${notification.type}`,
                        notification,
                        timestamp: notification.timestamp,
                    }),
                });

                if (!response.ok) {
                    console.error(`Webhook failed for ${endpoint.url}: ${response.status}`);
                }
            } catch (error) {
                console.error(`Webhook error for ${endpoint.url}:`, error.message);
            }
        }
    }

    /**
     * Get action buttons for notification
     */
    getNotificationActions(notification) {
        const actions = [];

        if (notification.type === 'alert' || notification.type === 'detection') {
            actions.push({ action: 'view', title: 'View Details' });

            if (notification.priority === NOTIFICATION_PRIORITY.CRITICAL) {
                actions.push({ action: 'respond', title: 'Respond Now' });
            }
        }

        if (notification.type === 'incident') {
            actions.push({ action: 'investigate', title: 'Investigate' });
        }

        return actions;
    }

    /**
     * Register push subscription for a user
     */
    registerPushSubscription(userId, subscription) {
        pushSubscriptions.set(userId, subscription);
        console.log(`📱 Push subscription registered for user ${userId}`);
    }

    /**
     * Unregister push subscription
     */
    unregisterPushSubscription(userId) {
        pushSubscriptions.delete(userId);
        console.log(`📱 Push subscription removed for user ${userId}`);
    }

    /**
     * Register webhook endpoint
     */
    registerWebhook(url, headers = {}) {
        this.webhookEndpoints.push({ url, headers });
        console.log(`🔗 Webhook registered: ${url}`);
    }

    /**
     * Add to history with size limit
     */
    addToHistory(notification) {
        this.notificationHistory.push(notification);
        if (this.notificationHistory.length > this.maxHistorySize) {
            this.notificationHistory.shift();
        }
    }

    /**
     * Get notification history
     */
    getHistory(limit = 50, userId = null) {
        let history = [...this.notificationHistory].reverse();

        if (userId) {
            history = history.filter(n => n.userId === userId || n.userId === null);
        }

        return history.slice(0, limit);
    }

    /**
     * Log notification to database
     */
    async logNotification(notification) {
        try {
            await db.insertSystemLog({
                timestamp: notification.timestamp,
                type: 'NOTIFICATION',
                message: `[${notification.priority.toUpperCase()}] ${notification.title}: ${notification.message}`,
            });
        } catch (error) {
            console.error('Failed to log notification:', error);
        }
    }

    // =============================================
    // Convenience methods for common notifications
    // =============================================

    /**
     * Send alert notification
     */
    async sendAlertNotification(alert) {
        const priorityMap = {
            critical: NOTIFICATION_PRIORITY.CRITICAL,
            warning: NOTIFICATION_PRIORITY.HIGH,
            info: NOTIFICATION_PRIORITY.MEDIUM,
        };

        return this.send({
            type: 'alert',
            title: alert.title,
            message: alert.details,
            priority: priorityMap[alert.severity] || NOTIFICATION_PRIORITY.MEDIUM,
            data: {
                alertId: alert.id,
                detectionId: alert.detection_id,
                stationId: alert.station_id,
            },
            channels: [NOTIFICATION_CHANNELS.WEBSOCKET, NOTIFICATION_CHANNELS.PUSH],
        });
    }

    /**
     * Send detection notification
     */
    async sendDetectionNotification(detection, aiAdvisory = null) {
        const priority = detection.threat_level === 'critical'
            ? NOTIFICATION_PRIORITY.CRITICAL
            : detection.threat_level === 'high'
                ? NOTIFICATION_PRIORITY.HIGH
                : NOTIFICATION_PRIORITY.MEDIUM;

        return this.send({
            type: 'detection',
            title: `New Detection: ${detection.classification?.model || 'Unknown'}`,
            message: `${detection.threat_level.toUpperCase()} threat at ${detection.location.lat.toFixed(4)}°N, ${detection.location.lon.toFixed(4)}°E`,
            priority,
            data: {
                detectionId: detection.id,
                threatLevel: detection.threat_level,
                location: detection.location,
                advisory: aiAdvisory?.recommendations || null,
            },
            channels: priority === NOTIFICATION_PRIORITY.CRITICAL
                ? [NOTIFICATION_CHANNELS.WEBSOCKET, NOTIFICATION_CHANNELS.PUSH, NOTIFICATION_CHANNELS.WEBHOOK]
                : [NOTIFICATION_CHANNELS.WEBSOCKET],
        });
    }

    /**
     * Send incident notification
     */
    async sendIncidentNotification(incident, action = 'created') {
        const priorityMap = {
            critical: NOTIFICATION_PRIORITY.CRITICAL,
            high: NOTIFICATION_PRIORITY.HIGH,
            moderate: NOTIFICATION_PRIORITY.MEDIUM,
            low: NOTIFICATION_PRIORITY.LOW,
        };

        return this.send({
            type: 'incident',
            title: `Incident ${action}: ${incident.id}`,
            message: incident.description || `${incident.type} - ${incident.severity}`,
            priority: priorityMap[incident.severity] || NOTIFICATION_PRIORITY.MEDIUM,
            data: {
                incidentId: incident.id,
                status: incident.status,
                type: incident.type,
            },
            channels: [NOTIFICATION_CHANNELS.WEBSOCKET, NOTIFICATION_CHANNELS.PUSH],
        });
    }

    /**
     * Send system notification
     */
    async sendSystemNotification(title, message, priority = NOTIFICATION_PRIORITY.LOW) {
        return this.send({
            type: 'system',
            title,
            message,
            priority,
            channels: [NOTIFICATION_CHANNELS.WEBSOCKET],
        });
    }
}

// Export singleton instance
export const notificationService = new NotificationService();

export default notificationService;
