// server/sockets/handlers.js
// WebSocket event handlers

import { db } from '../db/database.js';

/**
 * Handle detection status update via WebSocket
 */
export async function handleDetectionStatusUpdate(io, socket, data) {
    try {
        console.log('Server received detection.update_status:', data);
        const { id, status } = data;
        await db.updateDetectionStatus(id, status);

        // Get the updated detection with status
        const updated = await db.getDetectionById(id);
        console.log('Database updated, broadcasting:', updated);
        io.emit('detection.update', updated);

        // Handle alerts based on status
        if (status === 'active') {
            await handleActivateDetection(io, id, updated);
        } else {
            await handleDeactivateDetection(io, id);
        }

        // Log the status change
        const changeLog = {
            timestamp: new Date().toISOString(),
            type: 'INFO',
            message: `Detection ${id} status changed to ${status}`,
        };
        const savedChangeLog = await db.insertSystemLog(changeLog);
        io.emit('system.log', savedChangeLog);

        // Check system status
        await checkSystemStatus(io);
    } catch (error) {
        console.error('Error updating detection status:', error);
        const errorLog = {
            timestamp: new Date().toISOString(),
            type: 'ERROR',
            message: `Failed to update detection ${data.id} status: ${error.message}`,
        };
        await db.insertSystemLog(errorLog);
    }
}

/**
 * Handle station status update
 */
export async function handleStationStatusUpdate(io, socket, data) {
    try {
        const { id, status, uptimeSeconds } = data;
        const updated = await db.updateStationStatus(id, status, uptimeSeconds);
        io.emit('station.update', updated);
    } catch (error) {
        console.error('Error updating station status:', error);
    }
}

/**
 * Handle incident creation
 */
export async function handleIncidentCreate(io, socket, data) {
    try {
        const { detection } = data;
        const now = new Date().toISOString();
        const incidentId = `INC-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;

        const incident = {
            id: incidentId,
            type: 'unauthorized_uav',
            severity: 'high',
            status: 'open',
            createdAt: now,
            updatedAt: now,
            location: detection.location,
            detectionId: detection.id,
            description: `Incident created from detection ${detection.id} (${detection.classification.model})`,
            assignedTo: 'Unassigned',
        };

        // TODO: Save to database in full implementation
        io.emit('incident.created', incident);
    } catch (error) {
        console.error('Error creating incident:', error);
    }
}

/**
 * Handle map focus request
 */
export async function handleMapFocusDetection(io, socket, data) {
    try {
        const { detectionId } = data;
        io.emit('map.focus', { detectionId });
    } catch (error) {
        console.error('Error focusing map:', error);
    }
}

/**
 * Handle alert status update
 */
export async function handleAlertStatusUpdate(io, socket, data) {
    try {
        const { id, status } = data;
        const updated = await db.updateAlertStatus(id, status);
        io.emit('alert.update', updated);

        const action = status === 'dismissed' ? 'dismissed' : 'investigated';
        const log = {
            timestamp: new Date().toISOString(),
            type: 'INFO',
            message: `Alert ${id} has been ${action}`,
        };
        const savedLog = await db.insertSystemLog(log);
        io.emit('system.log', savedLog);
    } catch (error) {
        console.error('Error updating alert status:', error);
        const errorLog = {
            timestamp: new Date().toISOString(),
            type: 'ERROR',
            message: `Failed to update alert ${data.id} status: ${error.message}`,
        };
        await db.insertSystemLog(errorLog);
    }
}

/**
 * Handle manual system log
 */
export async function handleManualLog(io, socket, data) {
    try {
        const { message, type = 'INFO' } = data;
        const validTypes = ['INFO', 'WARNING', 'ERROR', 'ALERT'];
        const logType = validTypes.includes(type.toUpperCase()) ? type.toUpperCase() : 'INFO';

        const log = {
            timestamp: new Date().toISOString(),
            type: logType,
            message: message.substring(0, 500),
        };
        const savedLog = await db.insertSystemLog(log);
        io.emit('system.log', savedLog);
    } catch (error) {
        console.error('Error inserting manual log:', error);
    }
}

// =============================================
// Helper Functions
// =============================================

async function handleActivateDetection(io, id, updated) {
    const existingAlert = await db.pool.query(
        'SELECT * FROM alerts WHERE detection_id = $1 AND status = $2',
        [id, 'active']
    );

    if (existingAlert.rows.length === 0) {
        const severity = updated.threat_level === 'critical' ? 'critical' :
            updated.threat_level === 'high' ? 'warning' : 'info';

        const alert = {
            timestamp: new Date().toISOString(),
            severity,
            title: `Drone activated: ${updated.classification.model}`,
            details: `Drone ${id} is now active at ${updated.location.lat.toFixed(4)}°N, ${updated.location.lon.toFixed(4)}°E`,
            stationId: updated.station,
            detectionId: id,
        };
        const savedAlert = await db.insertAlert(alert);
        io.emit('alert.new', savedAlert);

        const alertLog = {
            timestamp: new Date().toISOString(),
            type: 'WARNING',
            message: `Alert created for active drone ${id} (${updated.classification.model})`,
        };
        const savedLog = await db.insertSystemLog(alertLog);
        io.emit('system.log', savedLog);
    }
}

async function handleDeactivateDetection(io, id) {
    const allAlerts = await db.pool.query('SELECT * FROM alerts WHERE detection_id = $1', [id]);
    for (const alert of allAlerts.rows) {
        if (alert.status === 'active') {
            await db.updateAlertStatus(alert.id, 'dismissed');
            const updatedAlert = { ...alert, status: 'dismissed' };
            io.emit('alert.update', updatedAlert);
        }
    }
}

async function checkSystemStatus(io) {
    globalThis.__DDS_ZERO_STATUS_EMITTED__ = globalThis.__DDS_ZERO_STATUS_EMITTED__ ?? false;
    const activeDetections = await db.getActiveDetections();
    const totalDetections = await db.getDetections();
    const activeCount = activeDetections.length;

    if (activeCount === 0) {
        if (!globalThis.__DDS_ZERO_STATUS_EMITTED__) {
            const statusLog = {
                timestamp: new Date().toISOString(),
                type: 'INFO',
                message: `System status: ${activeCount} active detections, ${totalDetections.length} total drones`,
            };
            const savedStatusLog = await db.insertSystemLog(statusLog);
            io.emit('system.log', savedStatusLog);
            globalThis.__DDS_ZERO_STATUS_EMITTED__ = true;
        }
    } else {
        globalThis.__DDS_ZERO_STATUS_EMITTED__ = false;
    }
}
