// server/auth/index.js
// Authentication module exports

export {
    authMiddleware,
    socketAuthMiddleware,
    optionalAuth,
    requireRole,
    generateToken,
    verifyToken,
    JWT_SECRET,
    JWT_EXPIRES_IN
} from './authMiddleware.js';

export { createAuthController } from './authController.js';
