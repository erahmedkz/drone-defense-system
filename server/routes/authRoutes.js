// server/routes/authRoutes.js
// Authentication API routes

import { Router } from 'express';
import { createAuthController, authMiddleware } from '../auth/index.js';
import { db } from '../db/database.js';

const router = Router();
const authController = createAuthController(db.pool);

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected routes
router.get('/me', authMiddleware, authController.getCurrentUser);
router.put('/password', authMiddleware, authController.changePassword);
router.post('/refresh', authMiddleware, authController.refreshToken);

export default router;
