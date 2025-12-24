// server/sockets/index.js
// WebSocket initialization and connection handling

import { db } from '../db/database.js';
import { socketAuthMiddleware } from '../auth/index.js';
import {
    handleDetectionStatusUpdate,
    handleStationStatusUpdate,
    handleIncidentCreate,
    handleMapFocusDetection,
    handleAlertStatusUpdate,
    handleManualLog,
} from './handlers.js';

/**
 * Ensure stations are positioned in a star layout
 */
async function ensureStarLayout(io) {
    if (globalThis.__STAR_LAYOUT_APPLIED__) return;
    globalThis.__STAR_LAYOUT_APPLIED__ = true;

    const centerLat = 51.128;
    const centerLon = 71.43;
    const radiusDeg = 0.01;
    const anglesDeg = [90, 18, -54, -126, 162];

    const stations = await db.getStations();
    for (let i = 0; i < stations.length && i < anglesDeg.length; i++) {
        const ang = (anglesDeg[i] * Math.PI) / 180;
        const lat = centerLat + Math.cos(ang) * radiusDeg;
        const lon = centerLon + Math.sin(ang) * radiusDeg;
        const updated = await db.pool.query(
            'UPDATE stations SET location = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
            [JSON.stringify({ lat, lon }), stations[i].id]
        );
        io.emit('station.update', updated.rows[0]);
    }
}

/**
 * Send initial data to newly connected client
 */
async function sendInitialData(socket) {
    const initialDetections = await db.getDetections();
    const stations = await db.getStations();
    socket.emit('detection.bootstrap', initialDetections);
    socket.emit('stations.bootstrap', stations);

    const alerts = await db.getAlerts(20);
    const logs = await db.getSystemLogs(50);

    alerts.forEach(alert => {
        socket.emit('alert.new', alert);
    });

    logs.forEach(log => {
        socket.emit('system.log', log);
    });
}

/**
 * Initialize WebSocket server with all handlers
 * @param {import('socket.io').Server} io - Socket.io server instance
 */
export function initializeSocketHandlers(io) {
    // Apply authentication middleware
    io.use(socketAuthMiddleware);

    io.on('connection', async (socket) => {
        console.log(`✅ Client connected: ${socket.id} (User: ${socket.user?.email || 'unknown'})`);

        try {
            await ensureStarLayout(io);
            await sendInitialData(socket);
        } catch (error) {
            console.error('Error sending initial data:', error);
        }

        // Disconnect handler
        socket.on('disconnect', () => {
            console.log('Client disconnected', socket.id);
        });

        // Register all event handlers
        socket.on('detection.update_status', (data) =>
            handleDetectionStatusUpdate(io, socket, data)
        );

        socket.on('station.update_status', (data) =>
            handleStationStatusUpdate(io, socket, data)
        );

        socket.on('incident.create', (data) =>
            handleIncidentCreate(io, socket, data)
        );

        socket.on('map.focus_detection', (data) =>
            handleMapFocusDetection(io, socket, data)
        );

        socket.on('alert.update_status', (data) =>
            handleAlertStatusUpdate(io, socket, data)
        );

        socket.on('system.log.manual', (data) =>
            handleManualLog(io, socket, data)
        );
    });

    return io;
}

export { ensureStarLayout };
