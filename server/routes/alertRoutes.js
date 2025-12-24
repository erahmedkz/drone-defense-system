// server/routes/alertRoutes.js
// Alert API routes

import { Router } from 'express';
import { alertController } from '../controllers/alertController.js';
import { authMiddleware } from '../auth/index.js';

const router = Router();

// All alert routes require authentication
router.use(authMiddleware);

// GET /api/alerts - Get all alerts
router.get('/', alertController.getAll);

export default router;
