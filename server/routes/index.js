// server/routes/index.js
// Central API router - combines all route modules

import { Router } from 'express';
import authRoutes from './authRoutes.js';
import stationRoutes from './stationRoutes.js';
import detectionRoutes from './detectionRoutes.js';
import alertRoutes from './alertRoutes.js';
import logRoutes from './logRoutes.js';
import settingsRoutes from './settingsRoutes.js';
import incidentRoutes from './incidentRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import advisorRoutes from './advisorRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import { createGatewayRouter } from './gatewayRoutes.js';

/**
 * Create the main API router
 * @param {import('socket.io').Server} io - Socket.io instance for gateway broadcasts
 */
export function createApiRouter(io) {
    const router = Router();

    // Mount all route modules
    router.use('/auth', authRoutes);
    router.use('/stations', stationRoutes);
    router.use('/detections', detectionRoutes);
    router.use('/alerts', alertRoutes);
    router.use('/logs', logRoutes);
    router.use('/settings', settingsRoutes);
    router.use('/incidents', incidentRoutes);
    router.use('/analytics', analyticsRoutes);
    router.use('/advisor', advisorRoutes);
    router.use('/notifications', notificationRoutes);

    // Gateway routes need io for real-time broadcasts
    router.use('/gateway', createGatewayRouter(io));

    return router;
}

// Legacy default export for backwards compatibility
export default createApiRouter;


