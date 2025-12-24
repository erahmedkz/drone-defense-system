// server/services/periodicTasks.js
// Periodic background tasks for the application

import { db } from '../db/database.js';

/**
 * Update active detections (position, velocity, etc.)
 * @param {import('socket.io').Server} io - Socket.io server instance
 * @param {Object} detectionGenerator - Mock data generator for updates
 */
export async function updateActiveDetections(io, detectionGenerator) {
    try {
        const activeDetections = await db.getActiveDetections();

        for (const detection of activeDetections) {
            const updated = detectionGenerator.updateDetection(detection);

            // Only update position/velocity/trail, preserve user-set status
            await db.updateDetection(detection.id, {
                location: updated.location,
                velocity: updated.velocity,
                trail: updated.trail,
                altitude: updated.altitude,
            });
            io.emit('detection.update', updated);

            // Log movement if position changed significantly
            const distance = Math.sqrt(
                Math.pow(updated.location.lat - detection.location.lat, 2) +
                Math.pow(updated.location.lon - detection.location.lon, 2)
            );

            if (distance > 0.0001) {
                // Save trajectory point for persistence
                try {
                    await db.addTrajectoryPoint(detection.id, {
                        lat: updated.location.lat,
                        lon: updated.location.lon,
                        altitude: updated.altitude,
                        speed: updated.velocity?.speed,
                        heading: updated.velocity?.heading,
                    });
                } catch (trajError) {
                    // Silently handle - trajectory is non-critical
                    console.debug('Trajectory save skipped:', trajError.message);
                }
            }

            if (distance > 0.001) {
                const threat = detection.threat_level || updated.threat_level;
                const log = {
                    timestamp: new Date().toISOString(),
                    type: 'ALERT',
                    message: `Drone ${detection.id} is moving at threat level ${threat}`,
                };
                const savedLog = await db.insertSystemLog(log);
                io.emit('system.log', savedLog);

                const severity = threat === 'critical' ? 'critical' : threat === 'high' ? 'warning' : 'info';
                const alert = {
                    timestamp: new Date().toISOString(),
                    severity,
                    title: `Drone ${detection.id} moving (${threat})`,
                    details: `Now at ${updated.location.lat.toFixed(4)}°N, ${updated.location.lon.toFixed(4)}°E`,
                    stationId: updated.station,
                    detectionId: detection.id,
                };
                const savedAlert = await db.insertAlert(alert);
                io.emit('alert.new', savedAlert);
            }
        }
    } catch (error) {
        console.error('Error updating detections:', error);
    }
}

/**
 * Expire old alerts
 * @param {import('socket.io').Server} io - Socket.io server instance
 */
export async function expireOldAlerts(io) {
    try {
        const expired = await db.pool.query(
            "UPDATE alerts SET status = 'expired', updated_at = NOW() WHERE status = 'active' AND timestamp < NOW() - INTERVAL '5 minutes' RETURNING *"
        );
        for (const row of expired.rows) {
            io.emit('alert.update', row);
        }
    } catch (error) {
        console.error('Error expiring alerts:', error);
    }
}

/**
 * Start all periodic tasks
 * @param {import('socket.io').Server} io - Socket.io server instance
 * @param {Object} detectionGenerator - Mock data generator
 * @returns {Object} Object containing interval IDs for cleanup
 */
export function startPeriodicTasks(io, detectionGenerator) {
    // Update detections every second
    const detectionInterval = setInterval(() => {
        updateActiveDetections(io, detectionGenerator);
    }, 1000);

    // Expire alerts every minute
    const alertInterval = setInterval(() => {
        expireOldAlerts(io);
    }, 60000);

    console.log('✅ Periodic tasks started');

    return {
        detectionInterval,
        alertInterval,
        stop() {
            clearInterval(detectionInterval);
            clearInterval(alertInterval);
            console.log('❌ Periodic tasks stopped');
        },
    };
}
