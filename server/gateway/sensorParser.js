// server/gateway/sensorParser.js
// Parse and transform raw sensor data into Detection objects

/**
 * Supported sensor data formats
 */
export const SENSOR_FORMATS = {
    ACOUSTIC: 'acoustic',
    VISUAL: 'visual',
    RF: 'rf',
    RADAR: 'radar',
    COMBINED: 'combined',
};

/**
 * Threat level thresholds
 */
const THREAT_THRESHOLDS = {
    signalStrength: { critical: 90, high: 70, moderate: 40 },
    distance: { critical: 100, high: 300, moderate: 700 }, // meters
    speed: { critical: 25, high: 15, moderate: 8 }, // m/s
};

/**
 * Parse raw acoustic sensor data
 * Expected format: { frequency, amplitude, pattern, timestamp }
 */
export function parseAcousticData(raw, stationId) {
    const { frequency, amplitude, pattern, timestamp } = raw;

    // Acoustic signature analysis
    const isLikelyDrone = frequency >= 100 && frequency <= 8000 && amplitude > 30;
    const droneType = classifyByAcousticSignature(frequency, pattern);

    return {
        detected: isLikelyDrone,
        confidence: calculateAcousticConfidence(amplitude, pattern),
        classification: droneType,
        signalStrength: amplitude,
        rawData: raw,
        timestamp: timestamp || new Date().toISOString(),
        method: 'acoustic',
        stationId,
    };
}

/**
 * Parse raw visual/camera sensor data
 * Expected format: { objectDetected, boundingBox, confidence, imageRef, timestamp }
 */
export function parseVisualData(raw, stationId) {
    const { objectDetected, boundingBox, confidence, classification, timestamp } = raw;

    return {
        detected: objectDetected && confidence > 0.5,
        confidence: confidence || 0,
        classification: classification || 'unknown',
        boundingBox,
        rawData: raw,
        timestamp: timestamp || new Date().toISOString(),
        method: 'visual',
        stationId,
    };
}

/**
 * Parse raw RF sensor data
 * Expected format: { frequency, signalStrength, protocol, timestamp }
 */
export function parseRFData(raw, stationId) {
    const { frequency, signalStrength, protocol, timestamp } = raw;

    // Common drone control frequencies
    const isDroneFrequency =
        (frequency >= 2400 && frequency <= 2483) || // 2.4GHz
        (frequency >= 5725 && frequency <= 5875) || // 5.8GHz
        (frequency >= 900 && frequency <= 930);     // 900MHz

    const droneType = classifyByRFSignature(frequency, protocol);

    return {
        detected: isDroneFrequency && signalStrength > 20,
        confidence: signalStrength / 100,
        classification: droneType,
        frequency,
        signalStrength,
        protocol,
        rawData: raw,
        timestamp: timestamp || new Date().toISOString(),
        method: 'rf',
        stationId,
    };
}

/**
 * Parse radar/distance sensor data
 * Expected format: { distance, angle, velocity, timestamp }
 */
export function parseRadarData(raw, stationId) {
    const { distance, angle, velocity, altitude, timestamp } = raw;

    // Calculate position from polar coordinates
    const position = polarToCartesian(distance, angle, stationId);

    return {
        detected: distance > 0 && distance < 5000, // max 5km range
        confidence: 0.85, // Radar is typically reliable
        distance,
        angle,
        velocity: velocity || 0,
        altitude: altitude || 0,
        position,
        rawData: raw,
        timestamp: timestamp || new Date().toISOString(),
        method: 'radar',
        stationId,
    };
}

/**
 * Transform parsed sensor data into a Detection object
 * @param {Object[]} sensorReadings - Array of parsed sensor readings
 * @param {Object} stationInfo - Information about the detecting station
 * @returns {Object|null} Detection object or null if no valid detection
 */
export function createDetectionFromSensorData(sensorReadings, stationInfo) {
    // Filter valid detections
    const validReadings = sensorReadings.filter(r => r.detected);

    if (validReadings.length === 0) {
        return null;
    }

    // Combine data from multiple sensors
    const combinedConfidence = calculateCombinedConfidence(validReadings);
    const classification = determineClassification(validReadings);
    const position = determinePosition(validReadings, stationInfo);
    const velocity = determineVelocity(validReadings);
    const threatLevel = calculateThreatLevel(validReadings, position);

    // Generate detection ID
    const detectionId = generateDetectionId(stationInfo.id);

    return {
        id: detectionId,
        timestamp: new Date().toISOString(),
        station: stationInfo.id,
        classification: {
            type: classification.type,
            model: classification.model,
            confidence: combinedConfidence,
        },
        threat_level: threatLevel,
        location: {
            lat: position.lat,
            lon: position.lon,
        },
        velocity: {
            speed: velocity.speed,
            heading: velocity.heading,
        },
        altitude: position.altitude || 50,
        detection_methods: validReadings.map(r => r.method),
        status: 'active',
        trail: [{ lat: position.lat, lon: position.lon }],
        source: 'sensor_gateway',
    };
}

