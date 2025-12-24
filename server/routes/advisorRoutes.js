// server/routes/advisorRoutes.js
// AI Advisor API routes

import { Router } from 'express';
import { advisorController } from '../controllers/advisorController.js';
import { authMiddleware } from '../auth/index.js';

const router = Router();

// All advisor routes require authentication
router.use(authMiddleware);

// GET /api/advisor/analyze/:detectionId - Analyze specific detection
router.get('/analyze/:detectionId', advisorController.analyzeById);

// POST /api/advisor/analyze - Analyze detection data directly
router.post('/analyze', advisorController.analyzeDetection);

// GET /api/advisor/analyze-active - Analyze all active detections
router.get('/analyze-active', advisorController.analyzeActive);

// GET /api/advisor/threat-summary - Get overall threat summary
router.get('/threat-summary', advisorController.getThreatSummary);

export default router;
