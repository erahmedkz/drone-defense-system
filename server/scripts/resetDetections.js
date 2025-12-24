// server/scripts/resetDetections.js
// Script to reset all detections and recreate them closer to stations

import { db } from '../db/database.js';
import { DroneDetectionGenerator } from '../mockData/generator.js';

async function resetDetections() {
    console.log('🗑️ Deleting all existing detections...\n');

    // Delete related records first (foreign key constraints)
    await db.pool.query('DELETE FROM trajectory_points');
    await db.pool.query('DELETE FROM detection_status');
    await db.pool.query('DELETE FROM alerts WHERE detection_id IS NOT NULL');
    await db.pool.query('DELETE FROM incidents WHERE detection_id IS NOT NULL');
    await db.pool.query('DELETE FROM detections');

    console.log('✅ All detections deleted\n');

    // Get stations to generate detections near them
    const stations = await db.getStations();
    console.log(`📍 Found ${stations.length} stations\n`);

    // Create detection generator - use first station's location as center
    const firstStation = stations[0];
    const center = [firstStation.location.lat, firstStation.location.lon];
    const generator = new DroneDetectionGenerator(center);

    // Generate new detections
    const newDetections = generator.generateInitialDetections();
    console.log(`🔄 Generated ${newDetections.length} new detections\n`);

    // Insert new detections
    for (const detection of newDetections) {
        await db.insertDetection(detection);
        console.log(`  ✅ Inserted ${detection.id} near station ${detection.station}`);
    }

    // Create alerts for critical detections
    const criticalDetections = newDetections.filter(d => d.threat_level === 'critical');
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

    console.log(`\n✅ Created alerts for ${criticalDetections.length} critical detections`);
    console.log('\n🎉 Detection reset complete!');
    process.exit(0);
}

resetDetections().catch(err => {
    console.error('❌ Error resetting detections:', err);
    process.exit(1);
});
