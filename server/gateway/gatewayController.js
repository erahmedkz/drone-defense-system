// server/gateway/gatewayController.js
// Controller for sensor gateway - handles incoming sensor data

import { db } from '../db/database.js';
import {
    parseAcousticData,
    parseVisualData,
    parseRFData,
    parseRadarData,
    createDetectionFromSensorData,
} from './sensorParser.js';
import { registerSensor, revokeSensorKey } from './sensorAuth.js';

/**
 * Sensor data buffer for combining multiple readings
 * Key: stationId, Value: { readings: [], lastUpdate: Date }
 */
const sensorBuffer = new Map();
const BUFFER_TIMEOUT_MS = 2000; // Combine readings within 2 seconds

/**
 * POST /api/gateway/data
 * Receive raw sensor data from Arduino/ESP32
 * 
 * Expected body format:
 * {
 *   sensor_type: 'acoustic' | 'visual' | 'rf' | 'radar',
 *   data: { ... sensor-specific data ... }
 * }
 */
export async function receiveSensorData(req, res, io) {
    try {
        const { sensor_type, data } = req.body;
        const sensor = req.sensor; // Set by sensorAuthMiddleware

        if (!sensor_type || !data) {
            return res.status(400).json({
                error: 'Missing required fields',
                required: ['sensor_type', 'data'],
                example: {
                    sensor_type: 'acoustic',
                    data: { frequency: 1200, amplitude: 65, pattern: 'rotary' }
                }
            });
        }

        // Parse data based on sensor type
        let parsed;
        switch (sensor_type.toLowerCase()) {
            case 'acoustic':
                parsed = parseAcousticData(data, sensor.stationId);
                break;
            case 'visual':
                parsed = parseVisualData(data, sensor.stationId);
                break;
            case 'rf':
                parsed = parseRFData(data, sensor.stationId);
                break;
            case 'radar':
                parsed = parseRadarData(data, sensor.stationId);
                break;
            default:
                return res.status(400).json({
                    error: 'Unknown sensor type',
                    valid_types: ['acoustic', 'visual', 'rf', 'radar']
                });
        }

        // Add to buffer for this station
        addToBuffer(sensor.stationId, parsed);

        // Check if we have enough data to create a detection
        const bufferData = getBufferData(sensor.stationId);

        if (shouldProcessBuffer(bufferData)) {
            await processBufferedReadings(sensor.stationId, io);
        }

        // Log the incoming data
        console.log(`📡 Sensor data received: ${sensor_type} from ${sensor.name} (Station: ${sensor.stationId})`);

        res.json({
            success: true,
            message: 'Sensor data received',
            detected: parsed.detected,
            buffered_readings: bufferData.readings.length,
        });

    } catch (error) {
        console.error('Error processing sensor data:', error);
        res.status(500).json({ error: 'Failed to process sensor data' });
    }
}

/**
 * POST /api/gateway/detection
 * Directly create a detection (for sensors that do their own processing)
 */
export async function createDirectDetection(req, res, io) {
    try {
        const sensor = req.sensor;
        const detectionData = req.body;

        // Validate required fields
        const required = ['latitude', 'longitude'];
        const missing = required.filter(f => !detectionData[f]);
        if (missing.length > 0) {
            return res.status(400).json({
                error: 'Missing required fields',
                missing,
                example: {
                    latitude: 51.128,
                    longitude: 71.43,
                    altitude: 50,
                    speed: 10,
                    heading: 180,
                    threat_level: 'moderate',
                    classification: 'quadcopter'
                }
            });
        }

        // Create detection object
        const detection = {
            id: `SNS-${sensor.stationId.substring(0, 3)}-${Date.now().toString(36)}`.toUpperCase(),
            timestamp: new Date().toISOString(),
            station: sensor.stationId,
            classification: {
                type: detectionData.classification || 'unknown',
                model: detectionData.model || 'Sensor Detection',
                confidence: detectionData.confidence || 0.75,
            },
            threat_level: detectionData.threat_level || 'moderate',
            location: {
                lat: detectionData.latitude,
                lon: detectionData.longitude,
            },
            velocity: {
                speed: detectionData.speed || 0,
                heading: detectionData.heading || 0,
            },
            altitude: detectionData.altitude || 50,
            detection_methods: [sensor.type],
            status: 'active',
            trail: [{ lat: detectionData.latitude, lon: detectionData.longitude }],
            source: 'sensor_direct',
        };

        // Save to database
        const saved = await db.insertDetection(detection);

        // Broadcast via WebSocket
        if (io) {
            io.emit('detection.new', saved);
        }

        // Create alert if threat level is high or critical
        if (['high', 'critical'].includes(detection.threat_level)) {
            const alert = {
                timestamp: new Date().toISOString(),
                severity: detection.threat_level,
                title: `Sensor detection: ${detection.classification.type}`,
                details: `Detection from ${sensor.name} at ${detection.location.lat.toFixed(4)}°N, ${detection.location.lon.toFixed(4)}°E`,
                stationId: sensor.stationId,
                detectionId: detection.id,
            };
            const savedAlert = await db.insertAlert(alert);
            if (io) {
                io.emit('alert.new', savedAlert);
            }
        }

        console.log(`🎯 Direct detection created: ${detection.id} from ${sensor.name}`);

        res.status(201).json({
            success: true,
            detection: saved,
        });

    } catch (error) {
        console.error('Error creating direct detection:', error);
        res.status(500).json({ error: 'Failed to create detection' });
    }
}

