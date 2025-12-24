// server/controllers/notificationController.js
// Controller for notification management

import { notificationService, NOTIFICATION_CHANNELS, NOTIFICATION_PRIORITY } from '../services/notificationService.js';

export const notificationController = {
    /**
     * GET /api/notifications/history
     * Get notification history
     */
    async getHistory(req, res) {
        try {
            const { limit = 50 } = req.query;
            const userId = req.user?.id;

            const history = notificationService.getHistory(parseInt(limit), userId);
            res.json({
                count: history.length,
                notifications: history,
            });
        } catch (error) {
            console.error('Error fetching notification history:', error);
            res.status(500).json({ error: 'Failed to get history' });
        }
    },

    /**
     * POST /api/notifications/subscribe
     * Register push notification subscription
     */
    async subscribe(req, res) {
        try {
            const { subscription } = req.body;
            const userId = req.user?.id;

            if (!subscription) {
                return res.status(400).json({ error: 'Subscription data required' });
            }

            notificationService.registerPushSubscription(userId, subscription);

            res.json({
                success: true,
                message: 'Push subscription registered',
            });
        } catch (error) {
            console.error('Error registering subscription:', error);
            res.status(500).json({ error: 'Failed to register subscription' });
        }
    },

    /**
     * POST /api/notifications/unsubscribe
     * Unregister push notification subscription
     */
    async unsubscribe(req, res) {
        try {
            const userId = req.user?.id;

            notificationService.unregisterPushSubscription(userId);

            res.json({
                success: true,
                message: 'Push subscription removed',
            });
        } catch (error) {
            console.error('Error unregistering subscription:', error);
            res.status(500).json({ error: 'Failed to unregister subscription' });
        }
    },

    /**
     * POST /api/notifications/test
     * Send a test notification
     */
    async sendTest(req, res) {
        try {
            const userId = req.user?.id;

            const notification = await notificationService.send({
                type: 'test',
                title: 'Test Notification',
                message: 'This is a test notification from DDS',
                priority: NOTIFICATION_PRIORITY.LOW,
                userId,
                channels: [NOTIFICATION_CHANNELS.WEBSOCKET, NOTIFICATION_CHANNELS.PUSH],
            });

            res.json({
                success: true,
                notification,
            });
        } catch (error) {
            console.error('Error sending test notification:', error);
            res.status(500).json({ error: 'Failed to send test notification' });
        }
    },

    /**
     * POST /api/notifications/webhook
     * Register a webhook endpoint
     */
    async registerWebhook(req, res) {
        try {
            const { url, headers = {} } = req.body;

            if (!url) {
                return res.status(400).json({ error: 'Webhook URL required' });
            }

            // Validate URL
            try {
                new URL(url);
            } catch {
                return res.status(400).json({ error: 'Invalid URL format' });
            }

            notificationService.registerWebhook(url, headers);

            res.json({
                success: true,
                message: 'Webhook registered',
                url,
            });
        } catch (error) {
            console.error('Error registering webhook:', error);
            res.status(500).json({ error: 'Failed to register webhook' });
        }
    },

    /**
     * GET /api/notifications/settings
     * Get notification settings for user
     */
    async getSettings(req, res) {
        try {
            // In production, these would be stored per-user in database
            const settings = {
                pushEnabled: true,
                emailEnabled: false,
                alertThreshold: 'high', // Only notify for high+ priority
                channels: {
                    critical: ['websocket', 'push', 'email'],
                    high: ['websocket', 'push'],
                    medium: ['websocket'],
                    low: ['websocket'],
                },
            };

            res.json(settings);
        } catch (error) {
            console.error('Error getting notification settings:', error);
            res.status(500).json({ error: 'Failed to get settings' });
        }
    },
};
