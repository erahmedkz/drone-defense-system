// server/routes/detectionRoutes.js
// Detection API routes

import { Router } from 'express';
import { detectionController } from '../controllers/detectionController.js';
import { authMiddleware } from '../auth/index.js';
import { validateIdParam, validateDetectionUpdate } from '../validation.js';

const router = Router();

// All detection routes require authentication
router.use(authMiddleware);

// GET /api/detections - Get all detections
router.get('/', detectionController.getAll);

// GET /api/detections/active - Get active detections only
router.get('/active', detectionController.getActive);

// PUT /api/detections/:id - Update detection
router.put('/:id', validateIdParam, validateDetectionUpdate, detectionController.update);

export default router;