/**
 * POST /api/gateway/heartbeat
 * Sensor health check - updates station status
 */
export async function sensorHeartbeat(req, res, io) {
    try {
        const sensor = req.sensor;
        const { status, battery, temperature, uptime } = req.body;

        // Update station status based on sensor health
        const stationStatus = status === 'ok' ? 'online' : 'warning';
        await db.updateStationStatus(sensor.stationId, stationStatus, uptime || 0);

        // Log sensor health
        const log = {
            timestamp: new Date().toISOString(),
            type: 'INFO',
            message: `Sensor heartbeat: ${sensor.name} - Status: ${status}, Battery: ${battery || 'N/A'}%, Temp: ${temperature || 'N/A'}°C`,
        };
        await db.insertSystemLog(log);

        if (io) {
            io.emit('system.log', log);
        }

        res.json({
            success: true,
            message: 'Heartbeat received',
            server_time: new Date().toISOString(),
        });

    } catch (error) {
        console.error('Error processing heartbeat:', error);
        res.status(500).json({ error: 'Failed to process heartbeat' });
    }
}

/**
 * GET /api/gateway/status
 * Get current gateway status and connected sensors
 */
export async function getGatewayStatus(req, res) {
    try {
        const sensors = await db.pool.query(
            'SELECT id, station_id, sensor_name, sensor_type, last_used, is_active FROM sensor_api_keys WHERE is_active = true'
        );

        res.json({
            status: 'operational',
            timestamp: new Date().toISOString(),
            active_sensors: sensors.rows.length,
            sensors: sensors.rows.map(s => ({
                id: s.id,
                name: s.sensor_name,
                type: s.sensor_type,
                station: s.station_id,
                lastSeen: s.last_used,
            })),
            buffer_status: Object.fromEntries(
                Array.from(sensorBuffer.entries()).map(([k, v]) => [k, v.readings.length])
            ),
        });

    } catch (error) {
        console.error('Error getting gateway status:', error);
        res.status(500).json({ error: 'Failed to get status' });
    }
}

/**
 * POST /api/gateway/register (admin only)
 * Register a new sensor and get API key
 */
export async function registerNewSensor(req, res) {
    try {
        const { station_id, sensor_name, sensor_type } = req.body;

        if (!station_id || !sensor_name || !sensor_type) {
            return res.status(400).json({
                error: 'Missing required fields',
                required: ['station_id', 'sensor_name', 'sensor_type']
            });
        }

        const result = await registerSensor(station_id, sensor_name, sensor_type);

        res.status(201).json(result);

    } catch (error) {
        console.error('Error registering sensor:', error);
        res.status(500).json({ error: 'Failed to register sensor' });
    }
}

// =============================================
// Buffer Management Functions
// =============================================

function addToBuffer(stationId, reading) {
    if (!sensorBuffer.has(stationId)) {
        sensorBuffer.set(stationId, { readings: [], lastUpdate: Date.now() });
    }
    const buffer = sensorBuffer.get(stationId);
    buffer.readings.push(reading);
    buffer.lastUpdate = Date.now();
}

function getBufferData(stationId) {
    return sensorBuffer.get(stationId) || { readings: [], lastUpdate: 0 };
}

function shouldProcessBuffer(bufferData) {
    // Process if we have multiple readings or buffer is old
    return bufferData.readings.length >= 2 ||
        (bufferData.readings.length > 0 && Date.now() - bufferData.lastUpdate > BUFFER_TIMEOUT_MS);
}

async function processBufferedReadings(stationId, io) {
    const buffer = sensorBuffer.get(stationId);
    if (!buffer || buffer.readings.length === 0) return;

    try {
        // Get station info
        const stations = await db.getStations();
        const station = stations.find(s => s.id === stationId);

        if (!station) {
            console.error(`Station not found: ${stationId}`);
            return;
        }

        // Create detection from combined sensor data
        const detection = createDetectionFromSensorData(buffer.readings, station);

        if (detection) {
            // Save to database
            const saved = await db.insertDetection(detection);

            // Broadcast
            if (io) {
                io.emit('detection.new', saved);
            }

            console.log(`🎯 Detection created from buffer: ${detection.id} (${buffer.readings.length} sensor readings)`);
        }

    } catch (error) {
        console.error('Error processing buffer:', error);
    } finally {
        // Clear buffer
        sensorBuffer.delete(stationId);
    }
}

// Cleanup old buffers periodically
setInterval(() => {
    const now = Date.now();
    for (const [stationId, buffer] of sensorBuffer) {
        if (now - buffer.lastUpdate > BUFFER_TIMEOUT_MS * 2) {
            sensorBuffer.delete(stationId);
        }
    }
}, 5000);
