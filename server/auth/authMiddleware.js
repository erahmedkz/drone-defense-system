// server/auth/authMiddleware.js
// JWT authentication middleware for Express and Socket.io

import jwt from 'jsonwebtoken';

// JWT secret from environment or fallback for development
const JWT_SECRET = process.env.JWT_SECRET || 'dds-dev-secret-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * Generate a JWT token for a user
 * @param {Object} user - User object with id and email
 * @returns {string} JWT token
 */
export function generateToken(user) {
    return jwt.sign(
        {
            id: user.id,
            email: user.email,
            role: user.role || 'operator',
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );
}

/**
 * Verify and decode a JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object|null} Decoded token payload or null if invalid
 */
export function verifyToken(token) {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        return null;
    }
}

/**
 * Express middleware to protect routes
 * Extracts token from Authorization header (Bearer scheme)
 */
export function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ error: 'Authorization header is required' });
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
        return res.status(401).json({ error: 'Invalid authorization format. Use: Bearer <token>' });
    }

    const token = parts[1];
    const decoded = verifyToken(token);

    if (!decoded) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }

    // Attach user info to request for use in route handlers
    req.user = decoded;
    next();
}

/**
 * Socket.io middleware to protect WebSocket connections
 * Extracts token from handshake auth or query parameters
 */
export function socketAuthMiddleware(socket, next) {
    // Try to get token from auth object first (recommended way)
    let token = socket.handshake.auth?.token;

    // Fallback to query parameter for older clients
    if (!token) {
        token = socket.handshake.query?.token;
    }

    if (!token) {
        return next(new Error('Authentication token is required'));
    }

    const decoded = verifyToken(token);

    if (!decoded) {
        return next(new Error('Invalid or expired token'));
    }

    // Attach user info to socket for use in event handlers
    socket.user = decoded;
    next();
}

/**
 * Optional middleware that allows unauthenticated access but attaches user if token is present
 */
export function optionalAuth(req, res, next) {
    const authHeader = req.headers.authorization;

    if (authHeader) {
        const parts = authHeader.split(' ');
        if (parts.length === 2 && parts[0] === 'Bearer') {
            const decoded = verifyToken(parts[1]);
            if (decoded) {
                req.user = decoded;
            }
        }
    }

    next();
}

/**
 * Role-based access control middleware
 * @param {string[]} allowedRoles - Array of roles that can access the route
 */
export function requireRole(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Authentication required' });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Insufficient permissions' });
        }

        next();
    };
}

export { JWT_SECRET, JWT_EXPIRES_IN };
