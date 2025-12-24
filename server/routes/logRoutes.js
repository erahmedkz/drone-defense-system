// server/routes/logRoutes.js
// System log API routes

import { Router } from 'express';
import { logController } from '../controllers/logController.js';
import { authMiddleware } from '../auth/index.js';

const router = Router();

// All log routes require authentication
router.use(authMiddleware);

// GET /api/logs - Get system logs
router.get('/', logController.getAll);

export default router;