// =============================================
// Helper Functions
// =============================================

function classifyByAcousticSignature(frequency, pattern) {
    // Simplified classification based on motor noise frequency
    if (frequency < 200) {
        return { type: 'fixed-wing', model: 'Unknown Fixed-Wing' };
    } else if (frequency < 500) {
        return { type: 'hexacopter', model: 'Large Multirotor' };
    } else if (frequency < 2000) {
        return { type: 'quadcopter', model: 'Consumer Quadcopter' };
    } else {
        return { type: 'micro', model: 'Micro Drone' };
    }
}

function classifyByRFSignature(frequency, protocol) {
    // Known drone protocols
    const protocols = {
        'dji_ofdm': { type: 'quadcopter', model: 'DJI Series' },
        'frsky': { type: 'quadcopter', model: 'FPV Racing Drone' },
        'spektrum': { type: 'quadcopter', model: 'RC Aircraft' },
        'flysky': { type: 'quadcopter', model: 'Consumer Drone' },
    };

    return protocols[protocol?.toLowerCase()] || { type: 'unknown', model: 'Unknown UAV' };
}

function calculateAcousticConfidence(amplitude, pattern) {
    // Higher amplitude = more confident detection
    const ampScore = Math.min(amplitude / 100, 1);
    const patternScore = pattern === 'rotary' ? 0.9 : 0.6;
    return (ampScore * 0.7 + patternScore * 0.3);
}

function calculateCombinedConfidence(readings) {
    // Multiple sensor confirmation increases confidence
    const avgConfidence = readings.reduce((sum, r) => sum + r.confidence, 0) / readings.length;
    const multiSensorBonus = Math.min(readings.length * 0.1, 0.2);
    return Math.min(avgConfidence + multiSensorBonus, 0.99);
}

function determineClassification(readings) {
    // Prefer visual classification, then RF, then acoustic
    const visual = readings.find(r => r.method === 'visual');
    if (visual?.classification) return visual.classification;

    const rf = readings.find(r => r.method === 'rf');
    if (rf?.classification) return rf.classification;

    const acoustic = readings.find(r => r.method === 'acoustic');
    if (acoustic?.classification) return acoustic.classification;

    return { type: 'unknown', model: 'Unidentified UAV' };
}

function determinePosition(readings, stationInfo) {
    // Use radar position if available, otherwise estimate from station location
    const radar = readings.find(r => r.method === 'radar');
    if (radar?.position) {
        return radar.position;
    }

    // Estimate based on signal strength (closer = stronger)
    const rf = readings.find(r => r.method === 'rf');
    const estimatedDistance = rf ? (100 - rf.signalStrength) * 5 : 200; // rough estimate in meters

    // Random angle for demo (in real system, use antenna direction)
    const angle = Math.random() * 360;
    return polarToCartesian(estimatedDistance, angle, stationInfo);
}

function determineVelocity(readings) {
    const radar = readings.find(r => r.method === 'radar');
    if (radar?.velocity) {
        return {
            speed: Math.abs(radar.velocity),
            heading: radar.angle || 0,
        };
    }
    return { speed: 0, heading: 0 };
}

function calculateThreatLevel(readings, position) {
    // Check distance-based threat
    const radar = readings.find(r => r.method === 'radar');
    const distance = radar?.distance || 1000;

    if (distance < THREAT_THRESHOLDS.distance.critical) return 'critical';
    if (distance < THREAT_THRESHOLDS.distance.high) return 'high';
    if (distance < THREAT_THRESHOLDS.distance.moderate) return 'moderate';
    return 'low';
}

function polarToCartesian(distance, angle, stationInfo) {
    // Convert polar coordinates (distance in meters, angle in degrees) to lat/lon
    const lat = stationInfo?.location?.lat || 51.128;
    const lon = stationInfo?.location?.lon || 71.43;

    // Approximate conversion: 1 degree latitude ≈ 111km
    const distanceDegrees = distance / 111000;
    const angleRad = (angle * Math.PI) / 180;

    return {
        lat: lat + distanceDegrees * Math.cos(angleRad),
        lon: lon + distanceDegrees * Math.sin(angleRad),
        altitude: 50, // default altitude
    };
}

function generateDetectionId(stationId) {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 6);
    return `SNS-${stationId?.substring(0, 3) || 'UNK'}-${timestamp}-${random}`.toUpperCase();
}

export default {
    parseAcousticData,
    parseVisualData,
    parseRFData,
    parseRadarData,
    createDetectionFromSensorData,
    SENSOR_FORMATS,
};
