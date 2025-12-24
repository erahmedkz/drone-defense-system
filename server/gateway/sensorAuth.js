// server/gateway/sensorAuth.js
// Simple API key authentication for IoT sensors
// Simpler than JWT for embedded devices with limited resources

import { db } from '../db/database.js';
import crypto from 'crypto';

/**
 * Generate a new API key for a sensor
 * @returns {string} 32-character hex API key
 */
export function generateApiKey() {
    return crypto.randomBytes(16).toString('hex');
}

/**
 * Hash an API key for secure storage
 * @param {string} apiKey - The raw API key
 * @returns {string} SHA-256 hash of the key
 */
export function hashApiKey(apiKey) {
    return crypto.createHash('sha256').update(apiKey).digest('hex');
}

/**
 * Middleware to authenticate sensor requests via API key
 * Sensors should send: X-API-Key header or ?api_key query parameter
 */
export async function sensorAuthMiddleware(req, res, next) {
    // Get API key from header or query parameter
    const apiKey = req.headers['x-api-key'] || req.query.api_key;

    if (!apiKey) {
        return res.status(401).json({
            error: 'API key required',
            hint: 'Send X-API-Key header or api_key query parameter'
        });
    }

    try {
        // Hash the provided key and lookup in database
        const keyHash = hashApiKey(apiKey);
        const result = await db.pool.query(
            'SELECT * FROM sensor_api_keys WHERE key_hash = $1 AND is_active = true',
            [keyHash]
        );

        if (result.rows.length === 0) {
            console.warn(`⚠️ Invalid sensor API key attempt`);
            return res.status(401).json({ error: 'Invalid API key' });
        }

        const sensor = result.rows[0];

        // Update last used timestamp
        await db.pool.query(
            'UPDATE sensor_api_keys SET last_used = NOW() WHERE id = $1',
            [sensor.id]
        );

        // Attach sensor info to request
        req.sensor = {
            id: sensor.id,
            stationId: sensor.station_id,
            name: sensor.sensor_name,
            type: sensor.sensor_type,
        };

        next();
    } catch (error) {
        console.error('Sensor auth error:', error);
        res.status(500).json({ error: 'Authentication failed' });
    }
}

/**
 * Register a new sensor and generate API key
 * @param {string} stationId - ID of the station this sensor belongs to
 * @param {string} sensorName - Human-readable sensor name
 * @param {string} sensorType - Type: 'acoustic', 'visual', 'rf', 'radar'
 * @returns {Object} { apiKey, sensorId } - Save apiKey securely!
 */
export async function registerSensor(stationId, sensorName, sensorType) {
    const apiKey = generateApiKey();
    const keyHash = hashApiKey(apiKey);

    const result = await db.pool.query(
        `INSERT INTO sensor_api_keys (station_id, sensor_name, sensor_type, key_hash, is_active)
     VALUES ($1, $2, $3, $4, true)
     RETURNING id`,
        [stationId, sensorName, sensorType, keyHash]
    );

    return {
        sensorId: result.rows[0].id,
        apiKey: apiKey, // Return only once! Not stored in plain text
        stationId,
        sensorName,
        sensorType,
        message: 'Save this API key securely! It cannot be retrieved later.',
    };
}

/**
 * Revoke a sensor's API key
 * @param {number} sensorId - Sensor ID to revoke
 */
export async function revokeSensorKey(sensorId) {
    await db.pool.query(
        'UPDATE sensor_api_keys SET is_active = false WHERE id = $1',
        [sensorId]
    );
}
