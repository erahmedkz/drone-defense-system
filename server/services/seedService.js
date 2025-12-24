// server/services/seedService.js
// Database seeding service

import { db } from '../db/database.js';

/**
 * Seed initial stations if none exist
 */
export async function seedStations() {
    const stations = await db.getStations();
    if (stations.length === 0) {
        console.log('Seeding initial station data...');
        await db.pool.query(`
      INSERT INTO stations (id, name, status, location, uptime_seconds, sensors) VALUES
      ('ALPHA-01', 'Alpha Station', 'online', '{"lat": 51.1694, "lon": 71.4491}', 3600, '{"acoustic": true, "visual": true, "rf": true}'),
      ('BRAVO-02', 'Bravo Station', 'online', '{"lat": 51.1794, "lon": 71.4591}', 7200, '{"acoustic": true, "visual": false, "rf": true}'),
      ('CHARLIE-03', 'Charlie Station', 'warning', '{"lat": 51.1894, "lon": 71.4691}', 1800, '{"acoustic": true, "visual": true, "rf": false}'),
      ('DELTA-04', 'Delta Station', 'offline', '{"lat": 51.1994, "lon": 71.4791}', 0, '{"acoustic": false, "visual": true, "rf": true}'),
      ('ECHO-05', 'Echo Station', 'online', '{"lat": 51.2094, "lon": 71.4891}', 5400, '{"acoustic": true, "visual": true, "rf": true}')
      ON CONFLICT (id) DO NOTHING
    `);
        console.log('✅ Stations seeded');
    }
}

/**
 * Seed initial detections if none exist
 * @param {Object} detectionGenerator - Mock data generator
 */
export async function seedDetections(detectionGenerator) {
    const detections = await db.getDetections();
    if (detections.length === 0) {
        console.log('Seeding initial detection data...');
        const initialDetections = detectionGenerator.generateInitialDetections();

        for (const detection of initialDetections) {
            await db.insertDetection(detection);
        }
        console.log(`✅ Seeded ${initialDetections.length} initial detections`);

        // Create alerts for critical detections
        const criticalDetections = initialDetections.filter(d => d.threat_level === 'critical');
        for (const detection of criticalDetections) {
            const alert = {
                timestamp: detection.timestamp,
                severity: 'critical',
                title: `Critical threat detected: ${detection.classification.model}`,
                details: `Drone ${detection.id} at ${detection.location.lat.toFixed(4)}°N, ${detection.location.lon.toFixed(4)}°E`,
                stationId: detection.station,
                detectionId: detection.id,
            };
            await db.insertAlert(alert);
        }
        console.log(`✅ Created alerts for ${criticalDetections.length} critical detections`);
    }
}

/**
 * Initialize all seed data
 * @param {Object} detectionGenerator - Mock data generator
 */
export async function initializeSeedData(detectionGenerator) {
    await seedStations();
    await seedDetections(detectionGenerator);
}
