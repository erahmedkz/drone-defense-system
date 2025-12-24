// server/routes/analyticsRoutes.js
// Analytics API routes

import { Router } from 'express';
import { analyticsController } from '../controllers/analyticsController.js';
import { authMiddleware } from '../auth/index.js';

const router = Router();

// All analytics routes require authentication
router.use(authMiddleware);

// GET /api/analytics/stats - Detection statistics
router.get('/stats', analyticsController.getStats);

// GET /api/analytics/hourly - Hourly breakdown
router.get('/hourly', analyticsController.getHourlyStats);

// GET /api/analytics/stations - Per-station stats
router.get('/stations', analyticsController.getStationStats);

// GET /api/analytics/threats - Threat level distribution
router.get('/threats', analyticsController.getThreatDistribution);

// GET /api/analytics/heatmap - Heatmap data
router.get('/heatmap', analyticsController.getHeatmapData);

// GET /api/analytics/classifications - Classification breakdown
router.get('/classifications', analyticsController.getClassifications);

// Export endpoints
// GET /api/analytics/export/detections?format=csv|json
router.get('/export/detections', analyticsController.exportDetections);

// GET /api/analytics/export/incidents?format=csv|json
router.get('/export/incidents', analyticsController.exportIncidents);

// GET /api/analytics/trajectory/:detectionId - Get trajectory
router.get('/trajectory/:detectionId', analyticsController.getTrajectory);

export default router;
