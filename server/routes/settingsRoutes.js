// server/routes/settingsRoutes.js
// Settings API routes

import { Router } from 'express';
import { settingsController } from '../controllers/settingsController.js';
import { authMiddleware } from '../auth/index.js';

const router = Router();

// All settings routes require authentication
router.use(authMiddleware);

// GET /api/settings - Get all settings
router.get('/', settingsController.getAll);

// PUT /api/settings/:id - Update a setting
router.put('/:id', settingsController.update);

export default router;
