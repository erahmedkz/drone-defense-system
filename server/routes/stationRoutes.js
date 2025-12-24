// server/routes/stationRoutes.js
// Station API routes

import { Router } from 'express';
import { stationController } from '../controllers/stationController.js';
import { authMiddleware } from '../auth/index.js';
import { validateIdParam, validateStationStatus } from '../validation.js';

const router = Router();

// All station routes require authentication
router.use(authMiddleware);

// GET /api/stations - Get all stations
router.get('/', stationController.getAll);

// PUT /api/stations/:id/status - Update station status
router.put('/:id/status', validateIdParam, validateStationStatus, stationController.updateStatus);

export default router;
