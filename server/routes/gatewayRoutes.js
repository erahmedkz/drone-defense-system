// server/routes/gatewayRoutes.js
// Sensor Gateway API routes

import { Router } from 'express';
import { authMiddleware } from '../auth/index.js';
import {
    sensorAuthMiddleware,
    receiveSensorData,
    createDirectDetection,
    sensorHeartbeat,
    getGatewayStatus,
    registerNewSensor,
} from '../gateway/index.js';

/**
 * Create gateway router with Socket.io instance for broadcasting
 * @param {import('socket.io').Server} io - Socket.io server instance
 */
export function createGatewayRouter(io) {
    const router = Router();

    // =============================================
    // Sensor Endpoints (API Key Auth)
    // These are called by Arduino/ESP32 devices
    // =============================================

    // Receive raw sensor data
    router.post('/data', sensorAuthMiddleware, (req, res) => {
        receiveSensorData(req, res, io);
    });

    // Create detection directly
    router.post('/detection', sensorAuthMiddleware, (req, res) => {
        createDirectDetection(req, res, io);
    });

    // Sensor heartbeat/health check
    router.post('/heartbeat', sensorAuthMiddleware, (req, res) => {
        sensorHeartbeat(req, res, io);
    });

    // =============================================
    // Admin Endpoints (JWT Auth)
    // These are called by the web dashboard
    // =============================================

    // Get gateway status
    router.get('/status', authMiddleware, getGatewayStatus);

    // Register new sensor (returns API key)
    router.post('/register', authMiddleware, registerNewSensor);

    return router;
}

export default createGatewayRouter;
