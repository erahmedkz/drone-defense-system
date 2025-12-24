// server/validation.js
// Input validation middleware for API endpoints

/**
 * Valid status values for detections
 */
const VALID_DETECTION_STATUSES = ['active', 'resolved', 'false_positive'];

/**
 * Valid status values for stations
 */
const VALID_STATION_STATUSES = ['online', 'offline', 'warning', 'error'];

/**
 * Valid status values for alerts
 */
const VALID_ALERT_STATUSES = ['active', 'dismissed', 'investigated', 'expired'];

/**
 * Valid severity levels
 */
const VALID_SEVERITIES = ['info', 'warning', 'critical'];

/**
 * Valid log types
 */
const VALID_LOG_TYPES = ['INFO', 'WARNING', 'ERROR', 'ALERT'];

/**
 * Sanitize string input - remove potentially dangerous characters
 */
function sanitizeString(str, maxLength = 500) {
    if (typeof str !== 'string') return '';
    return str
        .trim()
        .slice(0, maxLength)
        .replace(/[<>]/g, ''); // Basic XSS protection
}

/**
 * Validate detection status update
 */
export function validateDetectionStatus(req, res, next) {
    const { status } = req.body;

    if (!status) {
        return res.status(400).json({ error: 'Status is required' });
    }

    if (!VALID_DETECTION_STATUSES.includes(status)) {
        return res.status(400).json({
            error: `Invalid status. Must be one of: ${VALID_DETECTION_STATUSES.join(', ')}`
        });
    }

    next();
}

/**
 * Validate station status update
 */
export function validateStationStatus(req, res, next) {
    const { status, uptimeSeconds } = req.body;

    if (!status) {
        return res.status(400).json({ error: 'Status is required' });
    }

    if (!VALID_STATION_STATUSES.includes(status)) {
        return res.status(400).json({
            error: `Invalid status. Must be one of: ${VALID_STATION_STATUSES.join(', ')}`
        });
    }

    if (uptimeSeconds !== undefined && (typeof uptimeSeconds !== 'number' || uptimeSeconds < 0)) {
        return res.status(400).json({ error: 'uptimeSeconds must be a non-negative number' });
    }

    next();
}

/**
 * Validate alert status update
 */
export function validateAlertStatus(req, res, next) {
    const { status } = req.body;

    if (!status) {
        return res.status(400).json({ error: 'Status is required' });
    }

    if (!VALID_ALERT_STATUSES.includes(status)) {
        return res.status(400).json({
            error: `Invalid status. Must be one of: ${VALID_ALERT_STATUSES.join(', ')}`
        });
    }

    next();
}

/**
 * Validate manual system log
 */
export function validateSystemLog(req, res, next) {
    const { message, type } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
        return res.status(400).json({ error: 'Message is required' });
    }

    if (type && !VALID_LOG_TYPES.includes(type.toUpperCase())) {
        return res.status(400).json({
            error: `Invalid type. Must be one of: ${VALID_LOG_TYPES.join(', ')}`
        });
    }

    // Sanitize message
    req.body.message = sanitizeString(message, 500);
    req.body.type = type ? type.toUpperCase() : 'INFO';

    next();
}

/**
 * Validate detection update payload
 */
export function validateDetectionUpdate(req, res, next) {
    const updates = req.body;

    if (!updates || typeof updates !== 'object') {
        return res.status(400).json({ error: 'Request body must be an object' });
    }

    // Validate location if provided
    if (updates.location) {
        if (typeof updates.location.lat !== 'number' || typeof updates.location.lon !== 'number') {
            return res.status(400).json({ error: 'Location must have numeric lat and lon' });
        }
        if (updates.location.lat < -90 || updates.location.lat > 90) {
            return res.status(400).json({ error: 'Latitude must be between -90 and 90' });
        }
        if (updates.location.lon < -180 || updates.location.lon > 180) {
            return res.status(400).json({ error: 'Longitude must be between -180 and 180' });
        }
    }

    // Validate altitude if provided
    if (updates.altitude !== undefined) {
        if (typeof updates.altitude !== 'number' || updates.altitude < 0) {
            return res.status(400).json({ error: 'Altitude must be a non-negative number' });
        }
    }

    next();
}

/**
 * Validate ID parameter
 */
export function validateIdParam(req, res, next) {
    const { id } = req.params;

    if (!id || typeof id !== 'string' || id.trim().length === 0) {
        return res.status(400).json({ error: 'Valid ID is required' });
    }

    // Sanitize ID
    req.params.id = sanitizeString(id, 50);

    next();
}

// Export constants for use elsewhere
export const VALID_STATUSES = {
    detection: VALID_DETECTION_STATUSES,
    station: VALID_STATION_STATUSES,
    alert: VALID_ALERT_STATUSES,
    severity: VALID_SEVERITIES,
    logType: VALID_LOG_TYPES,
};
