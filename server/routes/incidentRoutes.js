// server/routes/incidentRoutes.js
// Incident API routes

import { Router } from 'express';
import { incidentController } from '../controllers/incidentController.js';
import { authMiddleware } from '../auth/index.js';

const router = Router();

// All incident routes require authentication
router.use(authMiddleware);

// GET /api/incidents - Get all incidents with filters
router.get('/', incidentController.getAll);

// GET /api/incidents/:id - Get specific incident
router.get('/:id', incidentController.getById);

// POST /api/incidents - Create new incident
router.post('/', incidentController.create);

// PUT /api/incidents/:id - Update incident
router.put('/:id', incidentController.update);

// DELETE /api/incidents/:id - Delete incident
router.delete('/:id', incidentController.delete);

// POST /api/incidents/:id/resolve - Resolve incident
router.post('/:id/resolve', incidentController.resolve);

export default router;
