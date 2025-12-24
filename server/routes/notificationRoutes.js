// server/routes/notificationRoutes.js
// Notification API routes

import { Router } from 'express';
import { notificationController } from '../controllers/notificationController.js';
import { authMiddleware } from '../auth/index.js';

const router = Router();

// All notification routes require authentication
router.use(authMiddleware);

// GET /api/notifications/history - Get notification history
router.get('/history', notificationController.getHistory);

// GET /api/notifications/settings - Get notification settings
router.get('/settings', notificationController.getSettings);

// POST /api/notifications/subscribe - Register push subscription
router.post('/subscribe', notificationController.subscribe);

// POST /api/notifications/unsubscribe - Remove push subscription
router.post('/unsubscribe', notificationController.unsubscribe);

// POST /api/notifications/test - Send test notification
router.post('/test', notificationController.sendTest);

// POST /api/notifications/webhook - Register webhook
router.post('/webhook', notificationController.registerWebhook);

export default router;
